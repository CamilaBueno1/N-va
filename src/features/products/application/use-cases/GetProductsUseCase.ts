import type { ProductRepository } from '../../domain/repositories/ProductRepository';

export class GetProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(search?: string, category?: string) { return this.repository.getProducts(search, category); }
}
