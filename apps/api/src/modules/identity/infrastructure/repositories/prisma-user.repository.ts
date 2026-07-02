import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import {
  CreateUserData,
  IUserRepository,
  UserWithRefreshTokens,
} from '../../domain/repositories/user.repository.interface';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  findByIdWithRefreshTokens(id: string): Promise<UserWithRefreshTokens | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        refreshTokens: {
          select: {
            token: true,
            expiresAt: true,
          },
        },
      },
    });
  }

  create(data: CreateUserData): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async saveRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        token: tokenHash,
        userId,
        expiresAt,
      },
    });
  }

  async findRefreshToken(tokenHash: string): Promise<{ userId: string; expiresAt: Date } | null> {
    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { token: tokenHash },
      select: {
        userId: true,
        expiresAt: true,
      },
    });

    return tokenRecord;
  }

  async revokeRefreshToken(tokenHash: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { token: tokenHash },
    });
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }
}
