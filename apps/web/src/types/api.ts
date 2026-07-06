export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

export type UserRole = 'ADMIN' | 'COMMANDER' | 'OPERATOR' | 'OBSERVER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface AuthTokens {
  tokenType: string;
  expiresIn: number;
  accessToken: string;
  refreshToken: string;
  user: User;
}

export type CrisisStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'RESOLVED' | 'ARCHIVED';
export type CrisisSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Crisis {
  id: string;
  title: string;
  description: string;
  status: CrisisStatus;
  severity: CrisisSeverity;
  commanderId: string;
  startedAt?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type IncidentType =
  | 'MAJOR_OUTAGE'
  | 'CYBER_ATTACK'
  | 'STRIKE'
  | 'NATURAL_DISASTER'
  | 'LOGISTICS_FAILURE'
  | 'SECURITY_BREACH'
  | 'INFRASTRUCTURE_FAILURE';

export type IncidentStatus =
  | 'REPORTED'
  | 'ACKNOWLEDGED'
  | 'IN_PROGRESS'
  | 'CONTAINED'
  | 'RESOLVED'
  | 'CLOSED';

export interface Incident {
  id: string;
  crisisId: string;
  title: string;
  description: string;
  type: IncidentType;
  status: IncidentStatus;
  severity: CrisisSeverity;
  latitude: number;
  longitude: number;
  impactScore: number;
  createdAt: string;
  updatedAt: string;
}

export type EventType =
  | 'SYSTEM_ALERT'
  | 'RANDOM_EVENT'
  | 'DECISION_OUTCOME'
  | 'RESOURCE_CHANGE'
  | 'TEAM_DEPLOYMENT'
  | 'OBJECTIVE_UPDATE'
  | 'SIMULATION_TICK'
  | 'ESCALATION';

export interface CrisisEvent {
  id: string;
  crisisId: string;
  incidentId?: string | null;
  type: EventType;
  title: string;
  description: string;
  payload: Record<string, unknown>;
  probability?: number | null;
  occurredAt: string;
}

export type ResourceType =
  | 'PERSONNEL'
  | 'EQUIPMENT'
  | 'VEHICLE'
  | 'MEDICAL'
  | 'FINANCIAL'
  | 'TECHNOLOGY'
  | 'SUPPLY';

export type ResourceStatus = 'AVAILABLE' | 'ALLOCATED' | 'DEPLETED' | 'MAINTENANCE';

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  status: ResourceStatus;
  quantity: number;
  maxQuantity: number;
  unitCost: number;
  createdAt: string;
  updatedAt: string;
}

export type TeamStatus = 'STANDBY' | 'DEPLOYED' | 'ON_MISSION' | 'RETURNING' | 'UNAVAILABLE';

export interface Team {
  id: string;
  name: string;
  specialty: string;
  status: TeamStatus;
  capacity: number;
  efficiency: number;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
  updatedAt: string;
}

export type ObjectiveStatus = 'PENDING' | 'IN_PROGRESS' | 'ACHIEVED' | 'FAILED' | 'CANCELLED';

export interface Objective {
  id: string;
  crisisId: string;
  title: string;
  description: string;
  status: ObjectiveStatus;
  priority: number;
  targetValue: number;
  currentValue: number;
  deadline?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type DecisionType =
  | 'ALLOCATE_RESOURCE'
  | 'DEPLOY_TEAM'
  | 'ESCALATE'
  | 'CONTAIN'
  | 'EVACUATE'
  | 'COMMUNICATE'
  | 'NEGOTIATE'
  | 'INVESTIGATE'
  | 'CUSTOM';

export type DecisionOutcome = 'PENDING' | 'SUCCESS' | 'PARTIAL' | 'FAILURE';

export interface Decision {
  id: string;
  crisisId: string;
  incidentId?: string | null;
  userId: string;
  teamId?: string | null;
  type: DecisionType;
  title: string;
  description: string;
  outcome: DecisionOutcome;
  costImpact: number;
  timeImpact: number;
  resourceImpact: number;
  performanceImpact: number;
  decidedAt: string;
  resolvedAt?: string | null;
}

export type SimulationStatus = 'IDLE' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'FAILED';

export interface Simulation {
  id: string;
  crisisId: string;
  userId: string;
  status: SimulationStatus;
  tickCount: number;
  eventProbability: number;
  startedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Score {
  id: string;
  crisisId: string;
  efficiencyScore: number;
  costScore: number;
  speedScore: number;
  overallScore: number;
  totalCost: number;
  totalTime: number;
  decisionsCount: number;
  calculatedAt: string;
}

export type JournalEntryType = 'ACTION' | 'EVENT' | 'DECISION' | 'SYSTEM' | 'ALERT';

export interface JournalEntry {
  id: string;
  crisisId: string;
  userId?: string | null;
  type: JournalEntryType;
  message: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export type ReplayStatus = 'PENDING' | 'PLAYING' | 'PAUSED' | 'COMPLETED';

export interface Replay {
  id: string;
  simulationId: string;
  userId: string;
  status: ReplayStatus;
  currentTick: number;
  startedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
}
