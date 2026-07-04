import { getPaginationParams, PaginatedResponseDto } from './pagination';

describe('Pagination utilities', () => {
  describe('getPaginationParams', () => {
    it('should return default pagination for page 1', () => {
      expect(getPaginationParams()).toEqual({ take: 20, skip: 0 });
    });

    it('should calculate skip for page 2', () => {
      expect(getPaginationParams(2, 10)).toEqual({ take: 10, skip: 10 });
    });

    it('should cap limit at 100', () => {
      expect(getPaginationParams(1, 500)).toEqual({ take: 100, skip: 0 });
    });
  });

  describe('PaginatedResponseDto', () => {
    it('should compute totalPages correctly', () => {
      const response = new PaginatedResponseDto(['a', 'b'], 25, 2, 10);
      expect(response.meta.totalPages).toBe(3);
      expect(response.data).toHaveLength(2);
    });

    it('should handle empty results', () => {
      const response = new PaginatedResponseDto([], 0, 1, 20);
      expect(response.meta.totalPages).toBe(0);
    });
  });
});
