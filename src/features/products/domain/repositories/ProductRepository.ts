import type { Product } from '../entities/Product';

export interface ProductRepository {
  getProducts(search?: string, category?: string): Promise<Product[]>;
  getProductById(id: string): Promise<Product | null>;
  getSellerProducts(sellerId: string): Promise<Product[]>;
  createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>;
  updateProduct(id: string, product: Partial<Omit<Product, 'id' | 'sellerId' | 'createdAt'>>): Promise<Product>;
}
