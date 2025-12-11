# Geometry Factory

A TypeScript utility for generating 3D geometry point clouds for various shapes using parametric equations and procedural algorithms.

## Supported Shapes

- **Sphere**: Uniform distribution on a sphere surface using spherical coordinates
- **Heart**: Parametric heart shape with smooth curves
- **Flower**: Radial petal-based shape with customizable petal count
- **Saturn**: Planet body with ring system
- **Buddha**: Elongated figure-like shape with width profile
- **Fireworks**: Burst pattern with particles radiating from origin

## API

### `createGeometry(shape: ShapeType, count: number, options?: GeometryConfig): Geometry`

Creates a geometry for the specified shape.

**Parameters:**
- `shape`: One of `'sphere'`, `'heart'`, `'flower'`, `'saturn'`, `'buddha'`, `'fireworks'`
- `count`: Number of points to generate
- `options`: Optional configuration object

**Returns:** Object with:
- `positions`: Float32Array of 3D coordinates (x, y, z)
- `colors`: Float32Array of RGB color values (0-1 range)
- `count`: The number of points generated

**Configuration Options:**
- `seed`: Random seed for reproducibility (default: Date.now())
- `scale`: Scale factor for the geometry (default: 1)
- `randomness`: Amount of random variation (default: 0.1)
- `petals`: For flower shape, number of petals (default: 5)

**Example:**

```typescript
import { createGeometry } from './geometryFactory';

const geometry = createGeometry('sphere', 1000, {
  seed: 42,
  scale: 2,
  randomness: 0.15,
});

const positions = geometry.positions; // Float32Array with 3000 elements
const colors = geometry.colors;       // Float32Array with 3000 elements
```

### `getSupportedShapes(): ShapeType[]`

Returns array of all supported shape types.

### `validateGeometry(geometry: Geometry, expectedCount: number): boolean`

Validates that a geometry object has the correct structure and point count.

### `clearGeometryCache(): void`

Clears the internal geometry cache. Useful for memory management or when you need fresh randomization.

## Implementation Details

### Point Generation Strategy

- **Sphere**: Spherical coordinates with random distribution
- **Heart**: Parametric equations adapted from mathematical formulas
- **Flower**: Polar coordinates with radial petal pattern
- **Saturn**: Combination of sphere (body) and circular rings
- **Buddha**: Cylindrical coordinates with varying width profile
- **Fireworks**: Spherical burst with random radial distances

### Color Generation

Each shape generates colors procedurally based on:
- Angular position (theta, phi)
- Height in the shape
- Parametric equation values

Colors are guaranteed to be in the [0, 1] range for RGB compatibility.

### Caching

Results are cached based on shape type, point count, and configuration. This improves performance when creating the same geometry multiple times.

### Random Number Generation

Uses a seeded random number generator (linear congruential generator) for reproducible results. The same seed will always produce identical geometry.

## Performance

- Point generation is O(n) where n is the point count
- Color generation is O(n)
- Memory usage: ~24 bytes per point (12 for positions, 12 for colors)

For 10,000 points: ~240 KB
For 100,000 points: ~2.4 MB

## Tests

Comprehensive test suite included covering:
- All shape types
- Various point counts
- Configuration options
- Caching behavior
- Data validity (finite values, color ranges)
- Reproducibility with seeds
