import type { ProductRepository } from '../../domain/repositories/ProductRepository';
import type { Product } from '../../domain/entities/Product';

export class CreateProductUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) { return this.repository.createProduct(product); }
}
