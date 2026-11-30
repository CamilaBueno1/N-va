import { useCallback, useEffect, useRef, useState } from 'react';
import { getSupabaseClient } from '../../../../shared/infrastructure/supabase/client';

export function useTypingPresence(roomId: string | undefined, userId: string | undefined) {
  const [otherTyping, setOtherTyping] = useState(false);
  const channelRef = useRef<ReturnType<ReturnType<typeof getSupabaseClient>['channel']> | null>(
    null,
  );
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSentAtRef = useRef(0);

  useEffect(() => {
    if (!roomId || roomId === 'draft' || !userId) return;

    let active = true;
    let channel: ReturnType<ReturnType<typeof getSupabaseClient>['channel']> | null = null;

    try {
      const supabase = getSupabaseClient();
      channel = supabase.channel(`nuva-typing:${roomId}`, {
        config: { broadcast: { self: false } },
      });

      channel
        .on('broadcast', { event: 'typing' }, ({ payload }: { payload?: { userId?: string; typing?: boolean } }) => {
          if (!active || !payload || payload.userId === userId) return;
          if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current);
            hideTimerRef.current = null;
          }
          if (payload.typing) {
            setOtherTyping(true);
            hideTimerRef.current = setTimeout(() => {
              if (active) setOtherTyping(false);
            }, 2800);
          } else {
            setOtherTyping(false);
          }
        })
        .subscribe();

      channelRef.current = channel;
    } catch {
      channelRef.current = null;
    }

    return () => {
      active = false;
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setOtherTyping(false);
      if (channel) {
        try {
          const supabase = getSupabaseClient();
          void supabase.removeChannel(channel);
        } catch {
          // ignore cleanup errors
        }
      }
      channelRef.current = null;
    };
  }, [roomId, userId]);

  const notifyTyping = useCallback(
    (typing: boolean) => {
      const channel = channelRef.current;
      if (!channel || !userId) return;
      const now = Date.now();
      if (typing && now - lastSentAtRef.current < 900) return;
      lastSentAtRef.current = typing ? now : 0;
      void channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId, typing },
      });
    },
    [userId],
  );

  const clearOtherTyping = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setOtherTyping(false);
  }, []);

  return { otherTyping, notifyTyping, clearOtherTyping };
}
