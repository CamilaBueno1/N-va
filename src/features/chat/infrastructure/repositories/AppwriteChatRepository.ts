import { Channel, Query, Realtime, TablesDB } from 'appwrite';
import type { Models } from 'appwrite';
import type { ChatRepository } from '../../domain/repositories/ChatRepository';
import type { Message } from '../../domain/entities/Message';
import { getAppwriteClient, invokeAppwriteChat } from '../appwrite/client';
import { environment } from '../../../../shared/infrastructure/config/environment';

interface AppwriteMessageRow extends Models.Row {
  conversationId: string;
  senderId: string;
  content: string;
  originalCreatedAt?: string;
}

export class AppwriteChatRepository implements ChatRepository {
  private map(row: AppwriteMessageRow): Message {
    return {
      id: row.$id,
      conversationId: row.conversationId,
      senderId: row.senderId,
      content: row.content,
      createdAt: row.originalCreatedAt ?? row.$createdAt,
      status: 'sent',
    };
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    const tablesDB = new TablesDB(await getAppwriteClient());
    const messages: Message[] = [];
    let cursor: string | undefined;
    do {
      const { rows } = await tablesDB.listRows<AppwriteMessageRow>({
        databaseId: environment.appwriteDatabaseId,
        tableId: environment.appwriteMessagesTableId,
        queries: [
          Query.equal('conversationId', conversationId),
          Query.orderAsc('$id'),
          Query.limit(100),
          ...(cursor ? [Query.cursorAfter(cursor)] : []),
        ],
      });
      messages.push(...rows.map((row) => this.map(row)));
      cursor = rows.length === 100 ? rows.at(-1)?.$id : undefined;
    } while (cursor);
    return messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async sendMessage(conversationId: string, content: string, messageId?: string): Promise<Message> {
    const row = await invokeAppwriteChat<AppwriteMessageRow>({ action: 'send', conversationId, content, messageId });
    return this.map(row);
  }

  async subscribeToMessages(
    conversationId: string,
    onMessage: (message: Message) => void,
    onError?: (error: Error) => void,
    onConnected?: () => void
  ): Promise<() => void> {
    const realtime = new Realtime(await getAppwriteClient());
    let active = true;
    const reportFailure = (error?: Error) => {
      if (active) onError?.(error ?? new Error('Se perdió la conexión de Appwrite Realtime.'));
    };
    realtime.onError(reportFailure);
    realtime.onClose(() => reportFailure());
    realtime.onOpen(() => { if (active) onConnected?.(); });

    const channel = Channel.tablesdb(environment.appwriteDatabaseId)
      .table(environment.appwriteMessagesTableId)
      .row();
    try {
      await realtime.subscribe<AppwriteMessageRow>(channel, (event) => {
        if (!active || event.payload.conversationId !== conversationId) return;
        if (event.events.some((name) => name.endsWith('.create'))) onMessage(this.map(event.payload));
      }, [Query.equal('conversationId', conversationId)]);
    } catch (error) {
      active = false;
      await realtime.disconnect();
      throw error;
    }
    return () => {
      active = false;
      void realtime.disconnect();
    };
  }
}
