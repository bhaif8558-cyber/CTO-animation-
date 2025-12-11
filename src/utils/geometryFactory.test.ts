import { describe, it, expect, beforeEach } from 'vitest';
import {
  createGeometry,
  clearGeometryCache,
  getSupportedShapes,
  validateGeometry,
  type ShapeType,
  type Geometry,
} from './geometryFactory';

describe('geometryFactory', () => {
  beforeEach(() => {
    clearGeometryCache();
  });

  describe('getSupportedShapes', () => {
    it('should return all supported shape types', () => {
      const shapes = getSupportedShapes();
      expect(shapes).toContain('sphere');
      expect(shapes).toContain('heart');
      expect(shapes).toContain('flower');
      expect(shapes).toContain('saturn');
      expect(shapes).toContain('buddha');
      expect(shapes).toContain('fireworks');
      expect(shapes.length).toBe(6);
    });
  });

  describe('createGeometry', () => {
    it('should create sphere geometry with correct point count', () => {
      const count = 1000;
      const geometry = createGeometry('sphere', count);

      expect(geometry.count).toBe(count);
      expect(geometry.positions).toBeInstanceOf(Float32Array);
      expect(geometry.colors).toBeInstanceOf(Float32Array);
      expect(geometry.positions.length).toBe(count * 3);
      expect(geometry.colors.length).toBe(count * 3);
    });

    it('should create heart geometry with correct point count', () => {
      const count = 500;
      const geometry = createGeometry('heart', count);

      expect(validateGeometry(geometry, count)).toBe(true);
    });

    it('should create flower geometry with correct point count', () => {
      const count = 800;
      const geometry = createGeometry('flower', count);

      expect(validateGeometry(geometry, count)).toBe(true);
    });

    it('should create saturn geometry with correct point count', () => {
      const count = 1200;
      const geometry = createGeometry('saturn', count);

      expect(validateGeometry(geometry, count)).toBe(true);
    });

    it('should create buddha geometry with correct point count', () => {
      const count = 700;
      const geometry = createGeometry('buddha', count);

      expect(validateGeometry(geometry, count)).toBe(true);
    });

    it('should create fireworks geometry with correct point count', () => {
      const count = 2000;
      const geometry = createGeometry('fireworks', count);

      expect(validateGeometry(geometry, count)).toBe(true);
    });

    it('should throw error for unknown shape type', () => {
      expect(() => {
        createGeometry('unknown' as ShapeType, 100);
      }).toThrow('Unknown shape type: unknown');
    });

    it('should accept configuration options', () => {
      const geometry = createGeometry('sphere', 100, {
        seed: 42,
        scale: 2,
        randomness: 0.2,
      });

      expect(geometry.count).toBe(100);
    });

    it('should use default options when none provided', () => {
      const geometry = createGeometry('sphere', 100);
      expect(geometry.count).toBe(100);
    });
  });

  describe('caching', () => {
    it('should cache geometry results', () => {
      const count = 100;
      const config = { seed: 42 };

      const geometry1 = createGeometry('sphere', count, config);
      const geometry2 = createGeometry('sphere', count, config);

      expect(geometry1).toBe(geometry2);
    });

    it('should return different geometries with different seeds', () => {
      const count = 100;

      const geometry1 = createGeometry('sphere', count, { seed: 42 });
      const geometry2 = createGeometry('sphere', count, { seed: 43 });

      expect(geometry1.positions).not.toBe(geometry2.positions);
    });

    it('should clear cache when clearGeometryCache is called', () => {
      const count = 100;
      const config = { seed: 42 };

      const geometry1 = createGeometry('sphere', count, config);
      clearGeometryCache();
      const geometry2 = createGeometry('sphere', count, config);

      expect(geometry1.positions).not.toBe(geometry2.positions);
    });
  });

  describe('validateGeometry', () => {
    it('should validate correct geometry', () => {
      const geometry = createGeometry('sphere', 100);
      expect(validateGeometry(geometry, 100)).toBe(true);
    });

    it('should reject geometry with wrong count', () => {
      const geometry = createGeometry('sphere', 100);
      expect(validateGeometry(geometry, 50)).toBe(false);
    });

    it('should reject geometry with wrong position array length', () => {
      const geometry = createGeometry('sphere', 100);
      const invalidGeometry: Geometry = {
        ...geometry,
        positions: new Float32Array(200),
      };
      expect(validateGeometry(invalidGeometry, 100)).toBe(false);
    });

    it('should reject geometry with wrong color array length', () => {
      const geometry = createGeometry('sphere', 100);
      const invalidGeometry: Geometry = {
        ...geometry,
        colors: new Float32Array(200),
      };
      expect(validateGeometry(invalidGeometry, 100)).toBe(false);
    });
  });

  describe('geometry data validity', () => {
    it('should generate finite position values for sphere', () => {
      const geometry = createGeometry('sphere', 100);
      for (let i = 0; i < geometry.positions.length; i++) {
        expect(Number.isFinite(geometry.positions[i])).toBe(true);
      }
    });

    it('should generate colors in valid range [0, 1]', () => {
      const shapes: ShapeType[] = ['sphere', 'heart', 'flower', 'saturn', 'buddha', 'fireworks'];

      for (const shape of shapes) {
        const geometry = createGeometry(shape, 100);
        for (let i = 0; i < geometry.colors.length; i++) {
          const value = geometry.colors[i];
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(1);
        }
      }
    });

    it('should generate position values with reasonable bounds', () => {
      const geometry = createGeometry('sphere', 100, { scale: 1 });

      for (let i = 0; i < geometry.positions.length; i++) {
        const value = Math.abs(geometry.positions[i]);
        expect(value).toBeLessThan(100);
      }
    });

    it('should generate consistent results with same seed', () => {
      const count = 100;
      const seed = 12345;

      const geometry1 = createGeometry('sphere', count, { seed });
      clearGeometryCache();
      const geometry2 = createGeometry('sphere', count, { seed });

      for (let i = 0; i < geometry1.positions.length; i++) {
        expect(geometry1.positions[i]).toBe(geometry2.positions[i]);
      }
    });
  });

  describe('all shapes', () => {
    const shapes: ShapeType[] = ['sphere', 'heart', 'flower', 'saturn', 'buddha', 'fireworks'];

    shapes.forEach((shape) => {
      describe(`${shape} shape`, () => {
        it('should generate geometry with any point count', () => {
          const counts = [10, 100, 500, 1000];

          counts.forEach((count) => {
            const geometry = createGeometry(shape, count);
            expect(validateGeometry(geometry, count)).toBe(true);
          });
        });

        it('should respect scale option', () => {
          const geometry1 = createGeometry(shape, 100, { seed: 42, scale: 1 });
          const geometry2 = createGeometry(shape, 100, { seed: 42, scale: 2 });

          clearGeometryCache();

          let scale1Magnitude = 0;
          let scale2Magnitude = 0;

          for (let i = 0; i < geometry1.positions.length; i += 3) {
            const x1 = geometry1.positions[i];
            const y1 = geometry1.positions[i + 1];
            const z1 = geometry1.positions[i + 2];
            scale1Magnitude += Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1);

            const x2 = geometry2.positions[i];
            const y2 = geometry2.positions[i + 1];
            const z2 = geometry2.positions[i + 2];
            scale2Magnitude += Math.sqrt(x2 * x2 + y2 * y2 + z2 * z2);
          }

          expect(scale2Magnitude).toBeGreaterThan(scale1Magnitude);
        });
      });
    });
  });
});
