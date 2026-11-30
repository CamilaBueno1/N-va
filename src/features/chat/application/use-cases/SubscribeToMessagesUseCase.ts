import type { ChatRepository } from '../../domain/repositories/ChatRepository';

export class SubscribeToMessagesUseCase {
  constructor(private readonly repository: ChatRepository) {}
  execute(conversationId: string, onMessage: Parameters<ChatRepository['subscribeToMessages']>[1], onError?: Parameters<ChatRepository['subscribeToMessages']>[2], onConnected?: () => void) {
    return this.repository.subscribeToMessages(conversationId, onMessage, onError, onConnected);
  }
}
