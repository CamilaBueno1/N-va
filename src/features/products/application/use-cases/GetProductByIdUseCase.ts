import type { ProductRepository } from '../../domain/repositories/ProductRepository';

export class GetProductByIdUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(id: string) { return this.repository.getProductById(id); }
}
