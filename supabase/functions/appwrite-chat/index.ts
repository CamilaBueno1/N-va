declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS',
  'cache-control': 'no-store',
};
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers });
}

function required(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing server setting: ${name}`);
  return value;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return json({ error: 'Método no admitido.' }, 405);

  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sesión requerida.' }, 401);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
  } catch {
    return json({ error: 'Solicitud inválida.' }, 400);
  }

  try {
    const supabaseUrl = required('SUPABASE_URL');
    const supabaseHeaders = { authorization, apikey: required('SUPABASE_ANON_KEY') };
    const auth = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: supabaseHeaders });
    if (auth.status === 401 || auth.status === 403) return json({ error: 'Sesión inválida.' }, 401);
    if (!auth.ok) throw new Error(`Supabase Auth: ${auth.status}`);
    const { id: userId } = await auth.json();
    if (typeof userId !== 'string' || !uuid.test(userId)) throw new Error('Invalid authenticated ID');

    const endpoint = required('APPWRITE_ENDPOINT').replace(/\/$/, '');
    const appwrite = (path: string, data?: object) => fetch(`${endpoint}${path}`, {
      method: data ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Appwrite-Project': required('APPWRITE_PROJECT_ID'),
        'X-Appwrite-Key': required('APPWRITE_API_KEY'),
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (body.action === 'session') {
      const existing = await appwrite(`/users/${userId}`);
      if (existing.status === 404) {
        const created = await appwrite('/users', { userId });
        if (!created.ok && created.status !== 409) throw new Error(`Appwrite user: ${created.status}`);
      } else if (!existing.ok) {
        throw new Error(`Appwrite user lookup: ${existing.status}`);
      }
      const session = await appwrite(`/users/${userId}/sessions`, {});
      if (!session.ok) throw new Error(`Appwrite session: ${session.status}`);
      const { secret, expire } = await session.json();
      if (!secret || !expire) throw new Error('Incomplete Appwrite session');
      return json({ secret, expire });
    }

    const { conversationId, messageId } = body;
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (body.action !== 'send' || typeof conversationId !== 'string' || !uuid.test(conversationId) || !content || content.length > 4000) {
      return json({ error: 'Conversación o mensaje inválido.' }, 400);
    }

    if (messageId !== undefined && (typeof messageId !== 'string' || !uuid.test(messageId))) {
      return json({ error: 'Identificador de mensaje inválido.' }, 400);
    }

    const query = new URLSearchParams({ id: `eq.${conversationId}`, select: 'client_id,seller_id' });
    const response = await fetch(`${supabaseUrl}/rest/v1/conversations?${query}`, { headers: supabaseHeaders });
    if (!response.ok) throw new Error(`Supabase conversation: ${response.status}`);
    const [conversation] = await response.json();
    if (!conversation || ![conversation.client_id, conversation.seller_id].includes(userId)) {
      return json({ error: 'Conversación no disponible.' }, 403);
    }

    const database = encodeURIComponent(required('APPWRITE_DATABASE_ID'));
    const table = encodeURIComponent(required('APPWRITE_MESSAGES_TABLE_ID'));
    const rowsPath = `/tablesdb/${database}/tables/${table}/rows`;
    const row = await appwrite(rowsPath, {
      rowId: messageId ?? crypto.randomUUID(),
      data: { conversationId, senderId: userId, content },
      permissions: [
        `read("user:${conversation.client_id}")`,
        `read("user:${conversation.seller_id}")`,
      ],
    });
    if (row.status === 409 && messageId) {
      const lookup = await appwrite(`${rowsPath}/${messageId}`);
      if (!lookup.ok) throw new Error(`Appwrite message lookup: ${lookup.status}`);
      const existing = await lookup.json();
      if (existing.conversationId === conversationId && existing.senderId === userId && existing.content === content) {
        return json(existing);
      }
      return json({ error: 'Identificador ya utilizado.' }, 409);
    }
    if (!row.ok) throw new Error(`Appwrite message: ${row.status}`);
    return json(await row.json(), 201);
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Appwrite bridge failure');
    return json({ error: 'El servicio de Appwrite no está disponible.' }, 502);
  }
});
export {};
