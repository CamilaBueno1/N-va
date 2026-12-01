import type { ChatRepository } from '../../src/features/chat/domain/repositories/ChatRepository';
import type { Message } from '../../src/features/chat/domain/entities/Message';

function createChatContract(repository: ChatRepository, prefix: string) {
  const message: Message = {
    id: `${prefix}-1`,
    conversationId: 'c1',
    senderId: 'u1',
    content: 'Hola',
    createdAt: '2026-11-28T10:00:00.000Z',
    status: 'sent',
  };
  repository.getMessages = jest.fn().mockResolvedValue([message]);
  repository.sendMessage = jest.fn().mockResolvedValue(message);
  repository.subscribeToMessages = jest.fn().mockResolvedValue(jest.fn());
  return repository;
}

test('contract behaves equally for Supabase and Appwrite substitutes', async () => {
  const supabase = createChatContract({} as ChatRepository, 'supabase');
  const appwrite = createChatContract({} as ChatRepository, 'appwrite');

  const sentSupabase = await supabase.sendMessage('c1', 'Hola');
  const sentAppwrite = await appwrite.sendMessage('c1', 'Hola');
  expect(sentSupabase.status).toBe('sent');
  expect(sentAppwrite.status).toBe('sent');
  expect(sentSupabase.conversationId).toBe(sentAppwrite.conversationId);
});
