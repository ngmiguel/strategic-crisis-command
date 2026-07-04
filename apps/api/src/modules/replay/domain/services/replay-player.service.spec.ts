import { ReplayPlayerService } from './replay-player.service';
import { mockSnapshot } from '@test/helpers/mock-factories';

describe('ReplayPlayerService', () => {
  const service = new ReplayPlayerService();

  it('should return initial tick from first snapshot', () => {
    expect(service.getInitialTick(mockSnapshot(3))).toBe(3);
  });

  it('should default step to 1 when invalid', () => {
    expect(service.getStep()).toBe(1);
    expect(service.getStep(NaN)).toBe(1);
    expect(service.getStep(0)).toBe(1);
  });

  it('should floor positive step values', () => {
    expect(service.getStep(2.7)).toBe(2);
    expect(service.getStep(5)).toBe(5);
  });
});
