import { ConflictException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UserRole } from '@prisma/client';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { RegisterCommand } from '../commands/register.command';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface';
import { PasswordService } from '../../infrastructure/services/password.service';
import { TokenService } from '../../infrastructure/services/token.service';

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand, AuthResponseDto> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  async execute(command: RegisterCommand): Promise<AuthResponseDto> {
    const { email, password, firstName, lastName } = command.dto;

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await this.passwordService.hash(password);
    const user = await this.userRepository.create({
      email,
      passwordHash,
      firstName,
      lastName,
      role: UserRole.OPERATOR,
    });

    const tokens = await this.tokenService.generateAuthTokens({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    await this.userRepository.saveRefreshToken(
      user.id,
      this.tokenService.hashRefreshToken(tokens.refreshToken),
      tokens.refreshTokenExpiresAt,
    );

    return {
      tokenType: 'Bearer',
      expiresIn: tokens.accessTokenExpiresIn,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }
}
