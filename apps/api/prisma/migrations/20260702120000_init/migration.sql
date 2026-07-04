-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'COMMANDER', 'OPERATOR', 'OBSERVER');

-- CreateEnum
CREATE TYPE "CrisisStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'RESOLVED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CrisisSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "IncidentType" AS ENUM ('MAJOR_OUTAGE', 'CYBER_ATTACK', 'STRIKE', 'NATURAL_DISASTER', 'LOGISTICS_FAILURE', 'SECURITY_BREACH', 'INFRASTRUCTURE_FAILURE');

-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('REPORTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'CONTAINED', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('SYSTEM_ALERT', 'RANDOM_EVENT', 'DECISION_OUTCOME', 'RESOURCE_CHANGE', 'TEAM_DEPLOYMENT', 'OBJECTIVE_UPDATE', 'SIMULATION_TICK', 'ESCALATION');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('PERSONNEL', 'EQUIPMENT', 'VEHICLE', 'MEDICAL', 'FINANCIAL', 'TECHNOLOGY', 'SUPPLY');

-- CreateEnum
CREATE TYPE "ResourceStatus" AS ENUM ('AVAILABLE', 'ALLOCATED', 'DEPLETED', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "TeamStatus" AS ENUM ('STANDBY', 'DEPLOYED', 'ON_MISSION', 'RETURNING', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "ObjectiveStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'ACHIEVED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DecisionType" AS ENUM ('ALLOCATE_RESOURCE', 'DEPLOY_TEAM', 'ESCALATE', 'CONTAIN', 'EVACUATE', 'COMMUNICATE', 'NEGOTIATE', 'INVESTIGATE', 'CUSTOM');

-- CreateEnum
CREATE TYPE "DecisionOutcome" AS ENUM ('PENDING', 'SUCCESS', 'PARTIAL', 'FAILURE');

-- CreateEnum
CREATE TYPE "SimulationStatus" AS ENUM ('IDLE', 'RUNNING', 'PAUSED', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "JournalEntryType" AS ENUM ('ACTION', 'EVENT', 'DECISION', 'SYSTEM', 'ALERT');

-- CreateEnum
CREATE TYPE "ReplayStatus" AS ENUM ('PENDING', 'PLAYING', 'PAUSED', 'COMPLETED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'OPERATOR',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crises" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "CrisisStatus" NOT NULL DEFAULT 'DRAFT',
    "severity" "CrisisSeverity" NOT NULL DEFAULT 'MEDIUM',
    "commander_id" TEXT NOT NULL,
    "started_at" TIMESTAMP(3),
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "incidents" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "IncidentType" NOT NULL,
    "status" "IncidentStatus" NOT NULL DEFAULT 'REPORTED',
    "severity" "CrisisSeverity" NOT NULL DEFAULT 'MEDIUM',
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "impact_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incidents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crisis_events" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "incident_id" TEXT,
    "type" "EventType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "probability" DOUBLE PRECISION,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crisis_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resources" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ResourceType" NOT NULL,
    "status" "ResourceStatus" NOT NULL DEFAULT 'AVAILABLE',
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "max_quantity" INTEGER NOT NULL DEFAULT 100,
    "unit_cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resource_allocations" (
    "id" TEXT NOT NULL,
    "resource_id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "team_id" TEXT,
    "quantity" INTEGER NOT NULL,
    "allocated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resource_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teams" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "specialty" TEXT NOT NULL,
    "status" "TeamStatus" NOT NULL DEFAULT 'STANDBY',
    "capacity" INTEGER NOT NULL DEFAULT 5,
    "efficiency" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "objectives" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "ObjectiveStatus" NOT NULL DEFAULT 'PENDING',
    "priority" INTEGER NOT NULL DEFAULT 1,
    "target_value" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "current_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "deadline" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "objectives_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "decisions" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "incident_id" TEXT,
    "user_id" TEXT NOT NULL,
    "team_id" TEXT,
    "type" "DecisionType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "outcome" "DecisionOutcome" NOT NULL DEFAULT 'PENDING',
    "cost_impact" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "time_impact" INTEGER NOT NULL DEFAULT 0,
    "resource_impact" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "performance_impact" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "decided_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "decisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulations" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "status" "SimulationStatus" NOT NULL DEFAULT 'IDLE',
    "tick_count" INTEGER NOT NULL DEFAULT 0,
    "event_probability" DOUBLE PRECISION NOT NULL DEFAULT 0.15,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "simulations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulation_snapshots" (
    "id" TEXT NOT NULL,
    "simulation_id" TEXT NOT NULL,
    "tick_number" INTEGER NOT NULL,
    "state" JSONB NOT NULL,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "simulation_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scores" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "efficiency_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cost_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "speed_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "overall_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_time" INTEGER NOT NULL DEFAULT 0,
    "decisions_count" INTEGER NOT NULL DEFAULT 0,
    "calculated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_entries" (
    "id" TEXT NOT NULL,
    "crisis_id" TEXT NOT NULL,
    "user_id" TEXT,
    "type" "JournalEntryType" NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journal_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replays" (
    "id" TEXT NOT NULL,
    "simulation_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "status" "ReplayStatus" NOT NULL DEFAULT 'PENDING',
    "current_tick" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "replays_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_key" ON "refresh_tokens"("token");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE INDEX "crises_commander_id_idx" ON "crises"("commander_id");

-- CreateIndex
CREATE INDEX "crises_status_idx" ON "crises"("status");

-- CreateIndex
CREATE INDEX "incidents_crisis_id_idx" ON "incidents"("crisis_id");

-- CreateIndex
CREATE INDEX "incidents_status_idx" ON "incidents"("status");

-- CreateIndex
CREATE INDEX "incidents_type_idx" ON "incidents"("type");

-- CreateIndex
CREATE INDEX "crisis_events_crisis_id_idx" ON "crisis_events"("crisis_id");

-- CreateIndex
CREATE INDEX "crisis_events_incident_id_idx" ON "crisis_events"("incident_id");

-- CreateIndex
CREATE INDEX "crisis_events_type_idx" ON "crisis_events"("type");

-- CreateIndex
CREATE INDEX "crisis_events_occurred_at_idx" ON "crisis_events"("occurred_at");

-- CreateIndex
CREATE INDEX "resources_type_idx" ON "resources"("type");

-- CreateIndex
CREATE INDEX "resources_status_idx" ON "resources"("status");

-- CreateIndex
CREATE INDEX "resource_allocations_resource_id_idx" ON "resource_allocations"("resource_id");

-- CreateIndex
CREATE INDEX "resource_allocations_crisis_id_idx" ON "resource_allocations"("crisis_id");

-- CreateIndex
CREATE INDEX "teams_status_idx" ON "teams"("status");

-- CreateIndex
CREATE INDEX "objectives_crisis_id_idx" ON "objectives"("crisis_id");

-- CreateIndex
CREATE INDEX "objectives_status_idx" ON "objectives"("status");

-- CreateIndex
CREATE INDEX "decisions_crisis_id_idx" ON "decisions"("crisis_id");

-- CreateIndex
CREATE INDEX "decisions_user_id_idx" ON "decisions"("user_id");

-- CreateIndex
CREATE INDEX "decisions_outcome_idx" ON "decisions"("outcome");

-- CreateIndex
CREATE INDEX "simulations_crisis_id_idx" ON "simulations"("crisis_id");

-- CreateIndex
CREATE INDEX "simulations_status_idx" ON "simulations"("status");

-- CreateIndex
CREATE INDEX "simulation_snapshots_simulation_id_idx" ON "simulation_snapshots"("simulation_id");

-- CreateIndex
CREATE INDEX "simulation_snapshots_tick_number_idx" ON "simulation_snapshots"("tick_number");

-- CreateIndex
CREATE INDEX "scores_crisis_id_idx" ON "scores"("crisis_id");

-- CreateIndex
CREATE INDEX "journal_entries_crisis_id_idx" ON "journal_entries"("crisis_id");

-- CreateIndex
CREATE INDEX "journal_entries_type_idx" ON "journal_entries"("type");

-- CreateIndex
CREATE INDEX "journal_entries_created_at_idx" ON "journal_entries"("created_at");

-- CreateIndex
CREATE INDEX "replays_simulation_id_idx" ON "replays"("simulation_id");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crises" ADD CONSTRAINT "crises_commander_id_fkey" FOREIGN KEY ("commander_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_crisis_id_fkey" FOREIGN KEY ("crisis_id") REFERENCES "crises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crisis_events" ADD CONSTRAINT "crisis_events_crisis_id_fkey" FOREIGN KEY ("crisis_id") REFERENCES "crises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crisis_events" ADD CONSTRAINT "crisis_events_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "incidents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource_allocations" ADD CONSTRAINT "resource_allocations_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "resources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource_allocations" ADD CONSTRAINT "resource_allocations_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "objectives" ADD CONSTRAINT "objectives_crisis_id_fkey" FOREIGN KEY ("crisis_id") REFERENCES "crises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_incident_id_fkey" FOREIGN KEY ("incident_id") REFERENCES "incidents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulations" ADD CONSTRAINT "simulations_crisis_id_fkey" FOREIGN KEY ("crisis_id") REFERENCES "crises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulations" ADD CONSTRAINT "simulations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulation_snapshots" ADD CONSTRAINT "simulation_snapshots_simulation_id_fkey" FOREIGN KEY ("simulation_id") REFERENCES "simulations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scores" ADD CONSTRAINT "scores_crisis_id_fkey" FOREIGN KEY ("crisis_id") REFERENCES "crises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_crisis_id_fkey" FOREIGN KEY ("crisis_id") REFERENCES "crises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replays" ADD CONSTRAINT "replays_simulation_id_fkey" FOREIGN KEY ("simulation_id") REFERENCES "simulations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replays" ADD CONSTRAINT "replays_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

