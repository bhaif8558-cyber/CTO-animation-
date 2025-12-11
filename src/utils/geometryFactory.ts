import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

export type ShapeType = 'sphere' | 'ring' | 'burst';

export const TRAIL_LENGTH = 5;
const BASE_PARTICLE_COUNT = 600;

const tmp = new Vector3();

const shapeFactories: Record<ShapeType, (index: number, total: number) => Vector3> = {
  sphere: () => {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const radius = 2.6 + Math.random() * 0.6;
    tmp.set(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi)
    );
    return tmp.clone();
  },
  ring: (index, total) => {
    const angle = (index / total) * Math.PI * 2;
    const radius = 3.4 + Math.sin(index) * 0.2;
    const y = (Math.random() - 0.5) * 0.8;
    return new Vector3(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    );
  },
  burst: () => {
    const radius = 1.8 + Math.random() * 1.5;
    const direction = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    direction.multiplyScalar(radius + Math.random());
    return direction;
  }
};

export const geometryFactory = (shape: ShapeType, count: number = BASE_PARTICLE_COUNT): BufferGeometry => {
  const totalParticles = Math.max(1, count);
  const geometry = new BufferGeometry();
  const totalVertices = totalParticles * TRAIL_LENGTH;

  const positions = new Float32Array(totalVertices * 3);
  const randoms = new Float32Array(totalVertices);
  const trailIndices = new Float32Array(totalVertices);
  const particleIds = new Float32Array(totalVertices);

  const generator = shapeFactories[shape] ?? shapeFactories.sphere;

  for (let i = 0; i < totalParticles; i += 1) {
    const basePosition = generator(i, totalParticles);

    for (let t = 0; t < TRAIL_LENGTH; t += 1) {
      const vertexIndex = i * TRAIL_LENGTH + t;
      const offset = vertexIndex * 3;
      positions[offset] = basePosition.x;
      positions[offset + 1] = basePosition.y;
      positions[offset + 2] = basePosition.z;
      randoms[vertexIndex] = Math.random();
      trailIndices[vertexIndex] = t;
      particleIds[vertexIndex] = i;
    }
  }

  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aRandom', new BufferAttribute(randoms, 1));
  geometry.setAttribute('aTrailIndex', new BufferAttribute(trailIndices, 1));
  geometry.setAttribute('aParticleId', new BufferAttribute(particleIds, 1));
  geometry.computeBoundingSphere();

  return geometry;
};

export { BASE_PARTICLE_COUNT };
