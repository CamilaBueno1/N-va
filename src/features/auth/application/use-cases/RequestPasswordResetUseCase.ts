import type { PasswordRecoveryRepository } from '../../domain/repositories/PasswordRecoveryRepository';

export class RequestPasswordResetUseCase {
  constructor(private readonly repository: PasswordRecoveryRepository) {}

  async execute(email: string, redirectTo: string) {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) throw new Error('Escribe un correo válido.');
    if (!redirectTo) throw new Error('El envío de enlaces todavía no está disponible en esta versión.');
    await this.repository.request(address, redirectTo);
  }
}
