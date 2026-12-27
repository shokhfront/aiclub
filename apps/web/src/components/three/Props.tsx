import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import type { Group, Mesh } from 'three';

/* ---------- Futuristic floating computer with glowing code ---------- */

export function CodeMonitor({ position = [0, 0, 0], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  const screen = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (screen.current) {
      const m = screen.current.material as unknown as { emissiveIntensity: number };
      m.emissiveIntensity = 0.55 + Math.sin(clock.elapsedTime * 2.2) * 0.2;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Monitor frame */}
      <mesh>
        <boxGeometry args={[2.5, 1.65, 0.14]} />
        <meshStandardMaterial color="#0F172A" metalness={0.55} roughness={0.3} />
      </mesh>
      {/* Glowing screen */}
      <mesh ref={screen} position={[0, 0, 0.085]}>
        <boxGeometry args={[2.3, 1.45, 0.02]} />
        <meshStandardMaterial color="#0B1120" emissive="#1D4ED8" emissiveIntensity={0.6} />
      </mesh>
      {/* Code lines */}
      {useMemo(
        () =>
          [0, 1, 2, 3, 4, 5, 6, 7]
            .map((i) => ({
              y: 0.52 - i * 0.145,
              w: 0.5 + ((i * 37) % 100) / 130,
              c: ['#60A5FA', '#F472B6', '#34D399', '#FBBF24', '#A78BFA'][i % 5],
              x: -0.85 + ((i * 53) % 40) / 160,
            }))
            .map((l, j) => (
              <mesh key={`${l.x}-${j}`} position={[l.x, l.y, 0.1]}>
                <boxGeometry args={[l.w, 0.055, 0.01]} />
                <meshStandardMaterial color={l.c} emissive={l.c} emissiveIntensity={0.85} />
              </mesh>
            )),
        []
      )}
      {/* Stand */}
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[0.35, 0.42, 0.2]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.3, 0]}>
        <boxGeometry args={[1.1, 0.08, 0.6]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Screen glow halo */}
      <pointLight position={[0, 0, 0.9]} intensity={2.2} color="#3B82F6" distance={5} />
    </group>
  );
}

/* ---------- Glowing 3D keyboard ---------- */

export function GlowingKeyboard({ position = [0, 0, 0], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  const keys = useMemo(() => {
    const arr: { x: number; y: number; c: string }[] = [];
    const rows = [
      { y: 0.3, n: 10, keys: 'QWERTYUIOP' },
      { y: 0.05, n: 9, keys: 'ASDFGHJKL' },
      { y: -0.2, n: 7, keys: 'ZXCVBNM' },
    ];
    const colors = ['#3B82F6', '#06B6D4', '#8B5CF6', '#F472B6', '#22D3EE'];
    rows.forEach((row, ri) => {
      for (let i = 0; i < row.n; i++) {
        arr.push({
          x: (i - (row.n - 1) / 2) * 0.34,
          y: row.y,
          c: colors[(ri * 3 + i) % colors.length],
        });
      }
    });
    return arr;
  }, []);

  return (
    <group position={position} scale={scale}>
      {/* Base */}
      <mesh position={[0, -0.28, 0]} rotation={[-0.16, 0, 0]}>
        <boxGeometry args={[3.7, 0.22, 1.35]} />
        <meshStandardMaterial color="#111A30" metalness={0.55} roughness={0.35} />
      </mesh>
      {keys.map((k, i) => (
        <mesh key={i} position={[k.x, k.y, 0]} rotation={[-0.16, 0, 0]}>
          <boxGeometry args={[0.27, 0.1, 0.27]} />
          <meshStandardMaterial color={k.c} emissive={k.c} emissiveIntensity={0.7} roughness={0.3} />
        </mesh>
      ))}
      <pointLight position={[0, 0.8, 0.6]} intensity={1.6} color="#22D3EE" distance={4.5} />
    </group>
  );
}

/* ---------- Floating code symbols ---------- */

export function HtmlTag({ position, color = '#F97316' }: { position: [number, number, number]; color?: string }) {
  return (
    <Float speed={2.4} rotationIntensity={1.1} floatIntensity={1.4}>
      <mesh position={position}>
        <torusGeometry args={[0.32, 0.1, 12, 3]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.35} />
      </mesh>
    </Float>
  );
}

export function CurlyBraces({ position, color = '#FBBF24' }: { position: [number, number, number]; color?: string }) {
  const left = useRef<Mesh>(null);
  const right = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = Math.sin(clock.elapsedTime * 1.8) * 0.16;
    if (left.current) left.current.rotation.z = t;
    if (right.current) right.current.rotation.z = -t;
  });
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1.2}>
      <group position={position}>
        <mesh ref={left} position={[-0.18, 0, 0]}>
          <boxGeometry args={[0.09, 0.5, 0.09]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
        <mesh ref={right} position={[0.18, 0, 0]}>
          <boxGeometry args={[0.09, 0.5, 0.09]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
      </group>
    </Float>
  );
}

export function CssCircles({ position }: { position: [number, number, number] }) {
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.z = clock.elapsedTime * 0.5;
  });
  const colors = ['#F87171', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#F472B6'];
  return (
    <Float speed={2.2} rotationIntensity={0.4} floatIntensity={1.2}>
      <group ref={g} position={position}>
        {colors.map((c, i) => {
          const a = (i / colors.length) * Math.PI * 2;
          return (
            <mesh key={c} position={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0]}>
              <circleGeometry args={[0.13, 22]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.5} side={2} />
            </mesh>
          );
        })}
      </group>
    </Float>
  );
}

export function Keycap({ position, label = '⌨' }: { position: [number, number, number]; label?: string }) {
  return (
    <Float speed={2.6} rotationIntensity={0.9} floatIntensity={1.5}>
      <group position={position}>
        <mesh>
          <boxGeometry args={[0.4, 0.14, 0.4]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[0.3, 0.02, 0.3]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={0.8} />
        </mesh>
        <Html center distanceFactor={8} position={[0, 0.12, 0]}>
          <span style={{ fontSize: 10, color: '#e2e8f0', fontFamily: 'monospace' }}>{label}</span>
        </Html>
      </group>
    </Float>
  );
}

export function Planet({ position, color = '#8B5CF6', size = 0.3 }: { position: [number, number, number]; color?: string; size?: number }) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.4;
  });
  return (
    <Float speed={1.6} rotationIntensity={0.3} floatIntensity={1}>
      <group position={position}>
        <mesh ref={ref}>
          <sphereGeometry args={[size, 24, 24]} />
          <meshStandardMaterial color={color} roughness={0.5} emissive={color} emissiveIntensity={0.12} />
        </mesh>
        <mesh rotation={[1.2, 0.4, 0]}>
          <torusGeometry args={[size * 1.7, size * 0.09, 10, 40]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={0.5} transparent opacity={0.75} />
        </mesh>
      </group>
    </Float>
  );
}

export function Badge3D({ position, color = '#FBBF24', icon = '🏆' }: { position: [number, number, number]; color?: string; icon?: string }) {
  return (
    <Float speed={2.3} rotationIntensity={0.6} floatIntensity={1.3}>
      <group position={position}>
        <mesh>
          <cylinderGeometry args={[0.34, 0.34, 0.07, 24]} />
          <meshStandardMaterial color={color} metalness={0.75} roughness={0.2} emissive={color} emissiveIntensity={0.25} />
        </mesh>
        {/* Ribbon tails */}
        {[-0.16, 0.16].map((x) => (
          <mesh key={x} position={[x, -0.24, 0]} rotation={[0, 0, x > 0 ? 0.4 : -0.4]}>
            <boxGeometry args={[0.11, 0.3, 0.05]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
          </mesh>
        ))}
        <Html center distanceFactor={7} position={[0, 0, 0.06]}>
          <span style={{ fontSize: 14 }}>{icon}</span>
        </Html>
      </group>
    </Float>
  );
}

export function CodeWindow({ position, rotation = [0, 0, 0], scale = 1 }: { position: [number, number, number]; rotation?: [number, number, number]; scale?: number }) {
  const lines = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5].map((i) => ({
        y: 0.24 - i * 0.105,
        w: 0.35 + ((i * 41) % 90) / 200,
        c: ['#60A5FA', '#F472B6', '#34D399', '#FBBF24'][i % 4],
        x: -0.28 + ((i * 29) % 30) / 200,
      })),
    []
  );
  return (
    <Float speed={1.8 + (position[0] % 3) * 0.3} rotationIntensity={0.25} floatIntensity={0.9}>
      <group position={position} rotation={rotation} scale={scale}>
        <mesh>
          <boxGeometry args={[0.85, 0.68, 0.05]} />
          <meshStandardMaterial color="#0F172A" metalness={0.4} roughness={0.35} />
        </mesh>
        {/* Title dots */}
        {[-0.3, -0.22, -0.14].map((x, i) => (
          <mesh key={i} position={[x, 0.26, 0.03]}>
            <circleGeometry args={[0.022, 12]} />
            <meshStandardMaterial color={['#F87171', '#FBBF24', '#34D399'][i]} emissive={['#F87171', '#FBBF24', '#34D399'][i]} emissiveIntensity={0.6} />
          </mesh>
        ))}
        {lines.map((l, i) => (
          <mesh key={i} position={[l.x, l.y, 0.03]}>
            <boxGeometry args={[l.w, 0.032, 0.008]} />
            <meshStandardMaterial color={l.c} emissive={l.c} emissiveIntensity={0.7} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

/* ---------- Glowing particle field ---------- */

export function Particles({ count = 90, color = '#60A5FA' }: { count?: number; color?: string }) {
  const ref = useRef<Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        p: [(Math.sin(i * 12.9898) * 43758.5453) % 1, (Math.sin(i * 78.233) * 12543.21) % 1, (Math.sin(i * 39.42) * 9871.33) % 1].map(
          (v) => v * 9
        ) as [number, number, number],
        s: 0.015 + ((i * 7) % 10) / 300,
        sp: 0.3 + ((i * 13) % 10) / 14,
      })),
    [count]
  );
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.children.forEach((c, i) => {
      c.position.y = seeds[i].p[1] + Math.sin(t * seeds[i].sp + i) * 0.5;
      c.position.x = seeds[i].p[0] + Math.cos(t * seeds[i].sp * 0.6 + i * 2) * 0.3;
    });
  });
  return (
    <group ref={ref}>
      {seeds.map((s, i) => (
        <mesh key={i} position={s.p}>
          <sphereGeometry args={[s.s, 6, 6]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
}
