import type { Product } from '../../domain/entities/Product';

export const mapSupabaseProduct = (row: Record<string, any>): Product => ({
  id: String(row.id),
  sellerId: String(row.seller_id),
  sellerName: String(row.seller_name ?? row.profiles?.name ?? 'Vendedor'),
  name: String(row.name),
  description: String(row.description),
  category: row.category,
  price: Number(row.price),
  imageUrl: String(row.image_url ?? ''),
  createdAt: String(row.created_at),
  updatedAt: String(row.updated_at ?? row.created_at),
});
