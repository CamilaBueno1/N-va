import type { PasswordRecoveryRepository } from '../../domain/repositories/PasswordRecoveryRepository';

export class OpenPasswordRecoveryUseCase {
  constructor(private readonly repository: PasswordRecoveryRepository) {}

  async execute(url: string) {
    // React Native does not implement every property of the URL class.
    const fragmentStart = url.indexOf('#');
    const queryStart = url.indexOf('?');
    const end = fragmentStart < 0 ? url.length : fragmentStart;
    const query = new URLSearchParams(queryStart >= 0 && queryStart < end ? url.slice(queryStart + 1, end) : '');
    const fragment = new URLSearchParams(fragmentStart < 0 ? '' : url.slice(fragmentStart + 1));
    const parameter = (name: string) => fragment.get(name) ?? query.get(name);

    if (parameter('type') !== 'recovery' || parameter('error')) {
      throw new Error('Este enlace de recuperación no es válido. Solicita uno nuevo.');
    }
    const tokenHash = parameter('token_hash');
    if (tokenHash) return this.repository.open({ tokenHash });

    const accessToken = parameter('access_token');
    const refreshToken = parameter('refresh_token');
    if (!accessToken || !refreshToken) throw new Error('El enlace de recuperación está incompleto.');
    await this.repository.open({ accessToken, refreshToken });
  }
}
