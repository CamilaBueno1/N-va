import type { PasswordRecoveryRepository } from '../../domain/repositories/PasswordRecoveryRepository';

export class UpdateRecoveredPasswordUseCase {
  constructor(private readonly repository: PasswordRecoveryRepository) {}

  async execute(password: string, confirmation: string) {
    if (password.length < 6) throw new Error('Usa una contraseña de al menos 6 caracteres.');
    if (password !== confirmation) throw new Error('Las contraseñas no coinciden.');
    await this.repository.update(password);
  }
}
