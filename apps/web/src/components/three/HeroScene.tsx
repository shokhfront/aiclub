import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, PerspectiveCamera, Sparkles } from '@react-three/drei';
import { HeroFox, HeroPanda, HeroCat, HeroRobot, HeroPenguin } from './Characters';
import { CodeMonitor, GlowingKeyboard, CurlyBraces, CssCircles, Planet, Badge3D, CodeWindow, Particles, HtmlTag } from './Props';

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.6, 11.8], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <Suspense fallback={null}>
        <PerspectiveCamera makeDefault position={[0, 0.6, 11.8]} fov={42} />

        {/* Soft cinematic lighting (toon-friendly: no harsh shadows, gentle fill) */}
        <ambientLight intensity={0.85} />
        <directionalLight position={[6, 8, 6]} intensity={0.9} color="#dbeafe" />
        <directionalLight position={[-6, 4, 5]} intensity={0.35} color="#c4b5fd" />
        <pointLight position={[-7, 3, 4]} intensity={30} color="#3B82F6" distance={20} />
        <pointLight position={[7, -2, 3]} intensity={22} color="#8B5CF6" distance={18} />
        <spotLight position={[0, 9, 2]} angle={0.5} penumbra={1} intensity={0.7} color="#06B6D4" />

        <Environment preset="city" />

        {/* Central futuristic monitor with code */}
        <group position={[0, 0.1, 0]}>
          <CodeMonitor position={[0, 0.9, 0]} scale={1.05} />
          <GlowingKeyboard position={[0, -1.15, 1.4]} scale={0.92} />
        </group>

        {/* 🦊 Fox — HTML (left) */}
        <HeroFox position={[-3.2, -0.6, 1.2]} rotation={[0, 0.55, 0]} scale={0.95} />
        {/* 🐼 Panda — CSS (left-center, behind monitor) */}
        <HeroPanda position={[-1.65, 0.35, -0.6]} rotation={[0, 0.35, 0]} scale={0.92} />
        {/* 🐱 Cat — JavaScript (right-center) */}
        <HeroCat position={[1.7, 0.3, -0.55]} rotation={[0, -0.4, 0]} scale={0.9} />
        {/* 🤖 Robot — AI (right, hovering) */}
        <HeroRobot position={[3.1, 0.5, 1]} rotation={[0, -0.5, 0]} scale={0.97} />
        {/* 🐧 Penguin — Typing (front-right) */}
        <HeroPenguin position={[2.45, -1.15, 2.2]} rotation={[0, -0.65, 0]} scale={0.82} />

        {/* Floating symbols */}
        <HtmlTag position={[-4.4, 2.1, -1.5]} />
        <CurlyBraces position={[4.5, 1.9, -1.2]} />
        <CssCircles position={[-2.6, 1.9, -2]} />
        <Planet position={[-5, -1.6, -2.5]} color="#8B5CF6" size={0.34} />
        <Planet position={[5.2, -1.2, -2.8]} color="#06B6D4" size={0.26} />
        <Badge3D position={[-4.9, 0.7, -0.5]} color="#FBBF24" icon="🏆" />
        <Badge3D position={[4.9, 2.6, -1.8]} color="#F472B6" icon="⚡" />
        <CodeWindow position={[-3.6, 2.3, -2.6]} rotation={[0, 0.4, 0.06]} scale={1.15} />
        <CodeWindow position={[3.8, -0.4, -2.4]} rotation={[0, -0.45, -0.05]} scale={1.2} />
        <CodeWindow position={[0.2, 2.9, -3]} rotation={[0, 0.05, 0.03]} scale={1.05} />

        <Particles count={80} color="#60A5FA" />
        <Sparkles count={60} scale={[14, 8, 8]} size={2.2} speed={0.35} color="#22D3EE" />

        <ContactShadows position={[0, -2.15, 0]} opacity={0.5} scale={16} blur={2.8} far={4.5} color="#020617" />
      </Suspense>
    </Canvas>
  );
}
