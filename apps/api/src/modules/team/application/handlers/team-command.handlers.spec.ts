import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TeamStatus } from '@prisma/client';
import { CreateTeamHandler, DeployTeamHandler } from './team-command.handlers';
import { CreateTeamCommand, DeployTeamCommand } from '../commands/team.commands';
import { TeamRepository } from '../../infrastructure/team.repository';
import { mockTeam } from '@test/helpers/mock-factories';

describe('Team Command Handlers', () => {
  const teamRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
  } as unknown as TeamRepository;

  beforeEach(() => jest.clearAllMocks());

  describe('CreateTeamHandler', () => {
    it('should create a team', async () => {
      (teamRepository.create as jest.Mock).mockResolvedValue(mockTeam());
      const handler = new CreateTeamHandler(teamRepository);

      const result = await handler.execute(
        new CreateTeamCommand('Alpha', 'Emergency', TeamStatus.STANDBY, 10, 0.95),
      );

      expect(teamRepository.create).toHaveBeenCalled();
      expect(result.id).toBe('team-1');
    });
  });

  describe('DeployTeamHandler', () => {
    it('should deploy a standby team', async () => {
      (teamRepository.findById as jest.Mock).mockResolvedValue(mockTeam());
      (teamRepository.update as jest.Mock).mockResolvedValue(
        mockTeam({ status: TeamStatus.DEPLOYED }),
      );
      const handler = new DeployTeamHandler(teamRepository);

      await handler.execute(new DeployTeamCommand('team-1', 48.85, 2.35));

      expect(teamRepository.update).toHaveBeenCalledWith(
        'team-1',
        expect.objectContaining({ status: TeamStatus.DEPLOYED }),
      );
    });

    it('should reject deploying unavailable team', async () => {
      (teamRepository.findById as jest.Mock).mockResolvedValue(
        mockTeam({ status: TeamStatus.UNAVAILABLE }),
      );
      const handler = new DeployTeamHandler(teamRepository);

      await expect(
        handler.execute(new DeployTeamCommand('team-1', 48.85, 2.35)),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw when team not found', async () => {
      (teamRepository.findById as jest.Mock).mockResolvedValue(null);
      const handler = new DeployTeamHandler(teamRepository);

      await expect(
        handler.execute(new DeployTeamCommand('missing', 0, 0)),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
