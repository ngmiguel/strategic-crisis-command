import { UnauthorizedException } from '@nestjs/common';
import { LoginHandler } from '../../application/handlers/login.handler';
import { LoginCommand } from '../../application/commands/login.command';
import { PasswordService } from '../../infrastructure/services/password.service';
import { TokenService } from '../../infrastructure/services/token.service';
import {
  IUserRepository,
} from '../../domain/repositories/user.repository.interface';

import { mockUser } from '@test/helpers/mock-factories';

describe('LoginHandler', () => {
  const findByEmail = jest.fn();
  const saveRefreshToken = jest.fn();
  const revokeAllUserRefreshTokens = jest.fn();
  const userRepository = {
    findByEmail,
    saveRefreshToken,
    revokeAllUserRefreshTokens,
  } as unknown as IUserRepository;
  const passwordService = {
    compare: jest.fn(),
  } as unknown as PasswordService;
  const tokenService = {
    generateAuthTokens: jest.fn().mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      accessTokenExpiresIn: 900,
      refreshTokenExpiresAt: new Date(),
    }),
    hashRefreshToken: jest.fn().mockReturnValue('hashed-refresh'),
  } as unknown as TokenService;

  const handler = new LoginHandler(userRepository, passwordService, tokenService);

  beforeEach(() => jest.clearAllMocks());

  it('should login with valid credentials', async () => {
    findByEmail.mockResolvedValue(mockUser());
    (passwordService.compare as jest.Mock).mockResolvedValue(true);

    const result = await handler.execute(
      new LoginCommand({ email: 'test@scop.io', password: 'Pass123!' }),
    );

    expect(result.accessToken).toBe('access-token');
  });

  it('should throw when user not found', async () => {
    findByEmail.mockResolvedValue(null);

    await expect(
      handler.execute(new LoginCommand({ email: 'unknown@scop.io', password: 'Pass123!' })),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should throw when password is invalid', async () => {
    findByEmail.mockResolvedValue(mockUser());
    (passwordService.compare as jest.Mock).mockResolvedValue(false);

    await expect(
      handler.execute(new LoginCommand({ email: 'test@scop.io', password: 'wrong' })),
    ).rejects.toThrow(UnauthorizedException);
  });
});
