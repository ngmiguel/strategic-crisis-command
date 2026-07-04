import {
  CrisisSeverity,
  CrisisStatus,
  IncidentStatus,
  IncidentType,
  JournalEntryType,
  ReplayStatus,
  ResourceStatus,
  ResourceType,
  SimulationStatus,
  TeamStatus,
  UserRole,
} from '@prisma/client';

export const mockUser = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'user-1',
  email: 'test@scop.io',
  passwordHash: 'hashed',
  firstName: 'Test',
  lastName: 'User',
  role: UserRole.OPERATOR,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockCrisis = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'crisis-1',
  title: 'Test Crisis',
  description: 'Crisis description',
  status: CrisisStatus.DRAFT,
  severity: CrisisSeverity.MEDIUM,
  commanderId: 'user-1',
  startedAt: null,
  resolvedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockIncident = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'incident-1',
  crisisId: 'crisis-1',
  title: 'Power Outage',
  description: 'Major outage',
  type: IncidentType.MAJOR_OUTAGE,
  status: IncidentStatus.REPORTED,
  severity: CrisisSeverity.HIGH,
  latitude: 48.8566,
  longitude: 2.3522,
  impactScore: 50,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockResource = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'resource-1',
  name: 'Medical Unit',
  type: ResourceType.MEDICAL,
  status: ResourceStatus.AVAILABLE,
  quantity: 10,
  maxQuantity: 20,
  unitCost: 5000,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockTeam = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'team-1',
  name: 'Alpha Response',
  specialty: 'Emergency',
  status: TeamStatus.STANDBY,
  capacity: 10,
  efficiency: 0.95,
  latitude: null,
  longitude: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockSimulation = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'sim-1',
  crisisId: 'crisis-1',
  userId: 'user-1',
  status: SimulationStatus.RUNNING,
  tickCount: 0,
  eventProbability: 0.15,
  startedAt: new Date(),
  completedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const mockSnapshot = (tickNumber = 1) => ({
  id: `snapshot-${tickNumber}`,
  simulationId: 'sim-1',
  tickNumber,
  state: { tick: tickNumber },
  capturedAt: new Date(),
});

export const mockJournalEntry = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'journal-1',
  crisisId: 'crisis-1',
  userId: 'user-1',
  type: JournalEntryType.ACTION,
  message: 'Test action',
  metadata: {},
  createdAt: new Date(),
  ...overrides,
});

export const mockReplay = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 'replay-1',
  simulationId: 'sim-1',
  userId: 'user-1',
  status: ReplayStatus.PENDING,
  currentTick: 0,
  startedAt: null,
  completedAt: null,
  createdAt: new Date(),
  ...overrides,
});
