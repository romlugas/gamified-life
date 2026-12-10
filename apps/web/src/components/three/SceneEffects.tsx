"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, Color, DoubleSide, InstancedMesh, MathUtils, Object3D, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { EFFECT_MS, type SceneEffect } from "./effects";
import { dolly, phase, type FxState } from "./fx-state";
import type { Palette } from "./palette";

const MAX_PARTICLES = 96;
const AVATAR = new Vector3(0, 1, 0);
const GOLD_PILE = new Vector3(-1, 0.3, 0.8);
const BASE_CAMERA = { y: 4.2, z: 9 };
/** Scratch object for instance matrices; module level so the frame loop does not mutate hook values. */
const dummy = new Object3D();

interface Particle {
  start: number;
  dur: number;
  from: Vector3;
  to: Vector3;
  arc: number;
  size: number;
  color: Color;
}

interface Highlight { key: number; pos: [number, number, number]; color: Color; until: number }

interface Props {
  fx: FxState;
  palette: Palette;
  reducedMotion: boolean;
  fps: number;
  areas: { id: string; position: [number, number]; color: string }[];
}

/**
 * Plays the queued effects: sparkles, coins and motes in one instanced mesh, a light pillar and ground
 * ring for level-ups, a flash and camera dolly for rank-ups. With reduced motion every effect becomes a
 * static 1 s glow on its target: no particles, no camera move.
 */
export function SceneEffects({ fx, palette, reducedMotion, fps, areas }: Props) {
  const invalidate = useThree((s) => s.invalidate);
  const camera = useThree((s) => s.camera);
  const mesh = useRef<InstancedMesh>(null);
  const pillar = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const flash = useRef<Mesh>(null);
  const particles = useRef<Particle[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const counter = useRef(0);

  // Reduced motion stops the Pacer, so render only while an effect is queued or a highlight is showing,
  // and never while the tab is hidden. The ticker stops itself, then one last render clears the glow.
  const highlightUntil = useRef(0);
  useEffect(() => {
    if (!reducedMotion) return;
    let timer: number | undefined;
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };
    const tick = () => {
      const active = fx.pending || performance.now() < highlightUntil.current;
      if (document.hidden) { stop(); return; }
      if (!active) {
        stop();
        setHighlights([]);
      }
      invalidate();
    };
    const wake = () => {
      if (timer !== undefined || document.hidden) return;
      timer = window.setInterval(tick, 1000 / fps);
      invalidate();
    };
    fx.setWakeListener(wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      fx.setWakeListener(undefined);
      document.removeEventListener("visibilitychange", wake);
      stop();
    };
  }, [reducedMotion, fps, fx, invalidate]);

  const areaMap = useMemo(() => new Map(areas.map((a) => [a.id, a])), [areas]);

  const spawn = (effects: SceneEffect[], now: number) => {
    const list = particles.current;
    const add = (p: Omit<Particle, "start">) => { if (list.length < MAX_PARTICLES) list.push({ ...p, start: now }); };
    const burst = palette.burst;
    for (const e of effects) {
      const target = e.kind === "player-level-up" || e.kind === "rank-up" ? AVATAR : null;
      if (reducedMotion) {
        const area = "areaId" in e && e.areaId ? areaMap.get(e.areaId) : undefined;
        const pos: [number, number, number] = e.kind === "gold" ? [GOLD_PILE.x, 0.05, GOLD_PILE.z]
          : e.kind === "streak-flare" || e.kind === "streak-lost" ? [1.1, 0.05, 0.6]
          : area ? [area.position[0], 0.05, area.position[1]] : [0, 0.05, 0];
        const color = e.kind === "gold" ? palette.gold : e.kind === "streak-flare" ? palette.flame : area ? new Color(area.color) : burst;
        counter.current += 1;
        highlightUntil.current = Math.max(highlightUntil.current, now + 1000);
        setHighlights((h) => [...h.filter((x) => x.until > now), { key: counter.current, pos, color, until: now + 1000 }]);
        continue;
      }
      if (target) {
        const n = e.kind === "player-level-up" ? 40 : 24;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = 0.2 + Math.random() * 0.5;
          const from = new Vector3(Math.cos(a) * r, 0.1, Math.sin(a) * r);
          add({ dur: 900 + Math.random() * 300, from, to: from.clone().setY(1.8 + Math.random() * 1.2), arc: 0, size: 0.06, color: burst });
        }
      } else if (e.kind === "area-level-up") {
        const area = areaMap.get(e.areaId);
        if (!area) continue;
        const c = new Color(area.color);
        for (let i = 0; i < 20; i++) {
          const a = Math.random() * Math.PI * 2;
          const from = new Vector3(area.position[0] + Math.cos(a) * 0.3, 0.6, area.position[1] + Math.sin(a) * 0.3);
          add({ dur: 800 + Math.random() * 200, from, to: from.clone().add(new Vector3(0, 1.2 + Math.random(), 0)), arc: 0, size: 0.05, color: c });
        }
      } else if (e.kind === "exp" && e.areaId) {
        const area = areaMap.get(e.areaId);
        if (!area) continue;
        const c = new Color(area.color);
        for (let i = 0; i < 6 + Math.min(4, Math.floor(e.amount / 20)); i++) {
          add({ dur: 700 + Math.random() * 100, from: new Vector3(area.position[0], 1.2, area.position[1]), to: AVATAR.clone().add(new Vector3((Math.random() - 0.5) * 0.4, Math.random() * 0.4, 0)), arc: 0.8 + Math.random() * 0.5, size: 0.05, color: c });
        }
      } else if (e.kind === "gold") {
        const area = e.areaId ? areaMap.get(e.areaId) : undefined;
        const from = area ? new Vector3(area.position[0], 1, area.position[1]) : AVATAR.clone().setY(2);
        for (let i = 0; i < e.coins; i++) {
          add({ dur: 800 + i * 6, from: from.clone().add(new Vector3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4)), to: GOLD_PILE.clone(), arc: 1 + Math.random() * 0.6, size: 0.09, color: palette.gold });
        }
      }
    }
  };

  useFrame(() => {
    const now = performance.now();
    const due = fx.due(now);
    if (due.length > 0) spawn(due, now);

    const m = mesh.current;
    if (m) {
      const list = particles.current;
      let n = 0;
      for (let i = list.length - 1; i >= 0; i--) if (now - list[i]!.start >= list[i]!.dur) list.splice(i, 1);
      for (const p of list) {
        const t = (now - p.start) / p.dur;
        dummy.position.lerpVectors(p.from, p.to, MathUtils.smoothstep(t, 0, 1));
        dummy.position.y += Math.sin(Math.PI * t) * p.arc;
        dummy.scale.setScalar(p.size * (1 - t * t));
        dummy.rotation.y = t * 6;
        dummy.updateMatrix();
        m.setMatrixAt(n, dummy.matrix);
        m.setColorAt(n, p.color);
        n++;
      }
      m.count = n;
      m.visible = n > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }

    if (reducedMotion) return;
    const level = phase(fx.playerLevelAt, EFFECT_MS["player-level-up"], now);
    const rank = phase(fx.rankAt, EFFECT_MS["rank-up"], now);
    const lift = level ?? rank;
    if (pillar.current) {
      pillar.current.visible = lift !== null;
      if (lift !== null) {
        pillar.current.scale.set(1 + lift * 0.4, 1, 1 + lift * 0.4);
        (pillar.current.material as MeshBasicMaterial).opacity = 0.55 * (1 - lift);
      }
    }
    if (ring.current) {
      ring.current.visible = lift !== null;
      if (lift !== null) {
        ring.current.scale.setScalar(0.5 + lift * 3.5);
        (ring.current.material as MeshBasicMaterial).opacity = 0.7 * (1 - lift);
      }
    }
    if (flash.current) {
      // White flash while the avatar model may swap (design 5.1): peak at 0.6 s into the rank-up.
      flash.current.visible = rank !== null && rank > 0.2 && rank < 0.5;
      if (flash.current.visible) (flash.current.material as MeshBasicMaterial).opacity = 0.6 * (1 - Math.abs(rank! - 0.35) / 0.15);
    }
    const d = dolly(rank);
    camera.position.set(0, BASE_CAMERA.y - 1.2 * d, BASE_CAMERA.z - 3 * d);
    camera.lookAt(0, d * 0.8, 0);
  });

  return (
    <>
      <instancedMesh ref={mesh} args={[undefined, undefined, MAX_PARTICLES]} frustumCulled={false} visible={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <mesh ref={pillar} position={[0, 1.6, 0]} visible={false}>
        <cylinderGeometry args={[0.45, 0.45, 3.2, 16, 1, true]} />
        <meshBasicMaterial color={palette.burst} transparent opacity={0} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh ref={ring} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.9, 1, 40]} />
        <meshBasicMaterial color={palette.burst} transparent opacity={0} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh ref={flash} position={[0, 1, 0]} visible={false}>
        <sphereGeometry args={[1.4, 16, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      {highlights.map((h) => (
        <mesh key={h.key} position={h.pos} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.9, 32]} />
          <meshBasicMaterial color={h.color} transparent opacity={0.6} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
        </mesh>
      ))}
    </>
  );
}
