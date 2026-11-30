import type { ConversationRepository } from '../../domain/repositories/ConversationRepository';

export class GetOrCreateConversationUseCase {
  constructor(private readonly repository: ConversationRepository) {}
  execute(clientId: string, sellerId: string, productId: string) {
    return this.repository.getOrCreateConversation(clientId, sellerId, productId);
  }
}
