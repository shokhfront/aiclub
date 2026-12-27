import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, PerspectiveCamera, Sparkles } from '@react-three/drei';
import { HeroPenguin } from './Characters';
import { GlowingKeyboard, Particles } from './Props';

export default function PenguinTypingScene() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.4, 7.2], fov: 42 }} gl={{ antialias: true, alpha: true }} style={{ background: 'transparent' }}>
      <Suspense fallback={null}>
        <PerspectiveCamera makeDefault position={[0, 0.4, 7.2]} fov={42} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 5]} intensity={0.85} />
        <directionalLight position={[-4, 3, 4]} intensity={0.3} color="#c4b5fd" />
        <pointLight position={[-4, 2, 3]} intensity={22} color="#3B82F6" distance={16} />
        <pointLight position={[4, -1, 2]} intensity={16} color="#22D3EE" distance={14} />

        <HeroPenguin position={[-1.9, -0.7, 0.6]} rotation={[0, 0.5, 0]} scale={1.15} />
        <GlowingKeyboard position={[1.3, -0.8, 0.4]} scale={1.05} />

        <Particles count={45} color="#22D3EE" />
        <Sparkles count={35} scale={[9, 5, 5]} size={2} speed={0.3} color="#60A5FA" />
        <ContactShadows position={[0, -1.7, 0]} opacity={0.45} scale={10} blur={2.6} far={3.5} color="#020617" />
      </Suspense>
    </Canvas>
  );
}
