import type { AuthRepository } from '../../domain/repositories/AuthRepository';

export class GetCurrentUserUseCase {
  constructor(private readonly auth: AuthRepository) {}
  execute() { return this.auth.getCurrentUser(); }
}
