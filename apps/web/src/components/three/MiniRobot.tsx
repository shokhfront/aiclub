import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import { TinyRobot } from './Characters';

/** Standart kamera balandligidan TinyRobot to'liq ko'rinishi uchun masshtab. */
const MINI_SCALE = 0.9;

export default function MiniRobot({ height = 220 }: { height?: number }) {
  return (
    <div style={{ height, width: '100%' }}>
      <Canvas dpr={[1, 1.6]} camera={{ position: [0, 0.3, 4.4], fov: 40 }} gl={{ alpha: true }} style={{ background: 'transparent' }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 5, 4]} intensity={0.8} />
          <directionalLight position={[-3, 2, 4]} intensity={0.3} color="#c4b5fd" />
          <pointLight position={[-3, 2, 2]} intensity={12} color="#8B5CF6" />
          <Float speed={2.2} rotationIntensity={0.3} floatIntensity={0.8}>
            <group scale={MINI_SCALE}>
              <TinyRobot />
            </group>
          </Float>
          <ContactShadows position={[0, -1.15, 0]} opacity={0.4} scale={6} blur={2.4} far={2.5} color="#020617" />
        </Suspense>
      </Canvas>
    </div>
  );
}
