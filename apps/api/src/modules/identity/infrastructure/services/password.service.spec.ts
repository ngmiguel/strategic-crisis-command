import { PasswordService } from '../../infrastructure/services/password.service';

describe('PasswordService', () => {
  const service = new PasswordService();

  jest.setTimeout(15000);

  it('should hash and verify password correctly', async () => {
    const hash = await service.hash('SecurePass123!');
    expect(hash).not.toBe('SecurePass123!');
    expect(await service.compare('SecurePass123!', hash)).toBe(true);
  });

  it('should reject wrong password', async () => {
    const hash = await service.hash('SecurePass123!');
    expect(await service.compare('WrongPassword', hash)).toBe(false);
  });
});
