import type { ConversationRepository } from '../../domain/repositories/ConversationRepository';
import type { Conversation } from '../../domain/entities/Conversation';
import { getSupabaseClient } from '../../../../shared/infrastructure/supabase/client';
import { mapSupabaseConversation } from '../mappers/supabaseMappers';

export class SupabaseConversationRepository implements ConversationRepository {
  async getOrCreateConversation(clientId: string, sellerId: string, productId: string): Promise<Conversation> {
    const supabase = getSupabaseClient();
    const { data: existing, error: findError } = await supabase
      .from('conversations')
      .select('*, products(name), profiles:seller_id(name)')
      .eq('client_id', clientId)
      .eq('seller_id', sellerId)
      .eq('product_id', productId)
      .maybeSingle();
    if (findError) throw findError;
    if (existing) return mapSupabaseConversation(existing as Record<string, any>);

    const { data, error } = await supabase
      .from('conversations')
      .insert({ client_id: clientId, seller_id: sellerId, product_id: productId })
      .select('*, products(name), profiles:seller_id(name)')
      .single();
    if (error?.code === '23505') {
      const { data: concurrent, error: concurrentError } = await supabase
        .from('conversations')
        .select('*, products(name), profiles:seller_id(name)')
        .eq('client_id', clientId)
        .eq('seller_id', sellerId)
        .eq('product_id', productId)
        .single();
      if (concurrentError) throw concurrentError;
      return mapSupabaseConversation(concurrent);
    }
    if (error) throw error;
    return mapSupabaseConversation(data as Record<string, any>);
  }

  async getConversations(userId: string): Promise<Conversation[]> {
    const supabase = getSupabaseClient();
    const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', userId).single();
    if (profileError) throw profileError;
    const role = profile?.role === 'seller' ? 'seller_id' : 'client_id';
    const contact = role === 'seller_id' ? 'client_id' : 'seller_id';
    const { data, error } = await supabase
      .from('conversations')
      .select(`*, products(name), profiles:${contact}(name)`)
      .eq(role, userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map((row: Record<string, any>) => mapSupabaseConversation(row));
  }
}
