import { BadRequestException, NotFoundException } from '@nestjs/common';
import { IncidentStatus } from '@prisma/client';
import {
  AcknowledgeIncidentHandler,
  ResolveIncidentHandler,
} from './incident.command-handlers';
import { AcknowledgeIncidentCommand, ResolveIncidentCommand } from '../incident.commands';
import { IIncidentRepository } from '../../ports/incident.repository';
import { mockIncident } from '@test/helpers/mock-factories';

describe('Incident Command Handlers', () => {
  const incidentRepository = {
    findById: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
  } as unknown as IIncidentRepository;

  beforeEach(() => jest.clearAllMocks());

  describe('AcknowledgeIncidentHandler', () => {
    it('should acknowledge a reported incident', async () => {
      (incidentRepository.findById as jest.Mock).mockResolvedValue(mockIncident());
      const handler = new AcknowledgeIncidentHandler(incidentRepository);

      await handler.execute(new AcknowledgeIncidentCommand('incident-1'));

      expect(incidentRepository.update).toHaveBeenCalledWith('incident-1', {
        status: IncidentStatus.ACKNOWLEDGED,
      });
    });

    it('should throw when incident not found', async () => {
      (incidentRepository.findById as jest.Mock).mockResolvedValue(null);
      const handler = new AcknowledgeIncidentHandler(incidentRepository);

      await expect(
        handler.execute(new AcknowledgeIncidentCommand('missing')),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('ResolveIncidentHandler', () => {
    it('should resolve an in-progress incident', async () => {
      (incidentRepository.findById as jest.Mock).mockResolvedValue(
        mockIncident({ status: IncidentStatus.IN_PROGRESS }),
      );
      const handler = new ResolveIncidentHandler(incidentRepository);

      await handler.execute(new ResolveIncidentCommand('incident-1'));

      expect(incidentRepository.update).toHaveBeenCalledWith('incident-1', {
        status: IncidentStatus.RESOLVED,
      });
    });

    it('should reject resolving already resolved incident', async () => {
      (incidentRepository.findById as jest.Mock).mockResolvedValue(
        mockIncident({ status: IncidentStatus.RESOLVED }),
      );
      const handler = new ResolveIncidentHandler(incidentRepository);

      await expect(
        handler.execute(new ResolveIncidentCommand('incident-1')),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
