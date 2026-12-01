import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { Account, Channel, Client, Query, Realtime, TablesDB } from 'appwrite';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publicKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const mode = process.argv.includes('--appwrite') ? 'appwrite' : 'supabase';
// Appwrite's client SDK uses window timers for its WebSocket heartbeat.
if (mode === 'appwrite' && !globalThis.window) {
  globalThis.window = { setInterval, clearInterval };
}
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const demoFile = new URL('../.env.demo.local', import.meta.url);
if (existsSync(demoFile)) process.loadEnvFile(demoFile);

function data(result, operation) {
  if (result.error) throw new Error(`${operation}: ${result.error.code ?? result.error.status ?? result.error.message}`);
  return result.data;
}

async function ensureAccounts() {
  const existing = ['CLIENT', 'SELLER', 'OUTSIDER'].map((role) => ({
    role,
    email: process.env[`DEMO_${role}_EMAIL`],
    password: process.env[`DEMO_${role}_PASSWORD`],
  }));
  if (existing.every(({ email, password }) => email && password)) return existing;
  assert(process.argv.includes('--provision') && process.env.SUPABASE_TEST_ADMIN_KEY, 'Se requieren cuentas de demostración o la opción --provision con credencial de servidor.');
  const admin = createClient(url, process.env.SUPABASE_TEST_ADMIN_KEY, options);
  const accounts = [];
  for (const role of ['CLIENT', 'SELLER', 'OUTSIDER']) {
    const email = `nuva-${role.toLowerCase()}-${randomBytes(5).toString('hex')}@example.com`;
    const password = randomBytes(26).toString('base64url');
    const name = { CLIENT: 'Cliente de demostración', SELLER: 'Vendedor de demostración', OUTSIDER: 'Cuenta de prueba de privacidad' }[role];
    data(await admin.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { name, role: role === 'SELLER' ? 'seller' : 'client' },
    }), `crear cuenta ${role}`);
    accounts.push({ role, email, password });
  }
  const credentials = accounts.flatMap(({ role, email, password }) => [
    `DEMO_${role}_EMAIL=${email}`, `DEMO_${role}_PASSWORD=${password}`,
  ]).join('\n');
  writeFileSync(demoFile, credentials + '\n', { flag: 'wx', mode: 0o600 });
  return accounts;
}

async function signIn({ role, email, password }) {
  const client = createClient(url, publicKey, options);
  const { user, session } = data(await client.auth.signInWithPassword({ email, password }), `ingreso ${role}`);
  const profile = data(await client.from('profiles').select('role').eq('id', user.id).single(), `perfil ${role}`);
  assert.equal(profile.role, role === 'SELLER' ? 'seller' : 'client');
  return { client, id: user.id, token: session.access_token };
}

const [buyer, seller, outsider] = await Promise.all((await ensureAccounts()).map(signIn));
const title = 'Audífonos NÜVA · demostración';
let product = data(await seller.client.from('products').select('id').eq('seller_id', seller.id)
  .eq('name', title).maybeSingle(), 'buscar publicación');
if (!product) {
  product = data(await seller.client.from('products').insert({
    seller_id: seller.id, name: title, description: 'Publicación de demostración académica para consultar disponibilidad y características.',
    category: 'technology', price: 45,
  }).select('id').single(), 'publicar desde vendedor');
}
const rejectedProduct = await buyer.client.from('products').insert({
  seller_id: buyer.id, name: 'Publicación no autorizada',
  description: 'Verificación de permisos por rol.', category: 'technology', price: 1,
});
assert(rejectedProduct.error, 'La cuenta de cliente no puede publicar');
data(await buyer.client.from('products').select('id').eq('id', product.id).single(), 'cliente consulta producto');
let conversation = data(await buyer.client.from('conversations').select('id').eq('client_id', buyer.id)
  .eq('seller_id', seller.id).eq('product_id', product.id).maybeSingle(), 'buscar conversación');
if (!conversation) {
  conversation = data(await buyer.client.from('conversations').insert({
    client_id: buyer.id, seller_id: seller.id, product_id: product.id,
  }).select('id').single(), 'abrir conversación');
}
const id = conversation.id;
data(await seller.client.from('conversations').select('id').eq('id', id).single(), 'vendedor recibe conversación');
assert.equal(data(await outsider.client.from('conversations').select('id').eq('id', id), 'privacidad de conversación').length, 0);

function eventInbox() {
  const seen = new Set();
  return {
    record: (id) => seen.add(id),
    async wait(id) {
      const end = Date.now() + 12_000;
      while (!seen.has(id) && Date.now() < end) await new Promise((resolve) => setTimeout(resolve, 75));
      assert(seen.has(id), `No llegó el evento Realtime de ${id}`);
    },
    has: (id) => seen.has(id),
  };
}

const databaseId = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID;
const tableId = process.env.EXPO_PUBLIC_APPWRITE_MESSAGES_TABLE_ID;
async function subscribe(person) {
  const events = eventInbox();
  if (mode === 'supabase') {
    const channel = person.client.channel(`test:${id}`).on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}`,
    }, ({ new: message }) => events.record(message.id));
    try {
      await new Promise((resolve, reject) => channel.subscribe((status, error) => {
        if (status === 'SUBSCRIBED') resolve();
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') reject(error ?? new Error(status));
      }));
    } catch (error) {
      await person.client.removeChannel(channel);
      throw error;
    }
    return { events, stop: () => person.client.removeChannel(channel) };
  }
  const session = data(await person.client.functions.invoke('appwrite-chat', { body: { action: 'session' } }), 'sesión Appwrite');
  const client = new Client().setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT)
    .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID).setSession(session.secret);
  const account = new Account(client);
  assert.equal((await account.get()).$id, person.id);
  const realtime = new Realtime(client);
  await realtime.subscribe(Channel.tablesdb(databaseId).table(tableId).row(), (event) => {
    if (event.payload.conversationId === id) events.record(event.payload.$id);
  }, [Query.equal('conversationId', id)]);
  return {
    events, tables: new TablesDB(client),
    stop: async () => { await realtime.disconnect(); await account.deleteSession({ sessionId: 'current' }); },
  };
}

async function send(person, content, messageId = randomUUID()) {
  if (mode === 'supabase') {
    const row = data(await person.client.from('messages').insert({
      id: messageId, conversation_id: id, sender_id: person.id, content,
    }).select('id').single(), 'enviar Supabase');
    return row.id;
  }
  const row = data(await person.client.functions.invoke('appwrite-chat', {
    body: { action: 'send', conversationId: id, content, messageId },
  }), 'enviar Appwrite');
  return row.$id;
}

const active = [];
try {
  for (const person of [buyer, seller, outsider]) active.push(await subscribe(person));
  const [atBuyer, atSeller, atOutsider] = active;
  // Appwrite applies subscription filters after the WebSocket opens.
  if (mode === 'appwrite') await new Promise((resolve) => setTimeout(resolve, 800));
  const question = await send(buyer, 'Hola, ¿tienen estos audífonos disponibles?');
  await atSeller.events.wait(question);
  const answer = await send(seller, 'Sí, hay disponibilidad. ¿Te interesa conocer sus características?');
  await atBuyer.events.wait(answer);
  await new Promise((resolve) => setTimeout(resolve, 400));
  assert(!atOutsider.events.has(question) && !atOutsider.events.has(answer), 'El tercero no recibe eventos');
  if (mode === 'supabase') {
    const history = await buyer.client.from('messages').select('id').in('id', [question, answer]);
    assert.equal(data(history, 'historial del participante').length, 2);
    assert.equal(data(await outsider.client.from('messages').select('id').eq('conversation_id', id), 'historial privado').length, 0);
    const denied = await outsider.client.from('messages').insert({ conversation_id: id, sender_id: outsider.id, content: 'No autorizado' });
    assert(denied.error, 'El tercero no escribe');
  } else {
    const queries = [Query.equal('conversationId', id), Query.limit(100)];
    const history = await atBuyer.tables.listRows({ databaseId, tableId, queries });
    assert(history.rows.some((row) => row.$id === question) && history.rows.some((row) => row.$id === answer));
    const privateRows = await atOutsider.tables.listRows({ databaseId, tableId, queries });
    assert.equal(privateRows.rows.length, 0);
    await assert.rejects(() => send(outsider, 'No autorizado'));
  }
  console.log(`${mode}: roles, catálogo, consulta privada, historial y eventos bidireccionales verificados.`);
} finally {
  await Promise.allSettled(active.map(({ stop }) => stop()));
}
