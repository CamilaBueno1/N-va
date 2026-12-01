// Run on a trusted machine with Node.js and server-only credentials.
function setting(name) {
  // This file runs in Node outside Expo's JavaScript bundle.
  // eslint-disable-next-line expo/no-dynamic-env-var
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value.replace(/\/$/, '');
}

const supabase = setting('SUPABASE_URL');
const serviceRole = setting('SUPABASE_SERVICE_ROLE_KEY');
const appwrite = setting('APPWRITE_ENDPOINT');
const database = encodeURIComponent(setting('APPWRITE_DATABASE_ID'));
const table = encodeURIComponent(setting('APPWRITE_MESSAGES_TABLE_ID'));
const apply = process.argv.includes('--apply');
const rowsUrl = `${appwrite}/tablesdb/${database}/tables/${table}/rows`;
const appwriteHeaders = {
  'Content-Type': 'application/json',
  'X-Appwrite-Project': setting('APPWRITE_PROJECT_ID'),
  'X-Appwrite-Key': setting('APPWRITE_API_KEY'),
};
const supabaseHeaders = { apikey: serviceRole, Authorization: `Bearer ${serviceRole}` };

let cursor;
let scanned = 0;
let copied = 0;
let existing = 0;

for (;;) {
  const query = new URLSearchParams({
    select: 'id,conversation_id,sender_id,content,created_at,conversations(client_id,seller_id)',
    order: 'id.asc',
    limit: '100',
  });
  if (cursor) query.set('id', `gt.${cursor}`);
  const source = await fetch(`${supabase}/rest/v1/messages?${query}`, { headers: supabaseHeaders });
  if (!source.ok) throw new Error(`Error reading Supabase messages (HTTP ${source.status})`);
  const messages = await source.json();
  if (!messages.length) break;

  for (const message of messages) {
    scanned++;
    const conversation = message.conversations;
    const participants = [conversation?.client_id, conversation?.seller_id];
    if (participants.some((id) => !id) || !participants.includes(message.sender_id)) {
      throw new Error(`Invalid participants for message ${message.id}`);
    }
    if (!apply) continue;

    const data = {
      conversationId: message.conversation_id,
      senderId: message.sender_id,
      content: message.content,
      originalCreatedAt: message.created_at,
    };
    const permissions = participants.map((id) => `read("user:${id}")`);
    const target = await fetch(rowsUrl, {
      method: 'POST',
      headers: appwriteHeaders,
      body: JSON.stringify({ rowId: message.id, data, permissions }),
    });

    if (target.ok) {
      copied++;
      continue;
    }
    if (target.status !== 409) throw new Error(`Error copying message ${message.id} (HTTP ${target.status})`);

    const lookup = await fetch(`${rowsUrl}/${message.id}`, { headers: appwriteHeaders });
    if (!lookup.ok) throw new Error(`Could not verify existing message ${message.id}`);
    const row = await lookup.json();
    const sameDate = Date.parse(row.originalCreatedAt) === Date.parse(data.originalCreatedAt);
    const samePermissions = [...(row.$permissions ?? [])].sort().join() === [...permissions].sort().join();
    if (row.conversationId !== data.conversationId || row.senderId !== data.senderId ||
        row.content !== data.content || !sameDate || !samePermissions) {
      throw new Error(`Existing Appwrite row differs from source: ${message.id}`);
    }
    existing++;
  }

  cursor = messages.at(-1).id;
}

console.log(JSON.stringify({ apply, scanned, copied, existing }));
