const clientId = 'c7d641c6-b326-483d-909a-1fdcd87a1f51';
const sellerId = '1a4b02dc-2c4d-4799-964c-dd2ad9b2db8f';
const conversationId = '6e1d34da-d1e4-4cf5-a045-f535acdd2c4e';

const environment: Record<string, string> = {
  SUPABASE_URL: 'https://supabase.test',
  SUPABASE_ANON_KEY: 'publishable-test-key',
  APPWRITE_ENDPOINT: 'https://appwrite.test/v1',
  APPWRITE_PROJECT_ID: 'test-project',
  APPWRITE_API_KEY: 'server-test-key',
  APPWRITE_DATABASE_ID: 'test-db',
  APPWRITE_MESSAGES_TABLE_ID: 'messages',
};

let handler: (request: Request) => Promise<Response>;
const originalFetch = globalThis.fetch;
const fetchMock = jest.fn();
const runtime = globalThis as typeof globalThis & { Deno?: unknown };

beforeAll(() => {
  runtime.Deno = {
    env: { get: (name: string) => environment[name] },
    serve: (next: typeof handler) => { handler = next; },
  };
  jest.requireActual('../../supabase/functions/appwrite-chat/index');
});
beforeEach(() => { globalThis.fetch = fetchMock; });
afterEach(() => { fetchMock.mockReset(); globalThis.fetch = originalFetch; });
afterAll(() => { delete runtime.Deno; });

function request(body: object, token = 'test-jwt') {
  return new Request('https://supabase.test/functions/v1/appwrite-chat', {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(body),
  });
}

function response(body: unknown, status = 200) {
  return Response.json(body, { status });
}

test('rejects missing sessions before calling either provider', async () => {
  expect((await handler(request({ action: 'session' }, ''))).status).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('rejects a JWT rejected by Supabase Auth', async () => {
  fetchMock.mockResolvedValueOnce(response({}, 401));
  expect((await handler(request({ action: 'session' }))).status).toBe(401);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('rejects a user outside the conversation without writing to Appwrite', async () => {
  fetchMock.mockResolvedValueOnce(response({ id: clientId })).mockResolvedValueOnce(response([]));
  expect((await handler(request({ action: 'send', conversationId, content: 'Consulta' }))).status).toBe(403);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('uses the verified sender and limits read permission to both participants', async () => {
  fetchMock
    .mockResolvedValueOnce(response({ id: clientId }))
    .mockResolvedValueOnce(response([{ client_id: clientId, seller_id: sellerId }]))
    .mockResolvedValueOnce(response({ $id: 'row-id' }, 201));
  const result = await handler(request({ action: 'send', conversationId, senderId: sellerId, content: ' Consulta ' }));
  expect(result.status).toBe(201);
  const [url, init] = fetchMock.mock.calls[2]!;
  expect(url).toContain('/tablesdb/test-db/tables/messages/rows');
  expect(JSON.parse(init.body)).toMatchObject({
    data: { conversationId, senderId: clientId, content: 'Consulta' },
    permissions: [`read("user:${clientId}")`, `read("user:${sellerId}")`],
  });
});

test('establishes an Appwrite session for the verified Supabase identity', async () => {
  fetchMock.mockResolvedValueOnce(response({ id: clientId }))
    .mockResolvedValueOnce(response({}, 404))
    .mockResolvedValueOnce(response({ $id: clientId }, 201))
    .mockResolvedValueOnce(response({ secret: 'session-secret', expire: '2026-12-01T20:00:00.000Z' }, 201));
  const result = await handler(request({ action: 'session', userId: sellerId }));
  expect(result.status).toBe(200);
  expect(result.headers.get('cache-control')).toBe('no-store');
  expect(fetchMock.mock.calls[3]?.[0]).toBe(`https://appwrite.test/v1/users/${clientId}/sessions`);
  expect(await result.json()).toEqual({ secret: 'session-secret', expire: '2026-12-01T20:00:00.000Z' });
});

test('reuses an Appwrite row after an ambiguous send response', async () => {
  const messageId = '2a064c02-ded9-4fae-9d75-fb03010122eb';
  const row = { $id: messageId, conversationId, senderId: clientId, content: 'Consulta' };
  fetchMock
    .mockResolvedValueOnce(response({ id: clientId }))
    .mockResolvedValueOnce(response([{ client_id: clientId, seller_id: sellerId }]))
    .mockResolvedValueOnce(response({}, 409))
    .mockResolvedValueOnce(response(row));
  const result = await handler(request({ action: 'send', conversationId, messageId, content: 'Consulta' }));
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual(row);
  expect(fetchMock.mock.calls[3]?.[0]).toContain('/rows/' + messageId);
});
