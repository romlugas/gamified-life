"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimationMixer, BackSide, BufferAttribute, Color, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  type Material, type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { DashboardDto } from "@/server/services/player";
import { areaPositions, crystalScale, seededRandom, shardCount } from "./layout";
import { watchPalette, type Palette } from "./palette";
import { avatarTierGroup, renderBudget } from "./scene-mode";

interface Props {
  dashboard: DashboardDto;
  reducedMotion: boolean;
  mobile: boolean;
}

/** The 3D dashboard scene (docs/design/3d-direction.md). Loaded lazily by `SceneHost`. */
export default function Scene3D({ dashboard, reducedMotion, mobile }: Props) {
  const budget = renderBudget(mobile);
  const [palette, setPalette] = useState<Palette | null>(null);
  useEffect(() => watchPalette(setPalette), []);
  if (!palette) return <div className="scene3d" aria-hidden="true" />;
  return (
    <div className="scene3d" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={budget.dpr}
        shadows={budget.shadows}
        camera={{ position: [0, 4.2, 9], fov: 40 }}
        gl={{ antialias: !mobile, powerPreference: "low-power" }}
      >
        <World dashboard={dashboard} palette={palette} reducedMotion={reducedMotion} />
        <Pacer fps={budget.fps} animate={!reducedMotion} />
      </Canvas>
    </div>
  );
}

/** Drives `frameloop="demand"`: invalidates at the fps cap while animating, never when hidden. */
function Pacer({ fps, animate }: { fps: number; animate: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    if (!animate) return;
    let timer: number | undefined;
    const start = () => {
      stop();
      timer = window.setInterval(invalidate, 1000 / fps);
    };
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [animate, fps, invalidate]);
  return null;
}

function World({ dashboard, palette, reducedMotion }: { dashboard: DashboardDto; palette: Palette; reducedMotion: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [palette, invalidate]);
  const rig = useRef<Group>(null);
  const positions = useMemo(() => areaPositions(dashboard.areas.length), [dashboard.areas.length]);

  useFrame(({ clock }) => {
    // Idle drift of +-8 degrees over 20 s; off with reduced motion (the loop is not even running).
    if (rig.current && !reducedMotion) rig.current.rotation.y = Math.sin((clock.elapsedTime / 20) * Math.PI * 2) * 0.14;
  });

  return (
    <>
      <color attach="background" args={[palette["sky-bottom"]]} />
      <fog attach="fog" args={[palette.fog, 16, 45]} />
      <hemisphereLight args={[palette["light-ambient"], palette["ground-edge"], 1.1]} />
      <directionalLight color={palette["light-key"]} intensity={2.2} position={[4, 8, 5]} />
      <Sky palette={palette} />
      <group ref={rig}>
        <Island palette={palette} radius={2.2} position={[0, 0, 0]} />
        <Avatar dashboard={dashboard} palette={palette} reducedMotion={reducedMotion} />
        <Brazier streak={dashboard.login.streak} palette={palette} />
        <GoldPile gold={dashboard.gold} palette={palette} />
        {dashboard.areas.slice(0, positions.length).map((area, i) => (
          <AreaCrystal key={area.id} area={area} position={positions[i]!} palette={palette} />
        ))}
      </group>
    </>
  );
}

function Sky({ palette }: { palette: Palette }) {
  const { geometry, material } = useMemo(() => {
    const geometry = new IcosahedronGeometry(60, 2);
    const pos = geometry.getAttribute("position");
    const colors = new Float32Array(pos.count * 3);
    const c = new Color();
    for (let i = 0; i < pos.count; i++) {
      c.copy(palette["sky-bottom"]).lerp(palette["sky-top"], Math.min(Math.max(pos.getY(i) / 60 + 0.3, 0), 1));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    const material = new MeshBasicMaterial({ side: BackSide, vertexColors: true, fog: false });
    return { geometry, material };
  }, [palette]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  return <mesh geometry={geometry} material={material} />;
}

function Island({ palette, radius, position }: { palette: Palette; radius: number; position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.15, 0]} scale={[1, 0.18, 1]}>
        <icosahedronGeometry args={[radius, 1]} />
        <meshStandardMaterial color={palette.ground} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, -radius * 0.7, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[radius * 0.85, radius * 1.1, 7]} />
        <meshStandardMaterial color={palette["ground-edge"]} flatShading roughness={0.9} />
      </mesh>
    </group>
  );
}

const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

function Avatar({ dashboard, palette, reducedMotion }: { dashboard: DashboardDto; palette: Palette; reducedMotion: boolean }) {
  const [model, setModel] = useState<Object3D | null>(null);
  const mixer = useRef<AnimationMixer | null>(null);
  const group = avatarTierGroup(dashboard.player.rank.tier);
  const { primaryColor, secondaryColor } = dashboard.avatar;

  useEffect(() => {
    let cancelled = false;
    let loaded: Object3D | null = null;
    gltfLoader.load(
      `/models/avatar-tier-${group}.glb`,
      (gltf) => {
        if (cancelled) return;
        loaded = gltf.scene;
        const clip = gltf.animations.find((a) => a.name === "idle");
        if (clip) {
          mixer.current = new AnimationMixer(gltf.scene);
          const action = mixer.current.clipAction(clip);
          action.setEffectiveTimeScale(reducedMotion ? 0.5 : 1).play();
          if (reducedMotion) action.setEffectiveWeight(0.5);
        }
        setModel(gltf.scene);
      },
      undefined,
      () => { /* A missing model leaves the island empty; the 2D list still shows everything. */ },
    );
    return () => {
      cancelled = true;
      mixer.current = null;
      loaded?.traverse((o) => {
        const mesh = o as Mesh;
        mesh.geometry?.dispose();
        ([] as Material[]).concat(mesh.material ?? []).forEach((m) => m.dispose());
      });
    };
  }, [group, reducedMotion]);

  // Recolour the three named slots; the colours come from the avatar and the theme.
  useEffect(() => {
    model?.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      ([] as Material[]).concat(mesh.material).forEach((m) => {
        const mat = m as MeshStandardMaterial;
        if (mat.name === "primary") mat.color.set(primaryColor);
        else if (mat.name === "secondary") mat.color.set(secondaryColor);
        else if (mat.name === "trim") mat.color.copy(palette["avatar-trim"]);
        else if (mat.name === "glow") mat.emissive.copy(palette["crystal-glow"]);
      });
    });
  }, [model, primaryColor, secondaryColor, palette]);

  useFrame((_, delta) => mixer.current?.update(delta));
  return model ? <primitive object={model} position={[0, 0, 0]} /> : null;
}

function Brazier({ streak, palette }: { streak: number; palette: Palette }) {
  const height = streak <= 0 ? 0 : streak < 3 ? 0.25 : streak < 7 ? 0.45 : 0.7;
  return (
    <group position={[1.1, 0, 0.6]}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.22, 0.14, 0.4, 6]} />
        <meshStandardMaterial color={palette["ground-edge"]} flatShading />
      </mesh>
      {height > 0 ? (
        <>
          <mesh position={[0, 0.4 + height / 2, 0]}>
            <coneGeometry args={[0.16, height, 5]} />
            <meshStandardMaterial color={palette.flame} emissive={palette.flame} emissiveIntensity={1.2} flatShading />
          </mesh>
          <mesh position={[0, 0.4 + height * 0.35, 0]}>
            <coneGeometry args={[0.08, height * 0.7, 5]} />
            <meshStandardMaterial color={palette["flame-core"]} emissive={palette["flame-core"]} emissiveIntensity={1.5} flatShading />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function GoldPile({ gold, palette }: { gold: number; palette: Palette }) {
  const stacks = [100, 500, 1000, 5000, 10000].filter((n) => gold >= n).length;
  const total = gold > 0 ? Math.max(stacks, 0) : 0;
  return (
    <group position={[-1, 0, 0.8]}>
      {Array.from({ length: total }, (_, i) => (
        <mesh key={i} position={[(i % 3) * 0.28, 0.08 + Math.floor(i / 3) * 0.16, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.12, 8]} />
          <meshStandardMaterial color={palette.gold} emissive={palette.gold} emissiveIntensity={0.3} flatShading />
        </mesh>
      ))}
    </group>
  );
}

type AreaProps = { area: DashboardDto["areas"][number]; position: [number, number]; palette: Palette };

function AreaCrystal({ area, position, palette }: AreaProps) {
  const scale = crystalScale(area.level);
  const shards = shardCount(area.level);
  const random = useMemo(() => seededRandom(area.id), [area.id]);
  const shape = useMemo(() => ({ squash: 0.9 + random() * 0.4, twist: random() * Math.PI, shards: Array.from({ length: 3 }, () => [random() * Math.PI * 2, 0.3 + random() * 0.25] as const) }), [random]);
  const bar = useMemo(() => new Color(area.barColor), [area.barColor]);
  const glow = useMemo(() => palette["crystal-glow"].clone().lerp(bar, 0.3), [palette, bar]);
  const islandR = 0.9 * scale * 1.1;
  const arc = Math.max(area.progress, 0.001) * Math.PI * 2;
  return (
    <group position={[position[0], 0, position[1]]}>
      <Island palette={palette} radius={islandR} position={[0, 0, 0]} />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[islandR * 0.95, islandR * 1.05, 32]} />
        <meshBasicMaterial color={palette["ground-edge"]} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <ringGeometry args={[islandR * 0.92, islandR * 1.08, 32, 1, 0, arc]} />
        <meshBasicMaterial color={bar} side={DoubleSide} />
      </mesh>
      <group position={[0, 0.9 * scale * shape.squash + 0.2, 0]} rotation={[0, shape.twist, 0]}>
        <mesh scale={[0.5 * scale, 0.9 * scale * shape.squash, 0.5 * scale]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={bar} emissive={glow} emissiveIntensity={0.15} flatShading transparent opacity={0.85} />
        </mesh>
        {/* Fills from the bottom with the EXP progress. */}
        <mesh position={[0, -0.9 * scale * shape.squash * (1 - area.progress) * 0.5, 0]} scale={[0.34 * scale, 0.9 * scale * shape.squash * Math.max(area.progress, 0.05), 0.34 * scale]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={palette["crystal-core"]} emissive={palette["crystal-core"]} emissiveIntensity={1.1} flatShading />
        </mesh>
      </group>
      {shape.shards.slice(0, shards).map(([angle, size], i) => (
        <mesh key={i} position={[Math.cos(angle) * islandR * 0.6, 0.25 * size * scale, Math.sin(angle) * islandR * 0.6]} scale={[0.15 * scale, size * scale * 0.6, 0.15 * scale]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={bar} emissive={glow} emissiveIntensity={0.4} flatShading />
        </mesh>
      ))}
    </group>
  );
}
