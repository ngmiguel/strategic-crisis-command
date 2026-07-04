import { ConflictException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { RegisterHandler } from '../../application/handlers/register.handler';
import { RegisterCommand } from '../../application/commands/register.command';
import { PasswordService } from '../../infrastructure/services/password.service';
import { TokenService } from '../../infrastructure/services/token.service';
import {
  IUserRepository,
} from '../../domain/repositories/user.repository.interface';

import { mockUser } from '@test/helpers/mock-factories';

describe('RegisterHandler', () => {
  const findByEmail = jest.fn();
  const create = jest.fn();
  const saveRefreshToken = jest.fn();
  const userRepository = {
    findByEmail,
    create,
    saveRefreshToken,
  } as unknown as IUserRepository;
  const passwordService = {
    hash: jest.fn().mockResolvedValue('hashed-password'),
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

  const handler = new RegisterHandler(userRepository, passwordService, tokenService);

  beforeEach(() => jest.clearAllMocks());

  it('should register a new user successfully', async () => {
    findByEmail.mockResolvedValue(null);
    create.mockResolvedValue(mockUser({ role: UserRole.OPERATOR }));

    const result = await handler.execute(
      new RegisterCommand({
        email: 'new@scop.io',
        password: 'Pass123!',
        firstName: 'New',
        lastName: 'User',
      }),
    );

    expect(result.accessToken).toBe('access-token');
    expect(result.user.email).toBe('test@scop.io');
    expect(saveRefreshToken).toHaveBeenCalled();
  });

  it('should throw ConflictException when email exists', async () => {
    findByEmail.mockResolvedValue(mockUser());

    await expect(
      handler.execute(
        new RegisterCommand({
          email: 'test@scop.io',
          password: 'Pass123!',
          firstName: 'Test',
          lastName: 'User',
        }),
      ),
    ).rejects.toThrow(ConflictException);
  });
});
