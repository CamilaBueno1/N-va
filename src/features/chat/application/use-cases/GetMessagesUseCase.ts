import type { ChatRepository } from '../../domain/repositories/ChatRepository';

export class GetMessagesUseCase {
  constructor(private readonly repository: ChatRepository) {}
  execute(conversationId: string) { return this.repository.getMessages(conversationId); }
}
