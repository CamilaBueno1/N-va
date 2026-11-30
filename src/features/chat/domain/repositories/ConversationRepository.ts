import type { Conversation } from '../entities/Conversation';

export interface ConversationRepository {
  getOrCreateConversation(clientId: string, sellerId: string, productId: string): Promise<Conversation>;
  getConversations(userId: string): Promise<Conversation[]>;
}
