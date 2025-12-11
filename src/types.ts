export enum ShapeType {
  Sphere = 'sphere',
  Cube = 'cube',
  Torus = 'torus',
  Icosahedron = 'icosahedron',
  Plane = 'plane'
}

export const ShapeOptions = [
  { label: 'Sphere', value: ShapeType.Sphere },
  { label: 'Cube', value: ShapeType.Cube },
  { label: 'Torus', value: ShapeType.Torus },
  { label: 'Icosahedron', value: ShapeType.Icosahedron },
  { label: 'Plane', value: ShapeType.Plane },
];

export interface ParticleSettings {
  count: number;
  size: number;
  speed: number;
  color: string;
  spread: number;
  noiseScale: number;
  lifeTime?: number;
}

export interface GeometryConfig {
  type: ShapeType;
  radius?: number;
  width?: number;
  height?: number;
  depth?: number;
  tube?: number;
  radialSegments?: number;
  tubularSegments?: number;
  detail?: number;
}

export enum ClapState {
  None = 'none',
  Potential = 'potential',
  Clapping = 'clapping',
  Released = 'released'
}

export interface HandMetrics {
  tension: number; // 0.0 to 1.0 representing hand tension/openness
  isClapping: boolean;
  clapState: ClapState;
  pinchDistance?: number;
  palmPosition?: { x: number; y: number; z: number };
}

// Generic interface to match Three.js IUniform structure
export interface IUniform<TValue = any> {
  value: TValue;
}

export interface ShaderUniforms {
  uTime: IUniform<number>;
  uResolution: IUniform<{ x: number; y: number }>;
  uColor: IUniform<{ r: number; g: number; b: number }>;
  uTension: IUniform<number>;
  uMouse: IUniform<{ x: number; y: number }>;
  [key: string]: IUniform;
}

export interface UIControlState {
  particles: ParticleSettings;
  geometry: GeometryConfig;
  visuals: {
    bloomStrength: number;
    bloomRadius: number;
    baseColor: string;
  };
  debug: {
    showHandLandmarks: boolean;
    showGrid: boolean;
    fpsCounter: boolean;
  };
}

// Mediapipe HandLandmarker Types
export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface Category {
  score: number;
  index: number;
  categoryName: string;
  displayName?: string;
}

export interface HandLandmarkerResult {
  landmarks: NormalizedLandmark[][];
  worldLandmarks: Landmark[][];
  handedness: Category[][];
}
