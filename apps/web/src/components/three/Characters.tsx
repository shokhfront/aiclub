import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { Group, Mesh } from 'three';
import { useBuddy } from '../../store/buddy';
import type { BuddyKey } from '../../store/buddy';

/* ============================================================
   CARTOON KIT — toon material, ko'zlar, og'iz, reaksiya tizimi
   ============================================================ */

/** 4-tone cel-shading gradienti (multfilm soyasi). */
const TOON_GRADIENT = new THREE.DataTexture(new Uint8Array([72, 138, 205, 255]), 4, 1, THREE.RedFormat);
TOON_GRADIENT.minFilter = THREE.NearestFilter;
TOON_GRADIENT.magFilter = THREE.NearestFilter;
TOON_GRADIENT.needsUpdate = true;

function Toon({ color, emissive, emissiveIntensity = 0 }: { color: string; emissive?: string; emissiveIntensity?: number }) {
  return <meshToonMaterial gradientMap={TOON_GRADIENT} color={color} emissive={emissive ?? '#000000'} emissiveIntensity={emissiveIntensity} />;
}

function Gloss({ color, emissive }: { color: string; emissive?: string }) {
  return <meshStandardMaterial color={color} roughness={0.18} metalness={0.05} emissive={emissive ?? '#000000'} emissiveIntensity={emissive ? 0.35 : 0} />;
}

/* ---------- Reaksiya: smooth spring bilan kayfiyat o'zgarishi ---------- */

/** Global kayfiyatni spring' bilan o'qiydi: 0=idle, 1=happy, 2=cheer/clap, 3=sad. */
export function useMoodSpring() {
  const mood = useBuddy((s) => s.mood);
  const ref = useRef({ v: 0, target: 0, cheer: 0, sad: 0, clap: 0 });
  ref.current.target = mood === 'happy' ? 1 : mood === 'cheer' || mood === 'clap' ? 2 : mood === 'sad' ? 3 : 0;
  if (mood === 'cheer' || mood === 'clap') ref.current.cheer = 1;
  if (mood === 'sad') ref.current.sad = 1;
  useFrame((_, dt) => {
    const r = ref.current;
    r.v += (r.target - r.v) * Math.min(1, dt * 7); // smooth approach
    r.cheer += ((mood === 'cheer' || mood === 'clap' ? 1 : 0) - r.cheer) * Math.min(1, dt * 6);
    r.sad += ((mood === 'sad' ? 1 : 0) - r.sad) * Math.min(1, dt * 6);
    if (mood === 'clap') r.clap += dt;
    else r.clap = 0;
  });
  return ref;
}

/** Barcha kayfiyatlar uchun umumiy tana harakati (spring + bounce + clap wag). */
function useMoodBody(moodRef: ReturnType<typeof useMoodSpring>) {
  return (t: number) => {
    const m = moodRef.current;
    const bounce = Math.max(0, Math.sin(t * 9)) * 0.16 * m.cheer + Math.max(0, Math.sin(t * 6)) * 0.05 * Math.max(0, m.v - m.cheer);
    const y = -0.08 * m.sad + bounce;
    const rotZ = Math.sin(t * 10) * 0.08 * m.cheer;
    const squash = 1 + Math.sin(t * 9) * 0.05 * m.cheer;
    return { y, rotZ, squash, m };
  };
}
void useMoodBody;

/* ---------- Blink + ko'z qarashi ---------- */

function Blink({ children, phase = 0, forceClosed = false }: { children: React.ReactNode; phase?: number; forceClosed?: boolean }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (forceClosed) {
      ref.current.scale.y = 0.08;
      return;
    }
    const t = (clock.elapsedTime + phase) % 4.6;
    ref.current.scale.y = t > 4.45 ? 0.08 : 1;
  });
  return <group ref={ref}>{children}</group>;
}

/** Katta yalliq ko'zlar: sklera + iris + ko'z nuqtasi + 2 yorqinlik. */
function GlossyEyes({
  x = 0.24,
  y = 0.6,
  z = 0.46,
  s = 1,
  iris = '#7C2D12',
  wander = true,
  phase = 0,
  moodRef,
}: {
  x?: number;
  y?: number;
  z?: number;
  s?: number;
  iris?: string;
  wander?: boolean;
  phase?: number;
  moodRef?: ReturnType<typeof useMoodSpring>;
}) {
  const look = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!look.current) return;
    const t = clock.elapsedTime;
    const m = moodRef?.current;
    if (m && m.sad > 0.5) {
      // xafa: ko'zlar pastga qaraydi
      look.current.rotation.x = THREE.MathUtils.lerp(look.current.rotation.x, 0.35, 0.1);
      look.current.position.y = THREE.MathUtils.lerp(look.current.position.y, -0.04 * s, 0.1);
      return;
    }
    if (m && m.cheer > 0.5) {
      // quvonch: katta-katta yulduz kabi yorqin (keng ochilgan)
      look.current.rotation.y = Math.sin(t * 1.2) * 0.2;
      look.current.position.y = 0;
      return;
    }
    if (!wander) return;
    look.current.rotation.y = Math.sin(t * 0.65) * 0.16;
    look.current.rotation.x = Math.sin(t * 0.9 + 1.3) * 0.05;
    look.current.position.y = 0;
  });
  return (
    <Blink phase={phase}>
      <group ref={look}>
        {[-1, 1].map((side) => (
          <group key={side} position={[x * side, y, z]}>
            <mesh>
              <sphereGeometry args={[0.135 * s, 24, 24]} />
              <Gloss color="#ffffff" />
            </mesh>
            <mesh position={[0.012 * side, 0, 0.07 * s]}>
              <sphereGeometry args={[0.088 * s, 20, 20]} />
              <Gloss color={iris} />
            </mesh>
            <mesh position={[0.012 * side, 0, 0.118 * s]}>
              <sphereGeometry args={[0.046 * s, 16, 16]} />
              <Gloss color="#111827" />
            </mesh>
            <mesh position={[0.048 * side, 0.05 * s, 0.148 * s]}>
              <sphereGeometry args={[0.034 * s, 12, 12]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[-0.032 * side, -0.042 * s, 0.148 * s]}>
              <sphereGeometry args={[0.016 * s, 10, 10]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </Blink>
  );
}

/** Qoshlar — xafa/so'rov holatida ko'tariladi. */
function Eyebrows({ y = 0.86, z = 0.5, gap = 0.24, color = '#3F2A1D', moodRef }: { y?: number; z?: number; gap?: number; color?: string; moodRef?: ReturnType<typeof useMoodSpring> }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const m = moodRef?.current;
    const lift = m ? Math.max(m.sad, m.cheer * 0.6) : 0;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, y + lift * 0.07, 0.15);
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, m && m.sad > 0.5 ? -0.18 : 0, 0.15);
  });
  return (
    <group ref={ref}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[gap * side, y, z]} rotation={[0, 0, side * -0.15]}>
          <capsuleGeometry args={[0.022, 0.11, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Og'iz — kayfiyatga qarab shakli o'zgaradi: tabassum / katta ochiq / xafa / O. */
function Mouth({
  y = 0.3,
  z = 0.58,
  r = 0.1,
  color = '#7C2D12',
  moodRef,
}: {
  y?: number;
  z?: number;
  r?: number;
  color?: string;
  moodRef?: ReturnType<typeof useMoodSpring>;
}) {
  const smile = useRef<Mesh>(null);
  const open = useRef<Group>(null);
  useFrame(({ clock }) => {
    const m = moodRef?.current;
    if (!m) return;
    const t = clock.elapsedTime;
    if (smile.current) {
      const target = m.sad > 0.5 ? 0 : 1;
      smile.current.visible = m.sad <= 0.5 && m.cheer < 0.5;
      smile.current.scale.setScalar(THREE.MathUtils.lerp(smile.current.scale.x, target, 0.2));
    }
    if (open.current) {
      const talking = m.cheer > 0.5;
      const clapO = m.clap > 0 ? 0.5 + Math.sin(t * 16) * 0.5 : 0;
      const scale = talking ? 1 + Math.sin(t * 8) * 0.25 : clapO;
      open.current.visible = talking || m.clap > 0;
      open.current.scale.setScalar(Math.max(0.001, scale));
    }
  });
  return (
    <group>
      {/* ∪ tabassum */}
      <mesh ref={smile} position={[0, y, z]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[r, 0.016, 10, 24, Math.PI]} />
        <Gloss color={color} />
      </mesh>
      {/* Ochiq og'iz (quvonch/chapak) */}
      <group ref={open} position={[0, y - 0.02, z - 0.02]}>
        <mesh>
          <sphereGeometry args={[r * 0.75, 16, 16]} />
          <meshStandardMaterial color="#5B2333" roughness={0.5} />
        </mesh>
        <mesh position={[0, r * 0.32, 0.03]}>
          <sphereGeometry args={[r * 0.3, 10, 10]} />
          <Gloss color="#FB7185" />
        </mesh>
      </group>
    </group>
  );
}

function Blush({ x = 0.4, y = 0.42, z = 0.48, s = 1 }: { x?: number; y?: number; z?: number; s?: number }) {
  return (
    <group>
      {[-x, x].map((px) => (
        <mesh key={px} position={[px, y, z]} rotation={[0, px > 0 ? -0.55 : 0.55, 0]}>
          <circleGeometry args={[0.085 * s, 20]} />
          <meshStandardMaterial color="#FB7185" transparent opacity={0.5} emissive="#FB7185" emissiveIntensity={0.15} />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================
   REAKSIYA QO'SHIMCHALARI — chapak qo'llari, yurakchalar
   ============================================================ */

/** Chapak uruvchi qo'llar: cheer/clap paytida yuqoriga ko'tarilib bir-biriga uriladi. */
function ClapHands({
  x = 0.42,
  y = -0.16,
  z = 0.1,
  color,
  pawColor,
  moodRef,
}: {
  x?: number;
  y?: number;
  z?: number;
  color: string;
  pawColor: string;
  moodRef: ReturnType<typeof useMoodSpring>;
}) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const c = m.cheer;
    if (left.current) {
      // idle: pastda sal ochiq; clap: yuqorida qo'nopoq harakat
      const clapSwing = m.clap > 0 ? Math.abs(Math.sin(t * 10)) : 0;
      left.current.rotation.z = THREE.MathUtils.lerp(left.current.rotation.z, -0.4 - c * 1.7 - clapSwing * 0.3, 0.25);
      left.current.rotation.y = THREE.MathUtils.lerp(left.current.rotation.y, c * 0.9, 0.25);
    }
    if (right.current) {
      const clapSwing = m.clap > 0 ? Math.abs(Math.sin(t * 10)) : 0;
      right.current.rotation.z = THREE.MathUtils.lerp(right.current.rotation.z, 0.4 + c * 1.7 + clapSwing * 0.3, 0.25);
      right.current.rotation.y = THREE.MathUtils.lerp(right.current.rotation.y, -c * 0.9, 0.25);
    }
  });
  return (
    <>
      {[-1, 1].map((side) => (
        <group
          key={side}
          ref={side === -1 ? left : right}
          position={[x * side, y, z]}
        >
          <mesh position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.1, 0.22, 6, 14]} />
            <Toon color={color} />
          </mesh>
          <mesh position={[0, -0.32, 0.02]}>
            <sphereGeometry args={[0.105, 16, 16]} />
            <Toon color={pawColor} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Quvonch paytida bosh atrofida aylanuvchi yurakcha/yulduzchalar. */
function CheerRing() {
  const active = useBuddy((s) => s.mood === 'cheer' || s.mood === 'clap' || s.mood === 'happy');
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const target = active ? 1 : 0.001;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, target, 0.12));
    ref.current.rotation.y = t * 1.4;
    ref.current.children.forEach((c, i) => {
      c.position.y = Math.sin(t * 2.2 + i * 1.5) * 0.12;
    });
  });
  return (
    <group ref={ref} scale={0.001}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.85, 0.3, Math.sin(a) * 0.85]}>
            <mesh>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color={['#FBBF24', '#F472B6', '#22D3EE'][i]} emissive={['#FBBF24', '#F472B6', '#22D3EE'][i]} emissiveIntensity={1.2} transparent opacity={0.9} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ---------- Umumiy Idle: nafas + suzish ---------- */

export interface IdleProps {
  children: React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  speed?: number;
  amp?: number;
  moodRef?: ReturnType<typeof useMoodSpring>;
  bodyMotion?: (t: number) => { y: number; rotZ: number; squash: number };
}

function Idle({ children, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, speed = 2, amp = 1 }: IdleProps) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * speed) * 0.07 * amp;
    ref.current.rotation.z = Math.sin(t * speed * 0.7) * 0.03 * amp;
    ref.current.rotation.y = rotation[1] + Math.sin(t * speed * 0.4) * 0.1 * amp;
    const sq = 1 + Math.cos(t * speed) * 0.022 * amp;
    ref.current.scale.set(scale * (2 - sq), scale * sq, scale * (2 - sq));
  });
  return (
    <group ref={ref} position={position} rotation={rotation}>
      {children}
    </group>
  );
}

/* ---------- Reaksiya hosil qiluvchi wrapper: kayfiyatni tana harakatiga aylantiradi ---------- */

/**
 * MoodCharacter — global kayfiyatni (buddy store) silliq spring harakatiga
 * aylantiradi: happy → kichik sakrash, cheer/clap → katta bounce + qo'l
 * silkitish, sad → pastlashish. O'z ichida CheerRing oladi.
 */
export function MoodCharacter({
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  children: (moodRef: MoodRef) => React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const moodRef = useMoodSpring();
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const bounce = Math.max(0, Math.sin(t * 9)) * 0.16 * m.cheer + Math.max(0, Math.sin(t * 6)) * 0.05 * Math.max(0, m.v - m.cheer);
    ref.current.position.y = position[1] + bounce - 0.08 * m.sad;
    ref.current.rotation.z = Math.sin(t * 10) * 0.08 * m.cheer;
    const sq = 1 + Math.sin(t * 9) * 0.05 * m.cheer;
    ref.current.scale.set((scale * 1.02) / sq, scale * sq, (scale * 1.02) / sq);
  });
  return (
    <group ref={ref} position={position} rotation={rotation}>
      <CheerRing />
      {children(moodRef)}
    </group>
  );
}

export type { BuddyKey };
export type MoodRef = ReturnType<typeof useMoodSpring>;

type CharComponent = React.ComponentType<{ moodRef?: MoodRef }>;

/* ============================================================
   🦊 FOX — HTML ustoz
   ============================================================ */

export function Fox({ moodRef }: { moodRef?: ReturnType<typeof useMoodSpring> }) {
  const mr = moodRef ?? useMoodSpring();
  return (
    <group>
      <mesh position={[0, -0.38, 0]} scale={[1, 1.05, 0.92]}>
        <sphereGeometry args={[0.44, 28, 28]} />
        <Toon color="#F97316" />
      </mesh>
      <mesh position={[0, -0.4, 0.26]} scale={[0.72, 0.9, 0.5]}>
        <sphereGeometry args={[0.34, 22, 22]} />
        <Toon color="#FFEDD5" />
      </mesh>
      <mesh position={[0, 0.52, 0]} scale={[1.12, 1, 1.02]}>
        <sphereGeometry args={[0.58, 32, 32]} />
        <Toon color="#F97316" />
      </mesh>
      {[-0.36, 0.36].map((x) => (
        <mesh key={`c${x}`} position={[x, 0.34, 0.24]} scale={[1, 0.8, 0.7]}>
          <sphereGeometry args={[0.17, 18, 18]} />
          <Toon color="#FFEDD5" />
        </mesh>
      ))}
      <mesh position={[0, 0.38, 0.46]} scale={[1.2, 0.78, 0.85]}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <Toon color="#FFEDD5" />
      </mesh>
      <mesh position={[0, 0.46, 0.63]}>
        <sphereGeometry args={[0.06, 14, 14]} />
        <Gloss color="#3F2A1D" />
      </mesh>
      {[-0.36, 0.36].map((x) => (
        <group key={`e${x}`} position={[x, 1.06, 0]} rotation={[0, 0, x > 0 ? -0.24 : 0.24]}>
          <mesh>
            <coneGeometry args={[0.17, 0.48, 16]} />
            <Toon color="#F97316" />
          </mesh>
          <mesh position={[0, -0.03, 0.06]} scale={[0.55, 0.62, 0.5]}>
            <coneGeometry args={[0.17, 0.48, 16]} />
            <Toon color="#FFEDD5" />
          </mesh>
        </group>
      ))}
      <GlossyEyes x={0.24} y={0.62} z={0.44} s={1.05} iris="#7C2D12" phase={0} moodRef={mr} />
      <Eyebrows y={0.88} z={0.46} gap={0.24} color="#B45309" moodRef={mr} />
      <Mouth y={0.32} z={0.56} r={0.1} moodRef={mr} />
      <Blush x={0.4} y={0.44} z={0.48} s={1.05} />
      <FoxArms moodRef={mr} />
      <FoxTail moodRef={mr} />
      {[-0.2, 0.2].map((x) => (
        <mesh key={`f${x}`} position={[x, -0.88, 0.08]} scale={[1, 0.55, 1.3]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <Toon color="#EA580C" />
        </mesh>
      ))}
    </group>
  );
}

function FoxArms({ moodRef }: { moodRef: ReturnType<typeof useMoodSpring> }) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const c = m.cheer;
    if (left.current) left.current.rotation.z = THREE.MathUtils.lerp(left.current.rotation.z, -0.4 - c * 1.6 + Math.sin(t * 2.1) * 0.07 * (1 - c), 0.2);
    if (right.current) {
      // cheer paytida tez silkitish, idle paytida sekin do'stona silkitish
      const wave = c > 0.5 ? Math.sin(t * 10) * 0.35 : Math.sin(t * 2.1) * 0.07;
      right.current.rotation.z = THREE.MathUtils.lerp(right.current.rotation.z, 0.4 + c * 1.6 + wave, 0.2);
    }
  });
  return (
    <>
      <group ref={left} position={[-0.42, -0.16, 0.1]}>
        <mesh position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.1, 0.22, 6, 14]} />
          <Toon color="#F97316" />
        </mesh>
        <mesh position={[0, -0.32, 0.02]}>
          <sphereGeometry args={[0.105, 16, 16]} />
          <Toon color="#FFEDD5" />
        </mesh>
      </group>
      <group ref={right} position={[0.42, -0.16, 0.1]}>
        <mesh position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.1, 0.22, 6, 14]} />
          <Toon color="#F97316" />
        </mesh>
        <mesh position={[0, -0.32, 0.02]}>
          <sphereGeometry args={[0.105, 16, 16]} />
          <Toon color="#FFEDD5" />
        </mesh>
      </group>
    </>
  );
}

function FoxTail({ moodRef }: { moodRef: ReturnType<typeof useMoodSpring> }) {
  const wag = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!wag.current) return;
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const speed = 2.4 + m.cheer * 6;
    wag.current.rotation.y = Math.sin(t * speed) * (0.4 + m.cheer * 0.35);
  });
  return (
    <group ref={wag} position={[0, -0.48, -0.4]}>
      <mesh position={[0, -0.1, -0.2]} rotation={[1, 0, 0]}>
        <capsuleGeometry args={[0.16, 0.3, 8, 18]} />
        <Toon color="#F97316" />
      </mesh>
      <mesh position={[0, -0.28, -0.5]}>
        <sphereGeometry args={[0.17, 18, 18]} />
        <Toon color="#FFEDD5" />
      </mesh>
    </group>
  );
}

/* ============================================================
   🐼 PANDA — CSS ustoz
   ============================================================ */

export function Panda({ moodRef }: { moodRef?: ReturnType<typeof useMoodSpring> }) {
  const mr = moodRef ?? useMoodSpring();
  return (
    <group>
      <mesh position={[0, -0.34, 0]} scale={[1, 1.05, 0.95]}>
        <sphereGeometry args={[0.48, 28, 28]} />
        <Toon color="#F8FAFC" />
      </mesh>
      <mesh position={[0, -0.14, 0]} scale={[1.01, 0.42, 0.97]}>
        <sphereGeometry args={[0.49, 26, 26]} />
        <Toon color="#26314A" />
      </mesh>
      <mesh position={[0, 0.5, 0]} scale={[1.12, 1, 1]}>
        <sphereGeometry args={[0.6, 32, 32]} />
        <Toon color="#F8FAFC" />
      </mesh>
      {[-0.44, 0.44].map((x) => (
        <mesh key={`e${x}`} position={[x, 1.0, 0]}>
          <sphereGeometry args={[0.19, 20, 20]} />
          <Toon color="#26314A" />
        </mesh>
      ))}
      {[-0.22, 0.22].map((x) => (
        <mesh key={`p${x}`} position={[x, 0.6, 0.4]} rotation={[0, x > 0 ? -0.28 : 0.28, 0]} scale={[1, 1.3, 0.5]}>
          <sphereGeometry args={[0.155, 18, 18]} />
          <Toon color="#26314A" />
        </mesh>
      ))}
      <GlossyEyes x={0.22} y={0.6} z={0.47} s={0.78} iris="#1E293B" wander={false} phase={1.2} moodRef={mr} />
      <mesh position={[0, 0.42, 0.56]}>
        <sphereGeometry args={[0.075, 14, 14]} />
        <Gloss color="#26314A" />
      </mesh>
      <Mouth y={0.28} z={0.54} r={0.095} color="#26314A" moodRef={mr} />
      <Blush x={0.42} y={0.36} z={0.47} s={0.95} />
      {[-0.5, 0.5].map((x) => (
        <group key={`a${x}`} position={[x, -0.18, 0.08]} rotation={[0, 0, x > 0 ? -0.6 : 0.6]}>
          <mesh position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.14, 0.24, 8, 16]} />
            <Toon color="#26314A" />
          </mesh>
          <mesh position={[0, -0.34, 0.04]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <Toon color="#26314A" />
          </mesh>
        </group>
      ))}
      {[-0.22, 0.22].map((x) => (
        <mesh key={`f${x}`} position={[x, -0.86, 0.1]} scale={[1, 0.55, 1.3]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <Toon color="#26314A" />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================
   🐱 CAT — JavaScript ustoz
   ============================================================ */

export function Cat({ moodRef }: { moodRef?: ReturnType<typeof useMoodSpring> }) {
  const mr = moodRef ?? useMoodSpring();
  return (
    <group>
      <mesh position={[0, -0.36, 0]} scale={[1, 1.05, 0.92]}>
        <sphereGeometry args={[0.42, 28, 28]} />
        <Toon color="#FBBF24" />
      </mesh>
      <mesh position={[0, -0.38, 0.24]} scale={[0.7, 0.9, 0.5]}>
        <sphereGeometry args={[0.32, 20, 20]} />
        <Toon color="#FEF3C7" />
      </mesh>
      <mesh position={[0, 0.5, 0]} scale={[1.08, 0.98, 1]}>
        <sphereGeometry args={[0.56, 32, 32]} />
        <Toon color="#FBBF24" />
      </mesh>
      {[-0.14, 0, 0.14].map((x, i) => (
        <mesh key={`hs${i}`} position={[x, 0.94 - Math.abs(x) * 0.8, 0.12]} scale={[0.5, 1, 0.5]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <Toon color="#D97706" />
        </mesh>
      ))}
      {[-0.36, 0.36].map((x) => (
        <group key={`e${x}`} position={[x, 1.0, 0]} rotation={[0, 0, x > 0 ? -0.28 : 0.28]}>
          <mesh>
            <coneGeometry args={[0.17, 0.44, 16]} />
            <Toon color="#FBBF24" />
          </mesh>
          <mesh position={[0, -0.02, 0.05]} scale={[0.55, 0.6, 0.5]}>
            <coneGeometry args={[0.17, 0.44, 16]} />
            <Toon color="#FB7185" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.36, 0.42]} scale={[1.25, 0.75, 0.8]}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <Toon color="#FEF3C7" />
      </mesh>
      <mesh position={[0, 0.42, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.05, 0.09, 12]} />
        <Gloss color="#FB7185" />
      </mesh>
      <GlossyEyes x={0.25} y={0.6} z={0.42} s={1} iris="#166534" phase={2.1} moodRef={mr} />
      <Eyebrows y={0.84} z={0.44} gap={0.25} color="#B45309" moodRef={mr} />
      <Mouth y={0.3} z={0.52} r={0.09} color="#92400E" moodRef={mr} />
      <Blush x={0.4} y={0.42} z={0.44} s={0.95} />
      {[-1, 1].map((side) =>
        [0.14, 0.04].map((dy, i) => (
          <mesh key={`${side}${i}`} position={[0.6 * side, 0.38 + dy, 0.4]} rotation={[0, 0, side * (dy > 0.1 ? 0.14 : -0.1)]}>
            <boxGeometry args={[0.3, 0.012, 0.012]} />
            <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.3} transparent opacity={0.85} />
          </mesh>
        ))
      )}
      {[0, 1, 2].map((i) => (
        <mesh key={`bs${i}`} position={[0, -0.16 - i * 0.15, -0.34]} scale={[1.3, 0.45, 0.45]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <Toon color="#D97706" />
        </mesh>
      ))}
      <CatTail moodRef={mr} />
      {[-0.38, 0.38].map((x) => (
        <mesh key={`a${x}`} position={[x, -0.18, 0.08]} rotation={[0, 0, x > 0 ? -0.5 : 0.5]}>
          <capsuleGeometry args={[0.09, 0.2, 6, 14]} />
          <Toon color="#FBBF24" />
        </mesh>
      ))}
      {[-0.19, 0.19].map((x) => (
        <mesh key={`f${x}`} position={[x, -0.84, 0.08]} scale={[1, 0.55, 1.3]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <Toon color="#D97706" />
        </mesh>
      ))}
    </group>
  );
}

function CatTail({ moodRef }: { moodRef: ReturnType<typeof useMoodSpring> }) {
  const a = useRef<Group>(null);
  const b = useRef<Group>(null);
  const c = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const sp = 2.6 + m.cheer * 5;
    if (a.current) a.current.rotation.y = Math.sin(t * sp) * 0.45;
    if (b.current) b.current.rotation.y = Math.sin(t * sp - 0.7) * 0.5;
    if (c.current) c.current.rotation.y = Math.sin(t * sp - 1.4) * 0.55;
  });
  return (
    <group ref={a} position={[0, -0.44, -0.36]}>
      <mesh position={[0, -0.02, -0.14]} rotation={[1.15, 0, 0]}>
        <capsuleGeometry args={[0.075, 0.2, 6, 14]} />
        <Toon color="#FBBF24" />
      </mesh>
      <group ref={b} position={[0, -0.05, -0.28]}>
        <mesh position={[0, 0, -0.1]} rotation={[1.15, 0, 0]}>
          <capsuleGeometry args={[0.065, 0.18, 6, 14]} />
          <Toon color="#FBBF24" />
        </mesh>
        <group ref={c} position={[0, 0, -0.22]}>
          <mesh position={[0, 0, -0.08]} rotation={[1.15, 0, 0]}>
            <capsuleGeometry args={[0.055, 0.14, 6, 14]} />
            <Toon color="#FBBF24" />
          </mesh>
          <mesh position={[0, -0.02, -0.22]}>
            <sphereGeometry args={[0.07, 14, 14]} />
            <Toon color="#FEF3C7" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ============================================================
   🤖 ROBOT — AI ustoz
   ============================================================ */

function RobotFace({ moodRef }: { moodRef: ReturnType<typeof useMoodSpring> }) {
  const glow = useRef<Mesh>(null);
  const eyes = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (glow.current) {
      const m = glow.current.material as THREE.MeshStandardMaterial;
      // cheer paytida tabassum kattalashadi, sad paytida teskari buriladi
      const m0 = moodRef.current;
      const s = 1 + m0.cheer * 0.35 - m0.sad * 0.4;
      glow.current.scale.setScalar(Math.max(0.05, s));
      glow.current.rotation.z = m0.sad > 0.5 ? 0 : Math.PI;
      m.emissiveIntensity = 1.6 + Math.sin(t * 2.4) * 0.4 + m0.cheer * 1.2;
    }
    if (eyes.current) {
      const m0 = moodRef.current;
      eyes.current.position.y = THREE.MathUtils.lerp(eyes.current.position.y, m0.sad > 0.5 ? -0.03 : 0, 0.15);
    }
  });
  return (
    <Blink phase={0.8}>
      <group>
        <group ref={eyes}>
          {[-0.13, 0.13].map((x) => (
            <mesh key={x} position={[x, 0.52, 0.375]}>
              <circleGeometry args={[0.07, 22]} />
              <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2} toneMapped={false} />
            </mesh>
          ))}
        </group>
        <mesh ref={glow} position={[0, 0.4, 0.38]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.065, 0.016, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      </group>
    </Blink>
  );
}

export function TinyRobot({ moodRef }: { moodRef?: ReturnType<typeof useMoodSpring> }) {
  const mr = moodRef ?? useMoodSpring();
  const ring = useRef<Mesh>(null);
  const antenna = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m0 = mr.current;
    if (ring.current) {
      const s = 1 + Math.sin(t * (3.2 + m0.cheer * 4)) * (0.16 + m0.cheer * 0.2);
      ring.current.scale.setScalar(s);
      const m = ring.current.material as THREE.MeshStandardMaterial;
      m.opacity = 0.55 + Math.sin(t * 3.2) * 0.25 + m0.cheer * 0.2;
    }
    if (antenna.current) antenna.current.rotation.z = Math.sin(t * (2.2 + m0.cheer * 6)) * (0.18 + m0.cheer * 0.25);
  });
  return (
    <group>
      <RoundedBox args={[0.8, 0.64, 0.72]} radius={0.17} smoothness={8} position={[0, 0.48, 0]}>
        <meshStandardMaterial color="#E7ECF5" metalness={0.35} roughness={0.22} />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.44, 0.06]} radius={0.07} smoothness={6} position={[0, 0.47, 0.34]}>
        <meshStandardMaterial color="#0B1120" emissive="#8B5CF6" emissiveIntensity={0.28} roughness={0.35} />
      </RoundedBox>
      <RobotFace moodRef={mr} />
      {[-0.44, 0.44].map((x) => (
        <mesh key={`p${x}`} position={[x, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.09, 18]} />
          <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={0.55} roughness={0.3} />
        </mesh>
      ))}
      <group ref={antenna} position={[0, 0.8, 0]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2, 10]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <sphereGeometry args={[0.06, 14, 14]} />
          <meshStandardMaterial color="#F472B6" emissive="#F472B6" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>
      <RoundedBox args={[0.66, 0.58, 0.6]} radius={0.2} smoothness={8} position={[0, -0.26, 0]}>
        <meshStandardMaterial color="#D7DEE9" metalness={0.35} roughness={0.26} />
      </RoundedBox>
      <mesh position={[0, -0.2, 0.31]}>
        <sphereGeometry args={[0.09, 18, 18]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.7} toneMapped={false} />
      </mesh>
      <RobotArms moodRef={mr} />
      <mesh position={[0, -0.64, 0]}>
        <coneGeometry args={[0.2, 0.22, 20]} />
        <meshStandardMaterial color="#64748B" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.8, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.9} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <mesh ref={ring} position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.02, 8, 28]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.4} transparent opacity={0.6} toneMapped={false} />
      </mesh>
    </group>
  );
}

function RobotArms({ moodRef }: { moodRef: ReturnType<typeof useMoodSpring> }) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const c = m.cheer;
    if (left.current) left.current.rotation.z = THREE.MathUtils.lerp(left.current.rotation.z, -0.3 - c * 1.9, 0.2);
    if (right.current) right.current.rotation.z = THREE.MathUtils.lerp(right.current.rotation.z, 0.3 + c * 1.9, 0.2);
    // cheer paytida qo'llar tez tepalashadi
    const bounce = c > 0.5 ? Math.abs(Math.sin(t * 9)) * 0.12 : 0;
    if (left.current) left.current.position.y = -0.24 + bounce;
    if (right.current) right.current.position.y = -0.24 + bounce;
  });
  return (
    <>
      {[-0.42, 0.42].map((x) => (
        <group key={`a${x}`} ref={x < 0 ? left : right} position={[x, -0.24, 0]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]}>
          <mesh position={[0, -0.12, 0]}>
            <capsuleGeometry args={[0.07, 0.2, 6, 14]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <sphereGeometry args={[0.085, 14, 14]} />
            <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={0.5} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/* ============================================================
   🦉 OWL — Mantiq ustoz (yangi qahramon)
   ============================================================ */

export function Owl({ moodRef }: { moodRef?: ReturnType<typeof useMoodSpring> }) {
  const mr = moodRef ?? useMoodSpring();
  const wingL = useRef<Group>(null);
  const wingR = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = mr.current;
    const flap = m.cheer > 0.5 ? Math.sin(t * 12) * 0.8 : Math.sin(t * 1.8) * 0.08;
    if (wingL.current) wingL.current.rotation.z = THREE.MathUtils.lerp(wingL.current.rotation.z, -0.25 - Math.abs(flap), 0.2);
    if (wingR.current) wingR.current.rotation.z = THREE.MathUtils.lerp(wingR.current.rotation.z, 0.25 + Math.abs(flap), 0.2);
  });
  return (
    <group>
      {/* Dumaloq tana */}
      <mesh position={[0, -0.3, 0]} scale={[1, 1.15, 0.95]}>
        <sphereGeometry args={[0.5, 30, 30]} />
        <Toon color="#8B5CF6" />
      </mesh>
      {/* Qorin dog'i */}
      <mesh position={[0, -0.34, 0.26]} scale={[0.75, 0.95, 0.5]}>
        <sphereGeometry args={[0.36, 22, 22]} />
        <Toon color="#EDE9FE" />
      </mesh>
      {/* Katta bosh */}
      <mesh position={[0, 0.45, 0]} scale={[1.15, 1.02, 1]}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <Toon color="#8B5CF6" />
      </mesh>
      {/* "Soch" cho'tkasi */}
      <mesh position={[0, 0.98, 0.05]} rotation={[0.3, 0, 0]}>
        <coneGeometry args={[0.07, 0.22, 8]} />
        <Toon color="#7C3AED" />
      </mesh>
      {/* Yuz disk */}
      {[-0.2, 0.2].map((x) => (
        <mesh key={`fd${x}`} position={[x, 0.5, 0.36]} scale={[1, 1.05, 0.45]}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <Toon color="#EDE9FE" />
        </mesh>
      ))}
      <GlossyEyes x={0.2} y={0.52} z={0.5} s={1.15} iris="#4C1D95" phase={1.8} moodRef={mr} />
      <Eyebrows y={0.78} z={0.48} gap={0.2} color="#4C1D95" moodRef={mr} />
      {/* Tumshuq */}
      <mesh position={[0, 0.34, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.2, 14]} />
        <Gloss color="#FBBF24" />
      </mesh>
      <Mouth y={0.2} z={0.54} r={0.07} color="#FBBF24" moodRef={mr} />
      <Blush x={0.34} y={0.36} z={0.44} s={0.9} />
      {/* Qanotlar */}
      <group ref={wingL} position={[-0.5, -0.2, 0]}>
        <mesh position={[-0.08, -0.14, 0]} rotation={[0, 0, 0.35]} scale={[1, 1.7, 0.45]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <Toon color="#7C3AED" />
        </mesh>
      </group>
      <group ref={wingR} position={[0.5, -0.2, 0]}>
        <mesh position={[0.08, -0.14, 0]} rotation={[0, 0, -0.35]} scale={[1, 1.7, 0.45]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <Toon color="#7C3AED" />
        </mesh>
      </group>
      {/* Panjalar */}
      {[-0.18, 0.18].map((x) => (
        <mesh key={`ft${x}`} position={[x, -0.86, 0.1]} scale={[1, 0.4, 1.3]}>
          <sphereGeometry args={[0.12, 14, 14]} />
          <Gloss color="#FBBF24" />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================
   🐧 PENGUIN — Typing ustoz
   ============================================================ */

export function Penguin({ moodRef }: { moodRef?: ReturnType<typeof useMoodSpring> }) {
  const mr = moodRef ?? useMoodSpring();
  return (
    <group>
      <mesh position={[0, -0.2, 0]} scale={[0.95, 1.22, 0.92]}>
        <sphereGeometry args={[0.52, 32, 32]} />
        <Toon color="#1E293B" />
      </mesh>
      <mesh position={[0, -0.3, 0.24]} scale={[0.72, 0.95, 0.48]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <Toon color="#F8FAFC" />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={`fc${x}`} position={[x, 0.16, 0.38]} scale={[1, 1.1, 0.5]}>
          <sphereGeometry args={[0.23, 20, 20]} />
          <Toon color="#F8FAFC" />
        </mesh>
      ))}
      <GlossyEyes x={0.15} y={0.22} z={0.4} s={0.9} iris="#0F172A" phase={3} moodRef={mr} />
      <mesh position={[0, 0.08, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.085, 0.24, 16]} />
        <Gloss color="#FB923C" />
      </mesh>
      <Mouth y={-0.06} z={0.44} r={0.07} color="#9A3412" moodRef={mr} />
      <Blush x={0.3} y={0} z={0.38} s={0.9} />
      <mesh position={[0, -0.16, 0]} rotation={[0.14, 0, 0]}>
        <torusGeometry args={[0.36, 0.08, 14, 28]} />
        <Toon color="#F472B6" />
      </mesh>
      <mesh position={[0.2, -0.36, 0.2]} rotation={[0.25, 0, 0.3]}>
        <boxGeometry args={[0.14, 0.34, 0.06]} />
        <Toon color="#F472B6" />
      </mesh>
      <PenguinWings moodRef={mr} />
      {[-0.2, 0.2].map((x) => (
        <mesh key={`ft${x}`} position={[x, -0.84, 0.14]} scale={[1, 0.4, 1.4]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <Toon color="#FB923C" />
        </mesh>
      ))}
    </group>
  );
}

function PenguinWings({ moodRef }: { moodRef: ReturnType<typeof useMoodSpring> }) {
  const l = useRef<Group>(null);
  const r = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = moodRef.current;
    const base = 0.4 + m.cheer * 0.9;
    const flap = Math.sin(t * (3.2 + m.cheer * 7) ) * (0.16 + m.cheer * 0.3);
    if (l.current) l.current.rotation.z = -base - Math.abs(flap);
    if (r.current) r.current.rotation.z = base + Math.abs(flap);
  });
  return (
    <>
      <group ref={l} position={[-0.48, -0.2, 0]}>
        <mesh position={[-0.1, -0.14, 0]} rotation={[0, 0, 0.35]} scale={[1, 1.75, 0.45]}>
          <sphereGeometry args={[0.15, 18, 18]} />
          <Toon color="#20304E" />
        </mesh>
      </group>
      <group ref={r} position={[0.48, -0.2, 0]}>
        <mesh position={[0.1, -0.14, 0]} rotation={[0, 0, -0.35]} scale={[1, 1.75, 0.45]}>
          <sphereGeometry args={[0.15, 18, 18]} />
          <Toon color="#20304E" />
        </mesh>
      </group>
    </>
  );
}

/* ============================================================
   Hero wrapperlari — Float bilan (HeroScene uchun)
   ============================================================ */

/** Hero sahnasidagi joylashuv prop'lari (HeroScene dan keladi). */
export interface HeroCharProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/** Hero qahramonlari ham buddy reaksiyasiga ega bo'lishi uchun umumiy wrapper. */
function MoodFloat({
  floatSpeed,
  rotationIntensity = 0.12,
  floatIntensity = 0.55,
  children,
}: {
  floatSpeed: number;
  rotationIntensity?: number;
  floatIntensity?: number;
  children: (moodRef: MoodRef) => React.ReactNode;
}) {
  const moodRef = useMoodSpring();
  return (
    <Float speed={floatSpeed} rotationIntensity={rotationIntensity} floatIntensity={floatIntensity}>
      <CheerRing />
      {children(moodRef)}
    </Float>
  );
}

export function HeroFox({ position, rotation, scale }: HeroCharProps) {
  return (
    <MoodFloat floatSpeed={2.2}>
      {(moodRef) => (
        <group position={position} rotation={rotation} scale={scale}>
          <Fox moodRef={moodRef} />
        </group>
      )}
    </MoodFloat>
  );
}
export function HeroPanda({ position, rotation, scale }: HeroCharProps) {
  return (
    <MoodFloat floatSpeed={2}>
      {(moodRef) => (
        <group position={position} rotation={rotation} scale={scale}>
          <Panda moodRef={moodRef} />
        </group>
      )}
    </MoodFloat>
  );
}
export function HeroCat({ position, rotation, scale }: HeroCharProps) {
  return (
    <MoodFloat floatSpeed={2.5}>
      {(moodRef) => (
        <group position={position} rotation={rotation} scale={scale}>
          <Cat moodRef={moodRef} />
        </group>
      )}
    </MoodFloat>
  );
}
export function HeroRobot({ position, rotation, scale }: HeroCharProps) {
  return (
    <MoodFloat floatSpeed={2.8} rotationIntensity={0.15} floatIntensity={0.9}>
      {(moodRef) => (
        <group position={position} rotation={rotation} scale={scale}>
          <TinyRobot moodRef={moodRef} />
        </group>
      )}
    </MoodFloat>
  );
}
export function HeroPenguin({ position, rotation, scale }: HeroCharProps) {
  return (
    <MoodFloat floatSpeed={2.1}>
      {(moodRef) => (
        <group position={position} rotation={rotation} scale={scale}>
          <Penguin moodRef={moodRef} />
        </group>
      )}
    </MoodFloat>
  );
}
