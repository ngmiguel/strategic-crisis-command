#!/usr/bin/env node
/**
 * SCOP API — Test inventory
 * Lists every module test suite executed in CI/CD.
 */

const MODULES = [
  {
    module: 'shared',
    script: 'test:shared',
    suites: ['domain-kernel.spec.ts', 'pagination.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'identity',
    script: 'test:identity',
    suites: ['password.service.spec.ts', 'register.handler.spec.ts', 'login.handler.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'crisis',
    script: 'test:crisis',
    suites: ['crisis.command-handlers.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'incident',
    script: 'test:incident',
    suites: ['incident.command-handlers.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'event',
    script: 'test:event',
    suites: ['event.command-handlers.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'resource',
    script: 'test:resource',
    suites: ['resource-command.handlers.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'team',
    script: 'test:team',
    suites: ['team-command.handlers.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'objective',
    script: 'test:objective',
    suites: ['objective-command.handlers.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'decision',
    script: 'test:decision',
    suites: ['decision-impact.policy.spec.ts', 'decision-impact-calculator.service.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'simulation',
    script: 'test:simulation',
    suites: ['simulation-engine.service.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'scoring',
    script: 'test:scoring',
    suites: ['score-calculator.service.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'journal',
    script: 'test:journal',
    suites: ['journal.service.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'replay',
    script: 'test:replay',
    suites: ['replay-player.service.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'websocket',
    script: 'test:websocket',
    suites: ['websocket.spec.ts'],
    types: ['unit'],
  },
  {
    module: 'health',
    script: 'test:health',
    suites: ['health.controller.spec.ts'],
    types: ['unit'],
  },
];

console.log('SCOP API — Test Inventory\n');
console.log('| Module | Script | Test files | Types |');
console.log('|--------|--------|------------|-------|');

for (const entry of MODULES) {
  console.log(
    `| ${entry.module} | ${entry.script} | ${entry.suites.join(', ')} | ${entry.types.join(', ')} |`,
  );
}

console.log(`\nTotal modules: ${MODULES.length}`);
console.log(`Total suites: ${MODULES.reduce((sum, m) => sum + m.suites.length, 0)}`);
