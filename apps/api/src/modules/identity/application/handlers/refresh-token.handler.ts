import { Inject, UnauthorizedException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { RefreshTokenCommand } from '../commands/refresh-token.command';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface';
import { TokenService } from '../../infrastructure/services/token.service';

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenHandler implements ICommandHandler<RefreshTokenCommand, AuthResponseDto> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<AuthResponseDto> {
    const payload = await this.tokenService.verifyRefreshToken(command.refreshToken);
    const refreshTokenHash = this.tokenService.hashRefreshToken(command.refreshToken);
    const tokenRecord = await this.userRepository.findRefreshToken(refreshTokenHash);

    if (!tokenRecord || tokenRecord.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User is not allowed to authenticate');
    }

    await this.userRepository.revokeRefreshToken(refreshTokenHash);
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
