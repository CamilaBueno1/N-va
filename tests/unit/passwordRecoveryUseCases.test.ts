import { OpenPasswordRecoveryUseCase } from '../../src/features/auth/application/use-cases/OpenPasswordRecoveryUseCase';
import { RequestPasswordResetUseCase } from '../../src/features/auth/application/use-cases/RequestPasswordResetUseCase';
import { UpdateRecoveredPasswordUseCase } from '../../src/features/auth/application/use-cases/UpdateRecoveredPasswordUseCase';
import type { PasswordRecoveryRepository } from '../../src/features/auth/domain/repositories/PasswordRecoveryRepository';

const repository: jest.Mocked<PasswordRecoveryRepository> = {
  request: jest.fn().mockResolvedValue(undefined),
  open: jest.fn().mockResolvedValue(undefined),
  update: jest.fn().mockResolvedValue(undefined),
};

beforeEach(() => jest.clearAllMocks());

test('requests recovery with the validated address and callback', async () => {
  const request = new RequestPasswordResetUseCase(repository);
  await expect(request.execute('incorrecto', 'novamarket://reset-password')).rejects.toThrow('correo válido');
  await expect(request.execute('correo@example.test', '')).rejects.toThrow('no está disponible');
  expect(repository.request).not.toHaveBeenCalled();
  await request.execute(' correo@example.test ', 'novamarket://reset-password');
  expect(repository.request).toHaveBeenCalledWith('correo@example.test', 'novamarket://reset-password');
});

test('opens the Supabase recovery fragment from a native link', async () => {
  await new OpenPasswordRecoveryUseCase(repository).execute('novamarket://reset-password#access_token=access&refresh_token=refresh&type=recovery');
  expect(repository.open).toHaveBeenCalledWith({ accessToken: 'access', refreshToken: 'refresh' });
});

test('accepts a recovery token hash and rejects links from other flows', async () => {
  const open = new OpenPasswordRecoveryUseCase(repository);
  await expect(open.execute('https://app.test/reset-password?type=signup&token_hash=hash')).rejects.toThrow('no es válido');
  await expect(open.execute('https://app.test/reset-password#type=recovery&access_token=access')).rejects.toThrow('incompleto');
  expect(repository.open).not.toHaveBeenCalled();
  await open.execute('https://app.test/reset-password?token_hash=hash&type=recovery');
  expect(repository.open).toHaveBeenCalledWith({ tokenHash: 'hash' });
});

test('updates the password only after minimum length and confirmation match', async () => {
  const update = new UpdateRecoveredPasswordUseCase(repository);
  await expect(update.execute('123', '123')).rejects.toThrow('al menos 6');
  await expect(update.execute('clave-segura', 'otra-clave')).rejects.toThrow('no coinciden');
  expect(repository.update).not.toHaveBeenCalled();
  await update.execute('clave-segura', 'clave-segura');
  expect(repository.update).toHaveBeenCalledWith('clave-segura');
});
