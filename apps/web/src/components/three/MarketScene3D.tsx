"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimationClip, AnimationMixer, Color, LoopOnce, MeshStandardMaterial, Vector3,
  type Group, type Material, type Mesh, type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { MarketItemDto } from "@/server/services/market";
import { CLICK_SLOP_PX, clampPan, panLimit, sortStalls, stallPositions, stallState, type StallState } from "./market-layout";
import { Pacer } from "./Pacer";
import type { Palette } from "./palette";
import { renderBudget } from "./scene-mode";
import { usePalette } from "./use-palette";

export interface StallLabel {
  /** Text on the sign board. */
  name: string;
  /** Price tag, or the missing-gold line for a locked stall. */
  note: string;
}

interface Props {
  items: MarketItemDto[];
  gold: number;
  labels: Record<string, StallLabel>;
  reducedMotion: boolean;
  mobile: boolean;
  onSelect: (item: MarketItemDto) => void;
  /** The model could not be loaded: the host hides the scene and keeps the 2D list. */
  onUnavailable: () => void;
}

interface StallModel {
  scene: Object3D;
  clips: AnimationClip[];
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
let stallPromise: Promise<StallModel> | undefined;

/** One file, loaded once and cloned per stall (20 KB). A failure is not cached, so a retry can succeed. */
function loadStall(): Promise<StallModel> {
  stallPromise ??= loader.loadAsync("/models/market-stall.glb").then(
    (gltf) => ({ scene: gltf.scene, clips: gltf.animations }),
    (error: unknown) => {
      stallPromise = undefined;
      throw error;
    },
  );
  return stallPromise;
}

const CAMERA_DISTANCE = 7.5;
const FOV = 40;
const TARGET_Y = 1.15;
/** Anchors in the stall's own space (from docs/design/3d-src/stall.mjs). */
const SIGN_ANCHOR = new Vector3(0, 2.28, 0.7);
const PRICE_ANCHOR = new Vector3(0, 0.55, 0.62);

/** The 3D Marketplace: a street of stalls, one per item (docs/design/3d-direction.md section 6). Loaded lazily. */
export default function MarketScene3D({ items, gold, labels, reducedMotion, mobile, onSelect, onUnavailable }: Props) {
  const budget = renderBudget(mobile);
  const palette = usePalette(reducedMotion);
  const [model, setModel] = useState<StallModel | null>(null);
  const stalls = useMemo(() => sortStalls(items), [items]);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const unavailable = useRef(onUnavailable);
  useEffect(() => { unavailable.current = onUnavailable; });

  useEffect(() => {
    let cancelled = false;
    loadStall().then(
      (m) => { if (!cancelled) setModel(m); },
      () => { if (!cancelled) unavailable.current(); },
    );
    return () => { cancelled = true; };
  }, []);

  if (!palette || !model) return <div className="scene3d market3d" aria-hidden="true" />;
  return (
    <div className="scene3d market3d" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={budget.dpr}
        shadows={budget.shadows}
        camera={{ position: [0, 2.6, CAMERA_DISTANCE], fov: FOV }}
        gl={{ antialias: !mobile, powerPreference: "low-power" }}
      >
        <Street
          model={model}
          stalls={stalls}
          gold={gold}
          palette={palette}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
          labelRefs={labelRefs}
        />
        <Pacer fps={budget.fps} animate={!reducedMotion} />
      </Canvas>
      {/* Crisp HTML text, positioned from the projected anchors each frame (no web font in the canvas). */}
      <div className="market3d__labels">
        {stalls.map((item, i) => {
          const label = labels[item.id];
          const state = stallState(item, gold, item.price);
          return (
            <div key={item.id} className="market3d__label" data-state={state} ref={(el) => { labelRefs.current[i] = el; }}>
              <span className="market3d__name">{label?.name ?? item.name}</span>
              <span className="market3d__note">{label?.note ?? ""}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface StreetProps {
  model: StallModel;
  stalls: MarketItemDto[];
  gold: number;
  palette: Palette;
  reducedMotion: boolean;
  onSelect: (item: MarketItemDto) => void;
  labelRefs: React.RefObject<(HTMLDivElement | null)[]>;
}

function Street({ model, stalls, gold, palette, reducedMotion, onSelect, labelRefs }: StreetProps) {
  const positions = useMemo(() => stallPositions(stalls.length), [stalls.length]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [palette, gold, stalls, invalidate]);
  // The CSS variable changes with the theme, which is exactly when `palette` changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const accent = useMemo(() => readAccent(), [palette]);
  const root = useRef<Group>(null);

  return (
    <>
      <color attach="background" args={[palette["sky-bottom"]]} />
      <fog attach="fog" args={[palette.fog, 14, 40]} />
      <hemisphereLight args={[palette["light-ambient"], palette["ground-edge"], 1.1]} />
      <directionalLight color={palette["light-key"]} intensity={2.2} position={[4, 8, 6]} />
      <mesh position={[0, -0.02, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 30]} />
        <meshStandardMaterial color={palette.ground} flatShading roughness={0.9} />
      </mesh>
      <group ref={root}>
        {stalls.map((item, i) => (
          <Stall
            key={item.id}
            item={item}
            state={stallState(item, gold, item.price)}
            position={positions[i]!}
            model={model}
            palette={palette}
            accent={accent}
            reducedMotion={reducedMotion}
            onSelect={onSelect}
          />
        ))}
      </group>
      <CameraRig count={stalls.length} reducedMotion={reducedMotion} />
      <LabelProjector stalls={stalls} positions={positions} labelRefs={labelRefs} />
    </>
  );
}

/** Theme accent for the awnings (the awning is the only accent-coloured part of the stall). */
function readAccent(): Color {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
  return new Color(value || "#808080");
}

interface StallProps {
  item: MarketItemDto;
  state: StallState;
  position: { x: number; z: number; yaw: number };
  model: StallModel;
  palette: Palette;
  accent: Color;
  reducedMotion: boolean;
  onSelect: (item: MarketItemDto) => void;
}

function Stall({ item, state, position, model, palette, accent, reducedMotion, onSelect }: StallProps) {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const plate = useRef<Mesh>(null);
  const mixer = useRef<AnimationMixer | null>(null);
  const previous = useRef<StallState>(state);
  const [hover, setHover] = useState(false);

  // A fresh clone per state/theme: materials are cloned, so recolouring one stall never touches another.
  const built = useMemo(() => {
    const clone = model.scene.clone(true);
    const owned: Material[] = [];
    const locked = new MeshStandardMaterial({ color: palette["stall-locked"], flatShading: true, roughness: 0.9 });
    owned.push(locked);
    const lockNodes: Object3D[] = [];
    clone.traverse((o) => {
      if (o.name === "lock") lockNodes.push(o);
    });
    const underLock = (o: Object3D) => lockNodes.some((n) => { let p: Object3D | null = o; while (p) { if (p === n) return true; p = p.parent; } return false; });
    clone.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      if (state === "locked" && !underLock(mesh)) {
        mesh.material = locked;
        return;
      }
      const mats = ([] as Material[]).concat(mesh.material).map((m) => {
        const copy = m.clone() as MeshStandardMaterial;
        if (copy.name === "awning") copy.color.copy(accent);
        owned.push(copy);
        return copy;
      });
      mesh.material = Array.isArray(mesh.material) ? mats : mats[0]!;
    });
    const named = (name: string) => clone.getObjectByName(name);
    named("awning-round")?.removeFromParent();
    const lock = named("lock");
    if (lock) lock.visible = state === "locked";
    const shutter = named("shutter");
    if (shutter) shutter.visible = state === "purchased";
    return { clone, owned };
  }, [model, state, palette, accent]);

  useEffect(() => () => { built.owned.forEach((m) => m.dispose()); }, [built]);

  // `shutter-close` plays once when the item is bought while the street is open; otherwise the shutter just shows.
  useEffect(() => {
    const was = previous.current;
    previous.current = state;
    if (state !== "purchased") { mixer.current = null; return; }
    const clip = model.clips.find((c) => c.name === "shutter-close");
    if (!clip) return;
    mixer.current = new AnimationMixer(built.clone);
    const action = mixer.current.clipAction(clip);
    action.setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    if (reducedMotion || was === "purchased") mixer.current.setTime(clip.duration);
    invalidate();
  }, [built, state, model, reducedMotion, invalidate]);

  // Hover glow on affordable stalls (emissive scene.crystal-glow).
  useEffect(() => {
    const glow = hover && state === "available";
    built.owned.forEach((m) => {
      const mat = m as MeshStandardMaterial;
      if (!mat.emissive) return;
      mat.emissive.copy(glow ? palette["crystal-glow"] : new Color(0, 0, 0));
      mat.emissiveIntensity = glow ? 0.35 : 0;
    });
    invalidate();
  }, [hover, state, built, palette, invalidate]);

  useEffect(() => () => { gl.domElement.style.cursor = ""; }, [gl]);

  useFrame(({ clock }, delta) => {
    mixer.current?.update(delta);
    if (plate.current) {
      const bob = state === "available" && !reducedMotion;
      plate.current.position.y = 1.3 + (bob ? Math.sin(clock.elapsedTime * 2) * 0.05 : 0);
      if (bob) plate.current.rotation.y += delta * 0.8;
    }
  });

  const interactive = (e: ThreeEvent<PointerEvent>, over: boolean) => {
    e.stopPropagation();
    setHover(over);
    (e.nativeEvent.target as HTMLElement).style.cursor = over ? "pointer" : "";
  };

  return (
    <group
      position={[position.x, 0, position.z]}
      rotation={[0, position.yaw, 0]}
      onPointerOver={(e) => interactive(e, true)}
      onPointerOut={(e) => interactive(e, false)}
      onClick={(e) => {
        // r3f reports the pixels travelled between down and up: a drag along the street is not a click.
        if (e.delta > CLICK_SLOP_PX) return;
        e.stopPropagation();
        onSelect(item);
      }}
    >
      <primitive object={built.clone} />
      <mesh ref={plate} position={[0, 1.3, 0.12]} scale={[0.22, 0.22, 0.06]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={state === "locked" ? palette["stall-locked"] : palette.gold}
          emissive={state === "locked" ? palette["stall-locked"] : palette.gold}
          emissiveIntensity={state === "locked" ? 0 : 0.3}
          flatShading
        />
      </mesh>
    </group>
  );
}

/** Slides the camera along the street towards `target`, clamped to the street's ends. Drag, swipe and wheel move it. */
function CameraRig({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const { camera, gl, invalidate, size } = useThree();
  const target = useRef(0);
  const shown = useRef(0);
  const aspect = size.width / Math.max(size.height, 1);
  const halfWidth = Math.tan((FOV * Math.PI) / 360) * CAMERA_DISTANCE * aspect;
  const limit = panLimit(count, halfWidth);
  const worldPerPixel = (2 * halfWidth) / Math.max(size.width, 1);

  useEffect(() => {
    target.current = clampPan(target.current, limit);
    invalidate();
  }, [limit, invalidate]);

  useEffect(() => {
    const el = gl.domElement;
    let last: number | null = null;
    const move = (dx: number) => {
      target.current = clampPan(target.current - dx * worldPerPixel, limit);
      invalidate();
    };
    const down = (e: PointerEvent) => { last = e.clientX; };
    const drag = (e: PointerEvent) => {
      if (last === null) return;
      move(e.clientX - last);
      last = e.clientX;
    };
    const up = () => { last = null; };
    const wheel = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (dx === 0) return; // plain vertical wheel keeps scrolling the page
      e.preventDefault();
      move(-dx);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl, invalidate, limit, worldPerPixel]);

  useFrame(() => {
    const diff = target.current - shown.current;
    shown.current = reducedMotion || Math.abs(diff) < 0.002 ? target.current : shown.current + diff * 0.2;
    camera.position.set(shown.current, 2.6, CAMERA_DISTANCE);
    camera.lookAt(shown.current, TARGET_Y, 0);
    if (shown.current !== target.current) invalidate();
  });
  return null;
}

/** Moves the HTML labels to the projected anchors. Runs after the camera moved, on every rendered frame. */
function LabelProjector({ stalls, positions, labelRefs }: { stalls: MarketItemDto[]; positions: { x: number; z: number; yaw: number }[]; labelRefs: React.RefObject<(HTMLDivElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new Vector3(), []);
  useFrame(() => {
    stalls.forEach((_, i) => {
      const el = labelRefs.current[i];
      const p = positions[i];
      if (!el || !p) return;
      const place = (anchor: Vector3, node: HTMLElement | null) => {
        if (!node) return;
        const cos = Math.cos(p.yaw);
        const sin = Math.sin(p.yaw);
        v.set(p.x + anchor.x * cos + anchor.z * sin, anchor.y, p.z - anchor.x * sin + anchor.z * cos).project(camera);
        const visible = v.z < 1 && Math.abs(v.x) < 1.3;
        node.style.visibility = visible ? "visible" : "hidden";
        node.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
      };
      place(SIGN_ANCHOR, el.firstElementChild as HTMLElement | null);
      place(PRICE_ANCHOR, el.lastElementChild as HTMLElement | null);
    });
  });
  return null;
}
