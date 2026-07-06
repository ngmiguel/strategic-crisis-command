# Strategic Crisis & Operations Command Platform (SCOP)

> Plateforme qui simule une salle de commandement stratégique pour la gestion de crises, incidents et prise de décision en temps réel.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10+-red.svg)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://www.typescriptlang.org/)

## Vision

SCOP est un simulateur enterprise de gestion de crise où l'utilisateur coordonne des équipes, alloue des ressources et prend des décisions stratégiques face à des événements complexes (cyberattaque, panne majeure, catastrophe, grève, rupture logistique).

Chaque décision impacte les **coûts**, **ressources**, **temps** et **performance** globale.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│         REST Controllers │ WebSocket Gateways │ Swagger      │
├─────────────────────────────────────────────────────────────┤
│                    Application Layer                         │
│              CQRS Commands │ Queries │ Event Handlers        │
├─────────────────────────────────────────────────────────────┤
│                      Domain Layer                            │
│    Entities │ Aggregates │ Value Objects │ Domain Events     │
├─────────────────────────────────────────────────────────────┤
│                  Infrastructure Layer                        │
│     Prisma │ Redis │ BullMQ │ JWT │ External Adapters        │
└─────────────────────────────────────────────────────────────┘
```

## Stack Technique

| Couche | Technologies |
|--------|-------------|
| **Backend** | NestJS, TypeScript, Prisma, PostgreSQL |
| **Frontend** | Next.js 14, React Three Fiber, Framer Motion, TanStack Query |
| **Temps réel** | WebSockets (Socket.IO) |
| **Cache & Queue** | Redis, BullMQ |
| **Patterns** | DDD, CQRS, Clean Architecture, Event-Driven |
| **Sécurité** | JWT, RBAC, Helmet, Rate Limiting |
| **Infra** | Docker, Docker Compose, GitHub Actions |

## Modules Métier

- **Identity** — Authentification, autorisation RBAC
- **Crisis** — Gestion des crises et leur cycle de vie
- **Incident** — Incidents géolocalisés sur carte interactive
- **Event** — Événements système et aléatoires
- **Resource** — Allocation et suivi des ressources
- **Team** — Gestion des équipes opérationnelles
- **Objective** — Objectifs stratégiques et KPIs
- **Decision** — Prise de décision et impacts
- **Simulation** — Moteur de simulation probabiliste
- **Scoring** — Évaluation efficacité, coûts, rapidité
- **Journal** — Historique complet des actions
- **Replay** — Rejouer une simulation passée

## Démarrage Rapide

```bash
# Cloner le repository
git clone https://github.com/ngmiguel/strategic-crisis-command.git
cd strategic-crisis-command

# Installer les dépendances
npm install

# Démarrer l'infrastructure (PostgreSQL + Redis)
docker compose up -d

# Configurer l'environnement
cp apps/api/.env.example apps/api/.env

# Migrations base de données
npm run db:migrate

# Démarrer l'API
npm run dev:api
```

L'API est disponible sur `http://localhost:3001`  
Documentation Swagger : `http://localhost:3001/api/docs`

### Frontend

```bash
cp apps/web/.env.example apps/web/.env.local
npm run dev:web
```

Interface web : `http://localhost:3000`

## Structure du Projet

```
strategic-crisis-command/
├── apps/
│   ├── api/                    # Backend NestJS
│   └── web/                    # Frontend Next.js (3D Command Center)
│       ├── prisma/             # Schéma et migrations
│       └── src/
│           ├── shared/         # Kernel domain partagé
│           └── modules/        # Modules métier (DDD)
├── docker/                     # Configuration Docker
├── .github/workflows/          # CI/CD
└── docs/                       # Documentation architecture
```

## Conventions Git

Ce projet suit [Conventional Commits](https://www.conventionalcommits.org/) :

```
type(scope): description

feat(simulation): add probabilistic event generator
fix(auth): resolve refresh token expiration
docs(architecture): add ADR for CQRS pattern
```

## Licence

MIT © Miguel
