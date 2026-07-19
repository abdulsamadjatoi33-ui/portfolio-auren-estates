"use client";

import { Line } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Locale } from "@/lib/i18n";

type AtlasProps = { progress: MutableRefObject<number>; locale: Locale };
type AtlasSceneProps = AtlasProps & { mobile: boolean };

const RED = "#ef3340";
const RED_DARK = "#8f1725";
const GREEN = "#19d486";
const GREEN_DARK = "#087c53";
const BONE = "#f7fff9";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const range = (value: number, start: number, end: number) => clamp((value - start) / (end - start));

function tube(points: THREE.Vector3[]) {
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.45);
}

function vascularPath(side: number, destination: "arm" | "leg") {
  const points = destination === "arm"
    ? [[0, 0.76, 0.32], [side * 0.38, 0.92, 0.3], [side * 0.82, 0.72, 0.25], [side * 1.16, 0.15, 0.18], [side * 1.28, -0.48, 0.12]]
    : [[0, 0.6, 0.3], [side * 0.14, 0.05, 0.27], [side * 0.34, -0.72, 0.2], [side * 0.43, -1.62, 0.12], [side * 0.46, -2.7, 0.04]];
  return tube(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
}

function neuralPath(seed: number) {
  const points = Array.from({ length: 20 }, (_, index) => {
    const t = index / 19;
    const angle = seed + t * Math.PI * 1.65;
    return new THREE.Vector3(
      Math.cos(angle) * (0.06 + t * 0.5),
      2.35 + Math.sin(angle * 1.2) * (0.06 + t * 0.3),
      0.08 + Math.sin(angle) * (0.05 + t * 0.32),
    );
  });
  return points;
}

function bodyWidth(y: number) {
  if (y > 1.82) return 0.43;
  if (y > 1.45) return 0.24;
  if (y > 0.55) return 0.9 - Math.abs(y - 0.86) * 0.22;
  if (y > -0.55) return 0.72;
  return 0.5 - Math.min(0.18, Math.abs(y + 1.8) * 0.04);
}

function DigestiveCoil({ materialRef }: { materialRef: (material: THREE.MeshStandardMaterial | null) => void }) {
  const curve = useMemo(() => {
    const points = Array.from({ length: 70 }, (_, index) => {
      const t = index / 69;
      const angle = t * Math.PI * 8;
      return new THREE.Vector3(Math.sin(angle) * (0.28 + t * 0.08), -0.32 - t * 0.58, 0.42 + Math.cos(angle) * 0.08);
    });
    return tube(points);
  }, []);

  return (
    <mesh>
      <tubeGeometry args={[curve, 120, 0.035, 8, false]} />
      <meshStandardMaterial ref={materialRef} color="#ffd5bd" emissive={RED_DARK} emissiveIntensity={1.2} transparent opacity={0} roughness={0.38} />
    </mesh>
  );
}

function AnatomicalAtlas({ progress, locale, mobile }: AtlasSceneProps) {
  const root = useRef<THREE.Group>(null);
  const helix = useRef<THREE.Group>(null);
  const heart = useRef<THREE.Group>(null);
  const lungs = useRef<THREE.Group>(null);
  const brain = useRef<THREE.Group>(null);
  const liver = useRef<THREE.Group>(null);
  const kidneys = useRef<THREE.Group>(null);
  const scans = useRef<THREE.Group>(null);
  const particles = useRef<THREE.Points>(null);
  const bodyMaterials = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const boneMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const heartMaterials = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const lungMaterials = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const brainMaterials = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const metabolicMaterials = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const vesselMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const helixMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const scanMaterials = useRef<THREE.MeshBasicMaterial[]>([]);
  const digestiveMaterial = useRef<THREE.MeshStandardMaterial | null>(null);
  const pointer = useRef(new THREE.Vector2());
  const pointerTarget = useRef(new THREE.Vector2());
  const smoothed = useRef(0);
  const direction = locale === "ar" ? -1 : 1;

  const helixGeometry = useMemo(() => {
    const first: THREE.Vector3[] = [];
    const second: THREE.Vector3[] = [];
    for (let index = 0; index < 96; index += 1) {
      const t = index / 95;
      const y = -3.15 + t * 6.3;
      const taper = 0.84 + Math.sin(t * Math.PI) * 0.34;
      const angle = t * Math.PI * 7.25;
      first.push(new THREE.Vector3(Math.sin(angle) * taper, y, Math.cos(angle) * taper));
      second.push(new THREE.Vector3(Math.sin(angle + Math.PI) * taper, y, Math.cos(angle + Math.PI) * taper));
    }
    return { first, second, firstCurve: tube(first), secondCurve: tube(second) };
  }, []);

  const centralVessels = useMemo(() => [
    tube([new THREE.Vector3(-0.08, 0.72, 0.36), new THREE.Vector3(0.02, 0.22, 0.34), new THREE.Vector3(-0.02, -0.52, 0.28), new THREE.Vector3(0.02, -1.3, 0.18)]),
    tube([new THREE.Vector3(0.1, 0.76, 0.31), new THREE.Vector3(0.2, 1.22, 0.24), new THREE.Vector3(0.09, 1.78, 0.15), new THREE.Vector3(0.03, 2.12, 0.08)]),
    vascularPath(-1, "arm"), vascularPath(1, "arm"), vascularPath(-1, "leg"), vascularPath(1, "leg"),
  ], []);

  const neuralCurves = useMemo(() => Array.from({ length: 13 }, (_, index) => neuralPath(index * 0.48)), []);

  const cellPositions = useMemo(() => {
    const count = 1100;
    const data = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const h1 = ((index * 73) % 997) / 997;
      const h2 = ((index * 191) % 991) / 991;
      const h3 = ((index * 347) % 983) / 983;
      const y = -3 + h1 * 5.85;
      const width = bodyWidth(y);
      data[index * 3] = (h2 - 0.5) * width * 2.1;
      data[index * 3 + 1] = y;
      data[index * 3 + 2] = (h3 - 0.5) * Math.max(0.24, width * 0.68);
    }
    return data;
  }, []);

  const torsoProfile = useMemo(() => [
    new THREE.Vector2(0.34, -1.08),
    new THREE.Vector2(0.61, -0.93),
    new THREE.Vector2(0.7, -0.55),
    new THREE.Vector2(0.61, -0.08),
    new THREE.Vector2(0.7, 0.48),
    new THREE.Vector2(0.92, 0.82),
    new THREE.Vector2(0.73, 1.04),
    new THREE.Vector2(0.3, 1.1),
  ], []);

  const pelvisProfile = useMemo(() => [
    new THREE.Vector2(0.35, -0.42),
    new THREE.Vector2(0.62, -0.3),
    new THREE.Vector2(0.74, 0.02),
    new THREE.Vector2(0.68, 0.3),
    new THREE.Vector2(0.5, 0.43),
  ], []);

  useEffect(() => {
    const move = (event: PointerEvent) => pointerTarget.current.set(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ camera, clock }, delta) => {
    if (!root.current || !helix.current || !heart.current || !lungs.current || !brain.current || !liver.current || !kidneys.current || !scans.current) return;

    smoothed.current = THREE.MathUtils.damp(smoothed.current, progress.current, 3.2, delta);
    pointer.current.lerp(pointerTarget.current, 1 - Math.exp(-delta * 3.4));
    const p = smoothed.current;
    const materialize = range(p, 0, 0.13);
    const cardio = range(p, 0.12, 0.28);
    const neural = range(p, 0.3, 0.46);
    const metabolic = range(p, 0.46, 0.62);
    const explode = range(p, 0.62, 0.82);
    const resolve = range(p, 0.85, 1);
    const beat = Math.pow((Math.sin(clock.elapsedTime * 4.2) + 1) * 0.5, 7);

    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, direction * (-0.2 + p * 0.52 + explode * 0.58) + pointer.current.x * 0.28, 3, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, pointer.current.y * 0.12 - explode * 0.05, 3, delta);
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, (mobile ? 1.42 : -0.02) + Math.sin(p * Math.PI * 2) * 0.08, 3, delta);
    const rootScale = (mobile ? 0.43 : 0.84) + materialize * (mobile ? 0.08 : 0.12) - resolve * 0.16;
    root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, rootScale, 3, delta));

    bodyMaterials.current.forEach((material) => {
      material.opacity = 0.05 + materialize * 0.22 - explode * 0.05 - resolve * 0.08;
      material.emissiveIntensity = 0.16 + cardio * 0.2 + neural * 0.2;
    });
    boneMaterials.current.forEach((material) => {
      material.opacity = 0.05 + materialize * 0.08 + explode * 0.52 - resolve * 0.3;
      material.emissiveIntensity = 0.18 + explode * 1.6;
    });

    const cardioOpacity = clamp(cardio * 0.94 - resolve * 0.52);
    heartMaterials.current.forEach((material) => { material.opacity = cardioOpacity; material.emissiveIntensity = 1.8 + beat * 4 + explode * 1.4; });
    lungMaterials.current.forEach((material) => { material.opacity = cardioOpacity * 0.82; material.emissiveIntensity = 0.55 + cardio * 1.2; });
    vesselMaterials.current.forEach((material, index) => {
      material.opacity = cardioOpacity * (index < 2 ? 0.95 : 0.68);
      material.emissiveIntensity = 1.2 + beat * 2.8;
    });
    const neuralOpacity = clamp(neural * 0.92 - resolve * 0.48);
    brainMaterials.current.forEach((material) => { material.opacity = neuralOpacity; material.emissiveIntensity = 1 + neural * 2.8; });
    const metabolicOpacity = clamp(metabolic * 0.94 - resolve * 0.5);
    metabolicMaterials.current.forEach((material) => { material.opacity = metabolicOpacity; material.emissiveIntensity = 0.8 + metabolic * 1.8; });
    if (digestiveMaterial.current) {
      digestiveMaterial.current.opacity = metabolicOpacity * 0.9;
      digestiveMaterial.current.emissiveIntensity = 0.8 + metabolic * 1.7;
    }

    heart.current.scale.setScalar(0.92 + beat * 0.14 + explode * 0.1);
    lungs.current.scale.set(1 + Math.sin(clock.elapsedTime * 1.25) * 0.025, 1 + Math.sin(clock.elapsedTime * 1.25) * 0.055, 1);
    brain.current.rotation.y = clock.elapsedTime * 0.08 * direction;

    heart.current.position.lerpVectors(new THREE.Vector3(-0.1, 0.72, 0.38), new THREE.Vector3(-1.55, 0.9, 0.78), explode);
    lungs.current.position.lerpVectors(new THREE.Vector3(0, 0.85, 0.16), new THREE.Vector3(0.35, 1.35, 0.56), explode);
    brain.current.position.lerpVectors(new THREE.Vector3(0, 2.25, 0), new THREE.Vector3(0.1, 3.05, 0.75), explode);
    liver.current.position.lerpVectors(new THREE.Vector3(0.24, -0.05, 0.29), new THREE.Vector3(1.55, -0.12, 0.78), explode);
    kidneys.current.position.lerpVectors(new THREE.Vector3(0, -0.48, 0.25), new THREE.Vector3(-0.92, -1.15, 0.72), explode);

    helix.current.rotation.y = clock.elapsedTime * (0.08 + p * 0.16) * direction + p * 1.8;
    helix.current.rotation.z = Math.sin(p * Math.PI) * 0.08;
    const helixScale = 1.1 - cardio * 0.16 + explode * 0.32 + resolve * 0.55;
    helix.current.scale.setScalar(helixScale);
    helixMaterials.current.forEach((material, index) => {
      material.opacity = 0.12 + materialize * 0.28 + p * 0.16 - resolve * 0.3;
      material.emissiveIntensity = 1.25 + p * 2.8 + (index % 2 ? neural : cardio) * 2.2;
    });

    scans.current.visible = explode > 0.01;
    scans.current.rotation.y = clock.elapsedTime * 0.12 * direction + explode * 0.6;
    scanMaterials.current.forEach((material, index) => {
      material.opacity = explode * (0.12 + (index % 3) * 0.045) - resolve * 0.1;
    });

    if (particles.current) {
      particles.current.rotation.y = clock.elapsedTime * 0.025 * direction + p * 0.7;
      const material = particles.current.material as THREE.PointsMaterial;
      material.opacity = 0.1 + materialize * 0.25 + resolve * 0.38;
      material.size = 0.018 + resolve * 0.04;
      particles.current.scale.setScalar(1 + resolve * 1.25);
    }

    const cameraX = direction * (0.05 + neural * 0.65 + explode * 1.15) + pointer.current.x * 0.32;
    const cameraY = 0.05 + cardio * 0.38 + neural * 0.9 - metabolic * 0.65 + explode * 0.08 - pointer.current.y * 0.16;
    const cameraZ = 9.7 - cardio * 1.55 - neural * 0.25 + metabolic * 0.2 + explode * 1.8;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraX, 2.7, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraY, 2.7, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraZ, 2.7, delta);
    camera.lookAt(0, 0.08 + neural * 0.55, 0);
  });

  const shellMaterial = (index: number) => (
    <meshPhysicalMaterial
      ref={(material) => { if (material) bodyMaterials.current[index] = material; }}
      color="#edf7f1"
      emissive="#5a8b73"
      emissiveIntensity={0.1}
      roughness={0.12}
      metalness={0.02}
      transmission={0.88}
      thickness={1.25}
      clearcoat={1}
      clearcoatRoughness={0.08}
      transparent
      opacity={0}
      side={THREE.DoubleSide}
      depthWrite={false}
    />
  );

  return (
    <group ref={root}>
      <group>
        {/* Cranial shell, jaw and cervical structure */}
        <mesh position={[0, 2.34, 0]} scale={[0.49, 0.59, 0.52]}><sphereGeometry args={[0.72, 64, 64]} />{shellMaterial(0)}</mesh>
        <mesh position={[0, 1.98, 0.03]} scale={[0.34, 0.24, 0.38]}><sphereGeometry args={[0.72, 40, 40]} />{shellMaterial(1)}</mesh>
        <mesh position={[0, 1.73, -0.01]} scale={[0.24, 0.34, 0.25]}><cylinderGeometry args={[0.48, 0.58, 1, 40]} />{shellMaterial(2)}</mesh>

        {/* A tapered thorax and articulated pelvic shell replace the former blocky capsules. */}
        <mesh position={[0, 0.73, 0]} scale={[1, 1, 0.58]}><latheGeometry args={[torsoProfile, 64]} />{shellMaterial(3)}</mesh>
        <mesh position={[0, -0.49, 0]} scale={[1, 1, 0.62]}><latheGeometry args={[pelvisProfile, 56]} />{shellMaterial(4)}</mesh>

        {/* Left arm: deltoid, upper arm, elbow, forearm and hand. */}
        <mesh position={[-0.86, 1.29, 0]} scale={[0.34, 0.38, 0.34]}><sphereGeometry args={[0.75, 36, 36]} />{shellMaterial(5)}</mesh>
        <mesh position={[-1.05, 0.73, 0]} rotation={[0, 0, -0.12]} scale={[0.27, 0.72, 0.28]}><capsuleGeometry args={[0.43, 0.76, 12, 36]} />{shellMaterial(6)}</mesh>
        <mesh position={[-1.17, 0.06, 0]} scale={[0.22, 0.24, 0.23]}><sphereGeometry args={[0.72, 32, 32]} />{shellMaterial(7)}</mesh>
        <mesh position={[-1.24, -0.46, 0.01]} rotation={[0, 0, -0.04]} scale={[0.2, 0.63, 0.22]}><capsuleGeometry args={[0.41, 0.8, 12, 34]} />{shellMaterial(8)}</mesh>
        <mesh position={[-1.28, -1.06, 0.06]} scale={[0.15, 0.31, 0.2]}><capsuleGeometry args={[0.4, 0.34, 10, 28]} />{shellMaterial(9)}</mesh>

        {/* Right arm mirrors the same joint hierarchy. */}
        <mesh position={[0.86, 1.29, 0]} scale={[0.34, 0.38, 0.34]}><sphereGeometry args={[0.75, 36, 36]} />{shellMaterial(10)}</mesh>
        <mesh position={[1.05, 0.73, 0]} rotation={[0, 0, 0.12]} scale={[0.27, 0.72, 0.28]}><capsuleGeometry args={[0.43, 0.76, 12, 36]} />{shellMaterial(11)}</mesh>
        <mesh position={[1.17, 0.06, 0]} scale={[0.22, 0.24, 0.23]}><sphereGeometry args={[0.72, 32, 32]} />{shellMaterial(12)}</mesh>
        <mesh position={[1.24, -0.46, 0.01]} rotation={[0, 0, 0.04]} scale={[0.2, 0.63, 0.22]}><capsuleGeometry args={[0.41, 0.8, 12, 34]} />{shellMaterial(13)}</mesh>
        <mesh position={[1.28, -1.06, 0.06]} scale={[0.15, 0.31, 0.2]}><capsuleGeometry args={[0.4, 0.34, 10, 28]} />{shellMaterial(14)}</mesh>

        {/* Hips, tapered thighs, knees, calves, ankles and feet give the lower body a natural rhythm. */}
        <mesh position={[-0.38, -0.65, 0]} scale={[0.34, 0.38, 0.36]}><sphereGeometry args={[0.72, 36, 36]} />{shellMaterial(15)}</mesh>
        <mesh position={[0.38, -0.65, 0]} scale={[0.34, 0.38, 0.36]}><sphereGeometry args={[0.72, 36, 36]} />{shellMaterial(16)}</mesh>
        <mesh position={[-0.39, -1.35, 0]} rotation={[0, 0, -0.025]} scale={[0.31, 0.84, 0.34]}><capsuleGeometry args={[0.46, 0.9, 12, 38]} />{shellMaterial(17)}</mesh>
        <mesh position={[0.39, -1.35, 0]} rotation={[0, 0, 0.025]} scale={[0.31, 0.84, 0.34]}><capsuleGeometry args={[0.46, 0.9, 12, 38]} />{shellMaterial(18)}</mesh>
        <mesh position={[-0.41, -2.1, 0.015]} scale={[0.24, 0.26, 0.27]}><sphereGeometry args={[0.7, 32, 32]} />{shellMaterial(19)}</mesh>
        <mesh position={[0.41, -2.1, 0.015]} scale={[0.24, 0.26, 0.27]}><sphereGeometry args={[0.7, 32, 32]} />{shellMaterial(20)}</mesh>
        <mesh position={[-0.42, -2.73, 0.005]} scale={[0.23, 0.72, 0.27]}><capsuleGeometry args={[0.42, 0.83, 12, 36]} />{shellMaterial(21)}</mesh>
        <mesh position={[0.42, -2.73, 0.005]} scale={[0.23, 0.72, 0.27]}><capsuleGeometry args={[0.42, 0.83, 12, 36]} />{shellMaterial(22)}</mesh>
        <mesh position={[-0.42, -3.32, 0.18]} rotation={[Math.PI / 2, 0, 0]} scale={[0.22, 0.42, 0.18]}><capsuleGeometry args={[0.4, 0.48, 10, 30]} />{shellMaterial(23)}</mesh>
        <mesh position={[0.42, -3.32, 0.18]} rotation={[Math.PI / 2, 0, 0]} scale={[0.22, 0.42, 0.18]}><capsuleGeometry args={[0.4, 0.48, 10, 30]} />{shellMaterial(24)}</mesh>

        <Line points={[[-0.72, 1.43, 0.34], [0, 1.34, 0.43], [0.72, 1.43, 0.34]]} color="#dffff0" lineWidth={0.65} transparent opacity={0.32} />
        <Line points={[[-0.44, -0.48, 0.35], [0, -0.32, 0.43], [0.44, -0.48, 0.35]]} color="#dffff0" lineWidth={0.55} transparent opacity={0.22} />
      </group>

      <group>
        {Array.from({ length: 14 }, (_, index) => (
          <mesh key={`spine-${index}`} position={[0, 1.38 - index * 0.15, -0.02]} scale={[0.11, 0.055, 0.1]}>
            <sphereGeometry args={[1, 14, 14]} />
            <meshStandardMaterial ref={(material) => { if (material) boneMaterials.current[index] = material; }} color={BONE} emissive={GREEN} emissiveIntensity={0.2} transparent opacity={0.08} />
          </mesh>
        ))}
        {Array.from({ length: 7 }, (_, index) => (
          <mesh key={`rib-${index}`} position={[0, 1.18 - index * 0.19, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.74 - index * 0.035, 0.44 - index * 0.018, 1]}>
            <torusGeometry args={[0.72, 0.022, 8, 48]} />
            <meshStandardMaterial ref={(material) => { if (material) boneMaterials.current[14 + index] = material; }} color={BONE} emissive={GREEN} emissiveIntensity={0.2} transparent opacity={0.08} />
          </mesh>
        ))}
      </group>

      <group ref={heart} position={[-0.1, 0.72, 0.38]}>
        <mesh position={[-0.12, 0.08, 0]}><sphereGeometry args={[0.22, 32, 32]} /><meshPhysicalMaterial ref={(m) => { if (m) heartMaterials.current[0] = m; }} color="#ff5860" emissive={RED} emissiveIntensity={2} roughness={0.18} transparent opacity={0} /></mesh>
        <mesh position={[0.12, 0.08, 0]}><sphereGeometry args={[0.22, 32, 32]} /><meshPhysicalMaterial ref={(m) => { if (m) heartMaterials.current[1] = m; }} color="#e21f35" emissive={RED_DARK} emissiveIntensity={2} roughness={0.18} transparent opacity={0} /></mesh>
        <mesh position={[0, -0.14, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1.24, 1]}><coneGeometry args={[0.29, 0.54, 32]} /><meshPhysicalMaterial ref={(m) => { if (m) heartMaterials.current[2] = m; }} color="#f23543" emissive={RED} emissiveIntensity={2} roughness={0.18} transparent opacity={0} /></mesh>
        <pointLight color={RED} intensity={14} distance={2.6} />
      </group>

      <group ref={lungs} position={[0, 0.85, 0.16]}>
        <mesh position={[-0.34, 0, 0]} scale={[0.42, 0.75, 0.28]} rotation={[0, 0, 0.09]}><capsuleGeometry args={[0.5, 0.55, 12, 32]} /><meshPhysicalMaterial ref={(m) => { if (m) lungMaterials.current[0] = m; }} color="#ffb7b0" emissive={RED_DARK} emissiveIntensity={0.5} transmission={0.28} thickness={0.8} roughness={0.28} transparent opacity={0} depthWrite={false} /></mesh>
        <mesh position={[0.34, 0, 0]} scale={[0.42, 0.75, 0.28]} rotation={[0, 0, -0.09]}><capsuleGeometry args={[0.5, 0.55, 12, 32]} /><meshPhysicalMaterial ref={(m) => { if (m) lungMaterials.current[1] = m; }} color="#ffb7b0" emissive={RED_DARK} emissiveIntensity={0.5} transmission={0.28} thickness={0.8} roughness={0.28} transparent opacity={0} depthWrite={false} /></mesh>
      </group>

      <group ref={brain} position={[0, 2.25, 0]}>
        <mesh scale={[0.53, 0.42, 0.48]}><sphereGeometry args={[0.76, 40, 40]} /><meshPhysicalMaterial ref={(m) => { if (m) brainMaterials.current[0] = m; }} color="#ffd0c7" emissive={RED} emissiveIntensity={1} transmission={0.18} roughness={0.32} transparent opacity={0} /></mesh>
        <mesh scale={[0.56, 0.45, 0.51]}><icosahedronGeometry args={[0.76, 2]} /><meshPhysicalMaterial ref={(m) => { if (m) brainMaterials.current[1] = m; }} color={GREEN} emissive={GREEN} emissiveIntensity={2} wireframe transparent opacity={0} /></mesh>
        {neuralCurves.map((points, index) => <Line key={index} points={points.map((point) => point.clone().sub(new THREE.Vector3(0, 2.25, 0)))} color={index % 2 ? RED : GREEN} lineWidth={0.7} transparent opacity={0.55} />)}
      </group>

      <group ref={liver} position={[0.24, -0.05, 0.29]}>
        <mesh scale={[0.58, 0.25, 0.3]} rotation={[0.1, -0.1, -0.08]}><sphereGeometry args={[1, 36, 36]} /><meshPhysicalMaterial ref={(m) => { if (m) metabolicMaterials.current[0] = m; }} color="#9f2130" emissive={RED_DARK} emissiveIntensity={1} roughness={0.28} transparent opacity={0} /></mesh>
        <DigestiveCoil materialRef={(material) => { digestiveMaterial.current = material; }} />
      </group>

      <group ref={kidneys} position={[0, -0.48, 0.25]}>
        <mesh position={[-0.34, 0, 0]} scale={[0.16, 0.26, 0.13]} rotation={[0, 0, -0.22]}><sphereGeometry args={[1, 28, 28]} /><meshPhysicalMaterial ref={(m) => { if (m) metabolicMaterials.current[1] = m; }} color="#43d595" emissive={GREEN_DARK} emissiveIntensity={1} roughness={0.26} transparent opacity={0} /></mesh>
        <mesh position={[0.34, 0, 0]} scale={[0.16, 0.26, 0.13]} rotation={[0, 0, 0.22]}><sphereGeometry args={[1, 28, 28]} /><meshPhysicalMaterial ref={(m) => { if (m) metabolicMaterials.current[2] = m; }} color="#43d595" emissive={GREEN_DARK} emissiveIntensity={1} roughness={0.26} transparent opacity={0} /></mesh>
      </group>

      <group>
        {centralVessels.map((curve, index) => (
          <mesh key={`vessel-${index}`}>
            <tubeGeometry args={[curve, 70, index < 2 ? 0.026 : 0.015, 7, false]} />
            <meshStandardMaterial ref={(material) => { if (material) vesselMaterials.current[index] = material; }} color={index % 2 ? GREEN : RED} emissive={index % 2 ? GREEN : RED} emissiveIntensity={1.5} transparent opacity={0} />
          </mesh>
        ))}
      </group>

      <group ref={helix}>
        <mesh><tubeGeometry args={[helixGeometry.firstCurve, 180, 0.018, 8, false]} /><meshStandardMaterial ref={(m) => { if (m) helixMaterials.current[0] = m; }} color={RED} emissive={RED} emissiveIntensity={1} transparent opacity={0} /></mesh>
        <mesh><tubeGeometry args={[helixGeometry.secondCurve, 180, 0.018, 8, false]} /><meshStandardMaterial ref={(m) => { if (m) helixMaterials.current[1] = m; }} color={GREEN} emissive={GREEN} emissiveIntensity={1} transparent opacity={0} /></mesh>
        {Array.from({ length: 16 }, (_, index) => {
          const pointIndex = index * 6;
          return <Line key={`rung-${index}`} points={[helixGeometry.first[pointIndex], helixGeometry.second[pointIndex]]} color={index % 2 ? GREEN : RED} lineWidth={0.65} transparent opacity={0.34} />;
        })}
      </group>

      <group ref={scans} visible={false}>
        {Array.from({ length: 12 }, (_, index) => {
          const y = -2.75 + index * 0.49;
          const width = bodyWidth(y) * 1.32;
          return (
            <mesh key={`scan-${index}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[width, width * 0.72, 1]}>
              <torusGeometry args={[1, 0.012, 6, 64]} />
              <meshBasicMaterial ref={(m) => { if (m) scanMaterials.current[index] = m; }} color={index % 2 ? GREEN : RED} transparent opacity={0} depthWrite={false} />
            </mesh>
          );
        })}
      </group>

      <points ref={particles}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[cellPositions, 3]} /></bufferGeometry>
        <pointsMaterial color="#f3fff8" size={0.018} transparent opacity={0.1} sizeAttenuation depthWrite={false} />
      </points>
    </group>
  );
}

function AtlasFallback() {
  return (
    <div className="atlas-fallback">
      <span className="fallback-body" />
      <span className="fallback-heart" />
      <i /><i /><i />
    </div>
  );
}

export function AnatomyCanvas({ progress, locale }: AtlasProps) {
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = window.matchMedia("(max-width: 700px)");
    const update = () => { setReduced(motion.matches); setMobile(size.matches); };
    update();
    motion.addEventListener("change", update);
    size.addEventListener("change", update);
    return () => { motion.removeEventListener("change", update); size.removeEventListener("change", update); };
  }, []);

  return (
    <div className="atlas-canvas" aria-hidden="true">
      {reduced && <AtlasFallback />}
      {!reduced && (
        <Canvas camera={{ position: [0, 0.08, 9.7], fov: mobile ? 46 : 38 }} dpr={mobile ? [1, 1.35] : [1, 2]} gl={{ alpha: true, antialias: !mobile, powerPreference: "high-performance" }} fallback={<AtlasFallback />}>
          <ambientLight intensity={0.5} color="#f2fff8" />
          <directionalLight position={[4, 6, 6]} intensity={4.8} color="#ffffff" />
          <pointLight position={[-3.5, 1, 3]} intensity={24} distance={9} color={RED} />
          <pointLight position={[3.5, -1, 3]} intensity={20} distance={9} color={GREEN} />
          <AnatomicalAtlas progress={progress} locale={locale} mobile={mobile} />
          <EffectComposer multisampling={mobile ? 0 : 4}>
            <Bloom intensity={mobile ? 0.72 : 1.08} luminanceThreshold={0.5} luminanceSmoothing={0.72} mipmapBlur />
            <Noise opacity={mobile ? 0 : 0.014} />
            <Vignette eskil={false} offset={0.16} darkness={0.62} />
          </EffectComposer>
        </Canvas>
      )}
    </div>
  );
}
