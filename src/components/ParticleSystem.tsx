import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  ShaderMaterial,
  Vector3
} from 'three';
import { BASE_PARTICLE_COUNT, ShapeType, TRAIL_LENGTH, geometryFactory } from '../utils/geometryFactory';
import { particleVertexShader } from '../shaders/particle.vert';
import { particleFragmentShader } from '../shaders/particle.frag';

const CAMERA_POSITION = new Vector3(0, 0, 12);

interface ParticleSystemProps {
  shape: ShapeType;
  color: string;
  tension: number;
  clapVersion: number;
  noiseStrength: number;
  trailPersistence: number;
}

interface ParticlesFieldProps extends ParticleSystemProps {}

const createMaterial = (color: string, trailPersistence: number, noiseStrength: number) => {
  return new ShaderMaterial({
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uTension: { value: 0.4 },
      uNoiseStrength: { value: noiseStrength },
      uExplosion: { value: 0 },
      uTrailLength: { value: TRAIL_LENGTH },
      uSize: { value: 140 },
      uTrailPersistence: { value: trailPersistence },
      uColor: { value: new Color(color) }
    }
  });
};

const ParticlesField = ({
  shape,
  color,
  tension,
  clapVersion,
  noiseStrength,
  trailPersistence
}: ParticlesFieldProps) => {
  const geometry: BufferGeometry = useMemo(() => geometryFactory(shape, BASE_PARTICLE_COUNT), [shape]);
  const material = useMemo(
    () => createMaterial(color, trailPersistence, noiseStrength),
    []
  );
  const clapStrength = useRef(0);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    (material.uniforms.uColor.value as Color).set(color);
  }, [color, material]);

  useEffect(() => {
    material.uniforms.uTrailPersistence.value = trailPersistence;
  }, [trailPersistence, material]);

  useEffect(() => {
    material.uniforms.uNoiseStrength.value = noiseStrength;
  }, [noiseStrength, material]);

  useEffect(() => {
    clapStrength.current = 1;
  }, [clapVersion]);

  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uTension.value = tension;

    clapStrength.current = Math.max(0, clapStrength.current - delta * 1.5);
    material.uniforms.uExplosion.value = clapStrength.current * (0.5 + tension * 0.5);
  });

  return <points args={[geometry, material]} frustumCulled={false} />;
};

export const ParticleSystem = (props: ParticleSystemProps) => (
  <Canvas camera={{ position: CAMERA_POSITION.toArray(), fov: 55, near: 0.1, far: 100 }} dpr={[1, 2]}>
    <Suspense fallback={null}>
      <ambientLight intensity={0.4} />
      <ParticlesField {...props} />
    </Suspense>
  </Canvas>
);

export default ParticleSystem;
