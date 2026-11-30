import type { ChatRepository } from '../../domain/repositories/ChatRepository';
import type { Message } from '../../domain/entities/Message';
import { getSupabaseClient } from '../../../../shared/infrastructure/supabase/client';
import { mapSupabaseMessage } from '../mappers/supabaseMappers';

export class SupabaseChatRepository implements ChatRepository {
  async getMessages(conversationId: string): Promise<Message[]> {
    const { data, error } = await getSupabaseClient()
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row: Record<string, any>) => mapSupabaseMessage(row));
  }

  async sendMessage(conversationId: string, content: string, messageId?: string): Promise<Message> {
    const supabase = getSupabaseClient();
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session?.user) throw new Error('Sesión expirada. Vuelve a iniciar sesión.');
    const { data, error } = await supabase
      .from('messages')
      .insert({
        ...(messageId ? { id: messageId } : {}),
        conversation_id: conversationId,
        sender_id: auth.session.user.id,
        content: content.trim(),
      })
      .select('*')
      .single();
    if (error?.code === '23505' && messageId) {
      const { data: existing, error: lookupError } = await supabase
        .from('messages')
        .select('*')
        .eq('id', messageId)
        .eq('conversation_id', conversationId)
        .eq('sender_id', auth.session.user.id)
        .eq('content', content.trim())
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (existing) return mapSupabaseMessage(existing);
    }
    if (error) throw error;
    return mapSupabaseMessage(data as Record<string, any>);
  }

  async subscribeToMessages(conversationId: string, onMessage: (message: Message) => void, onError?: (error: Error) => void, onConnected?: () => void) {
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`nova:messages:${conversationId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        (payload: { new: Record<string, any> }) => onMessage(mapSupabaseMessage(payload.new))
      )
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          onConnected?.();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          onError?.(new Error('Se perdió la conexión del chat.'));
        }
      });
    return () => {
      void supabase.removeChannel(channel);
    };
  }
}
