import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { container } from '../../../../di/container';
import type { Message } from '../../domain/entities/Message';
import type { Product } from '../../../products/domain/entities/Product';
import type { User } from '../../../auth/domain/entities/User';

function mergeMessages(current: Message[], incoming: Message[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  incoming.forEach((message) => byId.set(message.id, message));
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function useChat(
  id: string | undefined,
  user: User | null,
  productId?: string,
  sellerId?: string,
) {
  const isDraft = id === 'draft';
  const [activeRoomId, setActiveRoomId] = useState<string | undefined>(isDraft ? undefined : id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [historyLoading, setHistoryLoading] = useState(!isDraft);
  const [connection, setConnection] = useState<'connecting' | 'connected' | 'disconnected'>(
    isDraft ? 'connected' : 'connecting',
  );
  const [subscriptionAttempt, setSubscriptionAttempt] = useState(0);
  const [relatedProduct, setRelatedProduct] = useState<Product | null>(null);
  const listRef = useRef<FlatList<Message>>(null);
  const followLatest = useRef(true);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    container.products.getById
      .execute(productId)
      .then((item) => {
        if (active) setRelatedProduct(item);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [productId]);

  const load = useCallback(
    async (active: () => boolean) => {
      if (!activeRoomId) return;
      try {
        const history = await container.chat.getMessages.execute(activeRoomId);
        if (active()) setMessages((current) => mergeMessages(current, history));
      } catch (cause) {
        if (active()) {
          setError(cause instanceof Error ? cause.message : 'No fue posible cargar los mensajes.');
        }
      } finally {
        if (active()) setHistoryLoading(false);
      }
    },
    [activeRoomId],
  );

  useEffect(() => {
    if (!activeRoomId) return;
    let disposed = false;
    const active = () => !disposed;
    const initialLoad = setTimeout(() => {
      void load(active);
    }, 0);
    let unsubscribe: (() => void) | undefined;
    container.chat.subscribe
      .execute(
        activeRoomId,
        (message) => {
          if (disposed) return;
          setMessages((current) => mergeMessages(current, [message]));
          setConnection('connected');
        },
        () => {
          if (!disposed) setConnection('disconnected');
        },
        () => {
          if (disposed) return;
          setConnection('connected');
          void load(active);
        },
      )
      .then((stop) => {
        if (disposed) {
          void stop();
          return;
        }
        unsubscribe = stop;
      })
      .catch((cause) => {
        if (disposed) return;
        setConnection('disconnected');
        setError(cause instanceof Error ? cause.message : 'No fue posible conectar Realtime.');
      });
    return () => {
      disposed = true;
      clearTimeout(initialLoad);
      if (unsubscribe) void unsubscribe();
    };
  }, [activeRoomId, load, subscriptionAttempt]);

  const send = async () => {
    if (!user || !draft.trim()) return;
    const content = draft.trim();
    followLatest.current = true;
    setDraft('');
    setError('');

    let targetRoomId = activeRoomId;
    if (!targetRoomId) {
      if (!sellerId || !productId) {
        setError('No se pudo identificar el producto para iniciar el chat.');
        return;
      }
      try {
        const created = await container.conversations.getOrCreate.execute(
          user.id,
          sellerId,
          productId,
        );
        targetRoomId = created.id;
        setActiveRoomId(created.id);
      } catch (cause) {
        setDraft(content);
        setError(cause instanceof Error ? cause.message : 'No fue posible iniciar la conversación.');
        return;
      }
    }

    const optimistic: Message = {
      id: randomUUID(),
      conversationId: targetRoomId,
      senderId: user.id,
      content,
      createdAt: new Date().toISOString(),
      status: 'sending',
    };
    setMessages((current) => [...current, optimistic]);
    try {
      const sent = await container.chat.sendMessage.execute(targetRoomId, content, optimistic.id);
      setMessages((current) => mergeMessages(current, [sent]));
      setError('');
    } catch (cause) {
      setMessages((current) =>
        current.map((item) =>
          item.id === optimistic.id && item.status === 'sending'
            ? { ...item, status: 'failed' }
            : item,
        ),
      );
      setError(cause instanceof Error ? cause.message : 'El mensaje no pudo enviarse.');
    }
  };

  const retry = (message: Message) => {
    setMessages((current) =>
      current.map((item) => (item.id === message.id ? { ...item, status: 'sending' } : item)),
    );
    const targetRoomId = activeRoomId ?? message.conversationId;
    if (!targetRoomId) return;
    container.chat.sendMessage
      .execute(targetRoomId, message.content, message.id)
      .then((sent) => {
        setMessages((current) => mergeMessages(current, [sent]));
        setError('');
      })
      .catch((cause) => {
        setMessages((current) =>
          current.map((item) =>
            item.id === message.id && item.status === 'sending'
              ? { ...item, status: 'failed' }
              : item,
          ),
        );
        setError(cause instanceof Error ? cause.message : 'El mensaje no pudo enviarse.');
      });
  };

  function reconnect() {
    if (!activeRoomId) return;
    setConnection('connecting');
    setError('');
    setSubscriptionAttempt((attempt) => attempt + 1);
  }

  function onScroll({
    nativeEvent: { contentOffset, contentSize, layoutMeasurement },
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    followLatest.current = contentSize.height - contentOffset.y - layoutMeasurement.height < 90;
  }

  function onContentSizeChange() {
    if (followLatest.current) listRef.current?.scrollToEnd({ animated: true });
  }

  return {
    activeRoomId,
    messages,
    historyLoading,
    draft,
    setDraft,
    error,
    connection,
    relatedProduct,
    listRef,
    onScroll,
    onContentSizeChange,
    send,
    retry,
    reconnect,
  };
}
