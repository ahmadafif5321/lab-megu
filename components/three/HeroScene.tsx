"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function Core() {
  const shell = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    if (shell.current) { shell.current.rotation.y += dt * 0.15; shell.current.rotation.x += dt * 0.05; }
    if (inner.current) inner.current.rotation.y -= dt * 0.1;
    const t = state.clock.elapsedTime;
    if (inner.current) (inner.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + Math.sin(t * 1.2) * 0.25;
  });
  return (
    <group>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshBasicMaterial color="#22d9ee" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.9, 2]} />
        <meshStandardMaterial color="#0b0b12" emissive="#22d9ee" emissiveIntensity={1.2} roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  );
}

function Panels() {
  const panels = [
    { pos: [2.4, 0.9, -0.4], rot: 0.3, size: [1.1, 0.65] },
    { pos: [-2.2, -0.6, 0.3], rot: -0.25, size: [0.9, 0.55] },
    { pos: [1.8, -1.3, 0.6], rot: 0.15, size: [0.8, 0.5] },
  ] as const;
  return (
    <>
      {panels.map((p, i) => (
        <Float key={i} speed={1.2 + i * 0.3} rotationIntensity={0.15} floatIntensity={0.6}>
          <mesh position={p.pos} rotation={[0, p.rot, 0]}>
            <planeGeometry args={[p.size[0], p.size[1]]} />
            <meshStandardMaterial color="#101018" emissive="#7c5cfc" emissiveIntensity={0.15}
              side={THREE.DoubleSide} transparent opacity={0.9} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

function Stream() {
  const ref = useRef<THREE.Points>(null);
  const { positions, offsets } = useMemo(() => {
    const N = 120;
    return {
      positions: new Float32Array(N * 3),
      offsets: Float32Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2),
    };
  }, []);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * 0.25;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < offsets.length; i++) {
      const p = ((offsets[i] + t) % (Math.PI * 2)) / (Math.PI * 2); // 0→1 along path
      const angle = offsets[i];
      const r = 4.5 * (1 - p) + 1.7 * p;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = Math.sin(angle * 1.7) * 1.4 * (1 - p);
      pos[i * 3 + 2] = Math.sin(angle) * r * 0.4;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#22d9ee" transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

function Rig() {
  useFrame((state) => {
    const { pointer, camera } = state;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.4, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.25, 0.05);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene() {
  return (
    <div className="aspect-square w-full max-w-[480px]" aria-hidden>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <fog attach="fog" args={["#050508", 6, 12]} />
        <ambientLight intensity={0.3} />
        <pointLight position={[4, 3, 4]} intensity={12} color="#22d9ee" />
        <pointLight position={[-4, -2, 2]} intensity={8} color="#7c5cfc" />
        <Core />
        <Panels />
        <Stream />
        <Rig />
      </Canvas>
    </div>
  );
}
