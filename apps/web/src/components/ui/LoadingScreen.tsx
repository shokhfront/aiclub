import { Canvas } from '@react-three/fiber';
import { Float, ContactShadows } from '@react-three/drei';

function Block({ position, color, delay }: { position: [number, number, number]; color: string; delay: number }) {
  return (
    <Float speed={2} rotationIntensity={0.6} floatIntensity={1.2} floatingRange={[-0.05, 0.05]}>
      <mesh position={position}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
    </Float>
  );
}

function RobotHead() {
  return (
    <group>
      {/* Head */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.1, 0.9, 0.9]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.25} />
      </mesh>
      {/* Face panel */}
      <mesh position={[0, 0.2, 0.46]}>
        <boxGeometry args={[0.85, 0.55, 0.02]} />
        <meshStandardMaterial color="#0f172a" emissive="#06B6D4" emissiveIntensity={0.25} />
      </mesh>
      {/* Eyes */}
      {[-0.22, 0.22].map((x) => (
        <mesh key={x} position={[x, 0.3, 0.48]}>
          <circleGeometry args={[0.09, 24]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.6} />
        </mesh>
      ))}
      {/* Smile */}
      <mesh position={[0, 0.02, 0.48]} rotation={[0, 0, Math.PI]}>
        <circleGeometry args={[0.12, 24, 0, Math.PI]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.2} />
      </mesh>
      {/* Antenna */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.3]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#F472B6" emissive="#F472B6" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

export default function LoadingScreen({ label = 'Yuklanmoqda...' }: { label?: string }) {
  return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="text-center">
        <div className="w-56 h-52 mx-auto cursor-grab active:cursor-grabbing">
          <Canvas camera={{ position: [0, 0.4, 4.2], fov: 42 }} dpr={[1, 1.8]}>
            <ambientLight intensity={0.55} />
            <directionalLight position={[4, 6, 5]} intensity={1.1} />
            <pointLight position={[-4, 2, 2]} intensity={8} color="#3B82F6" />
            <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.7}>
              <RobotHead />
            </Float>
            <Block position={[-1.7, -0.9, -0.4]} color="#3B82F6" delay={0} />
            <Block position={[1.8, -0.7, -0.6]} color="#8B5CF6" delay={0.4} />
            <Block position={[1.4, 1.1, -0.8]} color="#06B6D4" delay={0.8} />
            <Block position={[-1.5, 1.2, -1]} color="#F472B6" delay={1.2} />
            <ContactShadows position={[0, -1.35, 0]} opacity={0.4} scale={6} blur={2.6} far={3} color="#0ea5e9" />
          </Canvas>
        </div>
        <p className="mt-1 text-slate-300 font-medium animate-pulse">{label}</p>
        <p className="text-xs text-slate-500 mt-1">Robot kod bloklarini yig‘moqda... 🤖</p>
      </div>
    </div>
  );
}
