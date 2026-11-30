import type { ProductRepository } from '../../domain/repositories/ProductRepository';
import type { Product } from '../../domain/entities/Product';

export class UpdateProductUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(id: string, product: Partial<Omit<Product, 'id' | 'sellerId' | 'createdAt'>>) {
    return this.repository.updateProduct(id, product);
  }
}
