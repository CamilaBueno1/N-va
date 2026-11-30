import type { ConversationRepository } from '../../domain/repositories/ConversationRepository';

export class GetConversationsUseCase {
  constructor(private readonly repository: ConversationRepository) {}
  execute(userId: string) { return this.repository.getConversations(userId); }
}
