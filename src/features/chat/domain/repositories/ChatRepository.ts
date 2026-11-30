import type { Message } from '../entities/Message';

export interface ChatRepository {
  getMessages(conversationId: string): Promise<Message[]>;
  sendMessage(conversationId: string, content: string, messageId?: string): Promise<Message>;
  subscribeToMessages(
    conversationId: string,
    onMessage: (message: Message) => void,
    onError?: (error: Error) => void,
    onConnected?: () => void
  ): Promise<() => void>;
}
