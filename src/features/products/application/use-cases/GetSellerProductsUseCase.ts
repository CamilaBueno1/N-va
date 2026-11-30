import type { ProductRepository } from '../../domain/repositories/ProductRepository';

export class GetSellerProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}
  execute(sellerId: string) { return this.repository.getSellerProducts(sellerId); }
}
