import type { ChatRepository } from '../../domain/repositories/ChatRepository';

export class SendMessageUseCase {
  constructor(private readonly repository: ChatRepository) {}
  execute(conversationId: string, content: string, messageId?: string) {
    const message = content.trim();
    if (!message || message.length > 4000) throw new Error('Escribe un mensaje de 1 a 4000 caracteres.');
    return messageId
      ? this.repository.sendMessage(conversationId, message, messageId)
      : this.repository.sendMessage(conversationId, message);
  }
}
