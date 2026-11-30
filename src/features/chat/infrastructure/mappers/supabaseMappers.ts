import type { Conversation } from '../../domain/entities/Conversation';

import type { Message } from '../../domain/entities/Message';

export const mapSupabaseConversation = (row: Record<string, any>): Conversation => ({
  id: String(row.id),
  clientId: String(row.client_id),
  sellerId: String(row.seller_id),
  productId: String(row.product_id),
  productName: String(row.product_name ?? row.products?.name ?? 'Producto'),
  interlocutorName: String(row.interlocutor_name ?? row.profiles?.name ?? 'Usuario'),
  createdAt: String(row.created_at),
});

export const mapSupabaseMessage = (row: Record<string, any>): Message => ({
  id: String(row.id),
  conversationId: String(row.conversation_id),
  senderId: String(row.sender_id),
  content: String(row.content),
  createdAt: String(row.created_at),
  status: 'sent',
});
