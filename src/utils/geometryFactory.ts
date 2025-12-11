/**
 * Geometry Factory - Generates Float32Array position buffers for various 3D shapes
 * Supports: Sphere, Heart, Flower, Saturn, Buddha, Fireworks
 */

export type ShapeType = 'sphere' | 'heart' | 'flower' | 'saturn' | 'buddha' | 'fireworks';

export interface GeometryConfig {
  seed?: number;
  scale?: number;
  randomness?: number;
  [key: string]: any;
}

export interface Geometry {
  positions: Float32Array;
  colors: Float32Array;
  count: number;
}

// ============================================================================
// Noise and Random Utilities
// ============================================================================

class SeededRandom {
  private seed: number;

  constructor(seed: number = Date.now()) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

// ============================================================================
// Shape Generators
// ============================================================================

/**
 * Generate sphere using spherical coordinates with random distribution
 */
function generateSphere(count: number, config: GeometryConfig): Geometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = new SeededRandom(config.seed);
  const scale = config.scale ?? 1;
  const randomness = config.randomness ?? 0.1;

  for (let i = 0; i < count; i++) {
    const theta = rng.range(0, Math.PI * 2);
    const phi = Math.acos(rng.range(-1, 1));
    const r = scale * (1 + rng.range(-randomness, randomness));

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    colors[i * 3] = (Math.sin(theta) + 1) * 0.5;
    colors[i * 3 + 1] = (Math.sin(phi) + 1) * 0.5;
    colors[i * 3 + 2] = (Math.cos(theta + phi) + 1) * 0.5;
  }

  return { positions, colors, count };
}

/**
 * Generate heart shape using parametric equations
 */
function generateHeart(count: number, config: GeometryConfig): Geometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = new SeededRandom(config.seed);
  const scale = config.scale ?? 0.5;
  const randomness = config.randomness ?? 0.05;

  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const s = rng.next();

    // Heart parametric equations
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const z = (rng.next() - 0.5) * 20;

    // Normalize and scale
    const norm = Math.sqrt(x * x + y * y + z * z);
    const factor = (scale / norm) * (1 + rng.range(-randomness, randomness));

    positions[i * 3] = (x * factor) / 20;
    positions[i * 3 + 1] = (y * factor) / 20;
    positions[i * 3 + 2] = (z * factor) / 20;

    colors[i * 3] = 1 - s * 0.3;
    colors[i * 3 + 1] = 0.2 + s * 0.3;
    colors[i * 3 + 2] = 0.3 + s * 0.2;
  }

  return { positions, colors, count };
}

/**
 * Generate flower shape using radial petals
 */
function generateFlower(count: number, config: GeometryConfig): Geometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = new SeededRandom(config.seed);
  const scale = config.scale ?? 1;
  const randomness = config.randomness ?? 0.1;
  const petals = config.petals ?? 5;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 * petals;
    const radius = scale * (0.3 + Math.sin(angle * petals) * 0.7);
    const height = Math.sin((i / count) * Math.PI) * scale * 2;

    const theta = angle + rng.range(-randomness, randomness);
    const r = radius * (1 + rng.range(-randomness * 0.5, randomness * 0.5));

    positions[i * 3] = r * Math.cos(theta);
    positions[i * 3 + 1] = height + rng.range(-randomness * 0.5, randomness * 0.5);
    positions[i * 3 + 2] = r * Math.sin(theta);

    const colorPhase = (i / count) * Math.PI * 2;
    colors[i * 3] = Math.min(1, Math.max(0, 0.5 + Math.sin(colorPhase) * 0.5));
    colors[i * 3 + 1] = Math.min(1, Math.max(0, 0.3 + Math.sin(colorPhase + Math.PI * 0.66) * 0.4));
    colors[i * 3 + 2] = Math.min(1, Math.max(0, 0.6 + Math.sin(colorPhase + Math.PI * 1.33) * 0.4));
  }

  return { positions, colors, count };
}

/**
 * Generate Saturn shape with rings
 */
function generateSaturn(count: number, config: GeometryConfig): Geometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = new SeededRandom(config.seed);
  const scale = config.scale ?? 1;
  const randomness = config.randomness ?? 0.1;

  const planetCount = Math.floor(count * 0.6);
  const ringCount = count - planetCount;

  // Generate planet body (sphere)
  for (let i = 0; i < planetCount; i++) {
    const theta = rng.range(0, Math.PI * 2);
    const phi = Math.acos(rng.range(-1, 1));
    const r = scale * 0.5 * (1 + rng.range(-randomness, randomness));

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    colors[i * 3] = Math.min(1, 0.7 + rng.next() * 0.3);
    colors[i * 3 + 1] = Math.min(1, 0.5 + rng.next() * 0.3);
    colors[i * 3 + 2] = Math.min(1, 0.3 + rng.next() * 0.2);
  }

  // Generate rings
  for (let i = 0; i < ringCount; i++) {
    const theta = rng.range(0, Math.PI * 2);
    const radiusRange = 0.4 + rng.next() * 0.6;
    const r = scale * (1 + radiusRange);

    positions[(planetCount + i) * 3] = r * Math.cos(theta);
    positions[(planetCount + i) * 3 + 1] = (rng.next() - 0.5) * scale * 0.2;
    positions[(planetCount + i) * 3 + 2] = r * Math.sin(theta);

    colors[(planetCount + i) * 3] = Math.min(1, 0.8 + rng.next() * 0.2);
    colors[(planetCount + i) * 3 + 1] = Math.min(1, 0.7 + rng.next() * 0.2);
    colors[(planetCount + i) * 3 + 2] = Math.min(1, 0.5 + rng.next() * 0.2);
  }

  return { positions, colors, count };
}

/**
 * Generate Buddha-like shape using elongated form
 */
function generateBuddha(count: number, config: GeometryConfig): Geometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = new SeededRandom(config.seed);
  const scale = config.scale ?? 1;
  const randomness = config.randomness ?? 0.08;

  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const height = (i / count) * scale * 3 - scale * 1.5;

    // Create a profile curve that widens in the middle
    const widthProfile = Math.sin((i / count) * Math.PI) * 0.8 + 0.3;
    const radius = scale * widthProfile * (1 + rng.range(-randomness, randomness));

    positions[i * 3] = radius * Math.cos(t);
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = radius * Math.sin(t);

    const hueValue = (i / count) * 0.3 + 0.7;
    colors[i * 3] = hueValue;
    colors[i * 3 + 1] = hueValue * 0.9;
    colors[i * 3 + 2] = hueValue * 0.7;
  }

  return { positions, colors, count };
}

/**
 * Generate fireworks shape with bursting particles
 */
function generateFireworks(count: number, config: GeometryConfig): Geometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = new SeededRandom(config.seed);
  const scale = config.scale ?? 2;

  for (let i = 0; i < count; i++) {
    // Burst outward from origin
    const theta = rng.range(0, Math.PI * 2);
    const phi = Math.acos(rng.range(-1, 1));
    const distance = rng.next() * scale;

    positions[i * 3] = distance * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = distance * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = distance * Math.cos(phi);

    // Vibrant colors for fireworks
    const hue = rng.range(0, 1);
    colors[i * 3] = Math.max(0, Math.sin(hue * Math.PI * 2) * 0.5 + 0.5);
    colors[i * 3 + 1] = Math.max(0, Math.sin((hue + 0.33) * Math.PI * 2) * 0.5 + 0.5);
    colors[i * 3 + 2] = Math.max(0, Math.sin((hue + 0.66) * Math.PI * 2) * 0.5 + 0.5);
  }

  return { positions, colors, count };
}

// ============================================================================
// Shape Generator Map
// ============================================================================

const shapeGenerators: Record<ShapeType, (count: number, config: GeometryConfig) => Geometry> = {
  sphere: generateSphere,
  heart: generateHeart,
  flower: generateFlower,
  saturn: generateSaturn,
  buddha: generateBuddha,
  fireworks: generateFireworks,
};

// ============================================================================
// Geometry Cache
// ============================================================================

const geometryCache = new Map<string, Geometry>();

function getCacheKey(shape: ShapeType, count: number, config: GeometryConfig): string {
  return `${shape}-${count}-${JSON.stringify(config)}`;
}

// ============================================================================
// Main API
// ============================================================================

/**
 * Create geometry for a specified shape
 * @param shape - The shape type to generate
 * @param count - Number of points to generate
 * @param options - Configuration options for the geometry
 * @returns Geometry object with positions and colors
 */
export function createGeometry(
  shape: ShapeType,
  count: number,
  options: GeometryConfig = {}
): Geometry {
  const cacheKey = getCacheKey(shape, count, options);

  // Check cache
  if (geometryCache.has(cacheKey)) {
    return geometryCache.get(cacheKey)!;
  }

  // Generate geometry
  const generator = shapeGenerators[shape];
  if (!generator) {
    throw new Error(`Unknown shape type: ${shape}`);
  }

  const geometry = generator(count, options);

  // Cache result
  geometryCache.set(cacheKey, geometry);

  return geometry;
}

/**
 * Clear the geometry cache
 */
export function clearGeometryCache(): void {
  geometryCache.clear();
}

/**
 * Get supported shape types
 */
export function getSupportedShapes(): ShapeType[] {
  return Object.keys(shapeGenerators) as ShapeType[];
}

/**
 * Validate that a geometry has the correct point count
 */
export function validateGeometry(geometry: Geometry, expectedCount: number): boolean {
  if (geometry.count !== expectedCount) {
    return false;
  }

  const expectedPositionLength = expectedCount * 3;
  const expectedColorLength = expectedCount * 3;

  if (geometry.positions.length !== expectedPositionLength) {
    return false;
  }

  if (geometry.colors.length !== expectedColorLength) {
    return false;
  }

  return true;
}
