import type { ProductRepository } from '../../domain/repositories/ProductRepository';
import type { Product } from '../../domain/entities/Product';
import { getSupabaseClient } from '../../../../shared/infrastructure/supabase/client';
import { mapSupabaseProduct } from '../mappers/supabaseMappers';

export class SupabaseProductRepository implements ProductRepository {
  async getProducts(search?: string, category?: string): Promise<Product[]> {
    let query = getSupabaseClient().from('products').select('*, profiles:seller_id(name)').order('created_at', { ascending: false });
    if (category) query = query.eq('category', category);
    if (search) query = query.ilike('name', `%${search}%`);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map((row: Record<string, any>) => mapSupabaseProduct(row));
  }

  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await getSupabaseClient()
      .from('products')
      .select('*, profiles:seller_id(name)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapSupabaseProduct(data as Record<string, any>) : null;
  }

  async getSellerProducts(sellerId: string): Promise<Product[]> {
    const { data, error } = await getSupabaseClient()
      .from('products')
      .select('*, profiles:seller_id(name)')
      .eq('seller_id', sellerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map((row: Record<string, any>) => mapSupabaseProduct(row));
  }

  async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const { data, error } = await getSupabaseClient()
      .from('products')
      .insert({
        seller_id: product.sellerId,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        image_url: product.imageUrl,
      })
      .select('*, profiles:seller_id(name)')
      .single();
    if (error) throw error;
    return mapSupabaseProduct(data as Record<string, any>);
  }

  async updateProduct(id: string, product: Partial<Omit<Product, 'id' | 'sellerId' | 'createdAt'>>): Promise<Product> {
    const { data, error } = await getSupabaseClient()
      .from('products')
      .update({
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        image_url: product.imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*, profiles:seller_id(name)')
      .single();
    if (error) throw error;
    return mapSupabaseProduct(data as Record<string, any>);
  }
}
