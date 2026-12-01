import { SendMessageUseCase } from '../../src/features/chat/application/use-cases/SendMessageUseCase';
import { GetMessagesUseCase } from '../../src/features/chat/application/use-cases/GetMessagesUseCase';
import { SubscribeToMessagesUseCase } from '../../src/features/chat/application/use-cases/SubscribeToMessagesUseCase';
import type { ChatRepository } from '../../src/features/chat/domain/repositories/ChatRepository';
import type { Message } from '../../src/features/chat/domain/entities/Message';

const message: Message = {
  id: 'm1',
  conversationId: 'c1',
  senderId: 'u1',
  content: '¿Está disponible?',
  createdAt: '2026-11-28T10:00:00.000Z',
  status: 'sent',
};

const repository: jest.Mocked<ChatRepository> = {
  getMessages: jest.fn().mockResolvedValue([message]),
  sendMessage: jest.fn().mockResolvedValue(message),
  subscribeToMessages: jest.fn().mockResolvedValue(() => undefined),
};

test('SendMessageUseCase delegate to domain contract', async () => {
  await new SendMessageUseCase(repository).execute('c1', '¿Está disponible?');
  expect(repository.sendMessage).toHaveBeenCalledWith('c1', '¿Está disponible?');
});

test('GetMessagesUseCase returns ordered messages from repository', async () => {
  const result = await new GetMessagesUseCase(repository).execute('c1');
  expect(result).toEqual([message]);
});

test('SubscribeToMessagesUseCase forwards unsubscribe', async () => {
  const stop = jest.fn();
  repository.subscribeToMessages.mockResolvedValueOnce(stop);
  const onMessage = jest.fn();
  const unsubscribe = await new SubscribeToMessagesUseCase(repository).execute('c1', onMessage);
  await unsubscribe();
  expect(stop).toHaveBeenCalled();
});
