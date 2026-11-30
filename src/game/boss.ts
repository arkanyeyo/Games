import * as THREE from 'three';
import { IslandSpec } from './catalog';
import { CLASSIC_SHAPE_ORDER, IslandId, SHAPE_SPECS, ShapeType } from './types';

export interface BossCrumblePart {
  obj: THREE.Object3D;
  initPos: THREE.Vector3;
  initRot: THREE.Euler;
  initScale: THREE.Vector3;
  outDir: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  bounced: boolean;
  managedVisibility?: boolean;
}

export interface BossDebrisChunk {
  mesh: THREE.Mesh;
  active: boolean;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  baseScale: number;
  bounces: number;
}

export interface SeraphWingPivot {
  group: THREE.Group;
  side: -1 | 1;
  tier: number;
}

export interface TitanBossRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  torsoMesh: THREE.Mesh;
  chestGroup: THREE.Group;
  headGroup: THREE.Group;
  defaultBrowAndHornsGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  chestCore: THREE.Mesh;
  stunIndicatorGroup: THREE.Group;
  dizzyRing: THREE.Mesh;
  stunShapes: Partial<Record<ShapeType, THREE.Group>>;
  bodyMat: THREE.MeshStandardMaterial;
  armorMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshStandardMaterial;
  crackGlowMat: THREE.MeshStandardMaterial;
  crackStages: THREE.Group[];
  crumbleParts: BossCrumblePart[];
  debrisChunks: BossDebrisChunk[];
  mouthGlowMesh: THREE.Mesh;
  leviathanFinsGroup: THREE.Group;
  serpentTailGroup: THREE.Group;
  tailSegments: THREE.Group[];
  hydraSideHeadsGroup: THREE.Group;
  islandFormGroups: Record<IslandId, THREE.Group>;
  clockworkGears: THREE.Object3D[];
  seraphWingPivots: SeraphWingPivot[];
  sakuraHaloGroup: THREE.Group;
  frostHaloGroup: THREE.Group;
  myceliumSporeOrbitGroup: THREE.Group;
  tidalBeaconLensGroup: THREE.Group;
  tidalHelmWheel: THREE.Group;
  twilightRunesGroup: THREE.Group;
}

export interface IslandGateRig {
  root: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  portalMesh: THREE.Mesh;
  portalMat: THREE.MeshBasicMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  runeMat: THREE.MeshStandardMaterial;
}

function createWeakPointShapeMesh(
  type: ShapeType,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] },
): THREE.Group {
  const spec = SHAPE_SPECS[type];
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  const r = 0.62;
  if (type === 'circle') {
    shape.absarc(0, 0, r, 0, Math.PI * 2, false);
  } else if (type === 'triangle') {
    const tr = r * 1.18;
    shape.moveTo(0, tr);
    shape.lineTo(-tr * 0.866, -tr * 0.56);
    shape.lineTo(tr * 0.866, -tr * 0.56);
    shape.closePath();
  } else if (type === 'square') {
    const h = r * 0.86;
    shape.moveTo(-h, -h);
    shape.lineTo(h, -h);
    shape.lineTo(h, h);
    shape.lineTo(-h, h);
    shape.closePath();
  } else {
    const rx = r * 0.82;
    const ry = r * 1.15;
    shape.moveTo(0, ry);
    shape.lineTo(-rx, 0);
    shape.lineTo(0, -ry);
    shape.lineTo(rx, 0);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.translate(0, 0, -0.14);
  geo.computeVertexNormals();
  disposables.geometries.push(geo);

  const mat = new THREE.MeshStandardMaterial({
    color: spec.color,
    emissive: spec.emissive,
    emissiveIntensity: 1.45,
    roughness: 0.18,
    metalness: 0.25,
  });
  disposables.materials.push(mat);

  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);

  const edgeGeo = new THREE.EdgesGeometry(geo, 24);
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
  });
  disposables.geometries.push(edgeGeo);
  disposables.materials.push(edgeMat);
  group.add(new THREE.LineSegments(edgeGeo, edgeMat));

  group.visible = false;
  return group;
}

function buildBossCrackRibbon(
  points: [number, number][],
  halfWidth: number,
  darkMat: THREE.Material,
  glowMat: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
): THREE.Group {
  const leftSide: [number, number][] = [];
  const rightSide: [number, number][] = [];

  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const nx = -dy;
    const ny = dx;
    const taper = i === 0 || i === points.length - 1 ? 0.45 : 1.0;
    const w = halfWidth * taper;
    leftSide.push([points[i][0] + nx * w, points[i][1] + ny * w]);
    rightSide.push([points[i][0] - nx * w, points[i][1] - ny * w]);
  }

  const makeMesh = (scaleW: number, mat: THREE.Material, zOffset: number) => {
    const ls: [number, number][] = [];
    const rs: [number, number][] = [];
    for (let i = 0; i < points.length; i++) {
      ls.push([
        points[i][0] + (leftSide[i][0] - points[i][0]) * scaleW,
        points[i][1] + (leftSide[i][1] - points[i][1]) * scaleW,
      ]);
      rs.push([
        points[i][0] + (rightSide[i][0] - points[i][0]) * scaleW,
        points[i][1] + (rightSide[i][1] - points[i][1]) * scaleW,
      ]);
    }
    const shape = new THREE.Shape();
    shape.moveTo(ls[0][0], ls[0][1]);
    for (let i = 1; i < ls.length; i++) shape.lineTo(ls[i][0], ls[i][1]);
    for (let i = rs.length - 1; i >= 0; i--) shape.lineTo(rs[i][0], rs[i][1]);
    shape.closePath();

    const geo = new THREE.ShapeGeometry(shape);
    disposables.geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = zOffset;
    return mesh;
  };

  const g = new THREE.Group();
  g.add(makeMesh(1.0, darkMat, 0.005));
  g.add(makeMesh(0.48, glowMat, 0.01));
  return g;
}

function createWingMesh(
  length: number,
  height: number,
  mat: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(length * 0.45, height * 0.85, length, height * 0.52);
  shape.quadraticCurveTo(length * 0.72, height * 0.1, length * 0.85, -height * 0.25);
  shape.quadraticCurveTo(length * 0.42, -height * 0.35, 0, -height * 0.28);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 1,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.045);
  geo.computeVertexNormals();
  disposables.geometries.push(geo);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function createGearMesh(
  radius: number,
  teeth: number,
  thickness: number,
  mat: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
): THREE.Mesh {
  const shape = new THREE.Shape();
  const outer = radius + radius * 0.2;
  const inner = radius * 0.84;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const p0x = Math.cos(a0) * inner;
    const p0y = Math.sin(a0) * inner;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
    shape.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    shape.lineTo(Math.cos(a3) * outer, Math.sin(a3) * outer);
    shape.lineTo(Math.cos(a4) * inner, Math.sin(a4) * inner);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.32, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.computeVertexNormals();
  disposables.geometries.push(geo);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createTitanBossRig(
  island: IslandSpec,
  bumpMap: THREE.Texture,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] },
): TitanBossRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Core shared PBR materials updated per island
  const bodyMat = new THREE.MeshStandardMaterial({
    color: island.boss.bodyHex,
    bumpMap,
    bumpScale: 0.06,
    roughness: 0.86,
    metalness: 0.1,
    flatShading: true,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: island.boss.armorHex,
    roughness: 0.42,
    metalness: 0.48,
    flatShading: true,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: island.boss.coreHex,
    emissiveIntensity: 2.2,
    roughness: 0.16,
    metalness: 0.2,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: island.boss.eyeHex,
    emissiveIntensity: 2.8,
    roughness: 0.15,
  });
  const crackDarkMat = new THREE.MeshBasicMaterial({
    color: 0x111010,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const crackGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: island.boss.coreHex,
    emissiveIntensity: 2.4,
    roughness: 0.2,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // Specialized accent PBR materials for distinct boss forms
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    bumpMap,
    bumpScale: 0.04,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x4d7c0f,
    roughness: 0.72,
    metalness: 0.05,
    flatShading: true,
  });
  const sakuraMat = new THREE.MeshStandardMaterial({
    color: 0xfbcfe8,
    emissive: 0xf472b6,
    emissiveIntensity: 0.32,
    roughness: 0.55,
    metalness: 0.08,
  });
  const shideMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.65,
    metalness: 0.04,
  });
  const iceCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
    flatShading: true,
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.24,
    metalness: 0.62,
    flatShading: true,
  });
  const mushroomCapMat = new THREE.MeshStandardMaterial({
    color: 0x9333ea,
    emissive: 0x581c87,
    emissiveIntensity: 0.35,
    roughness: 0.68,
    metalness: 0.05,
  });
  const mushroomGillMat = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.55,
    roughness: 0.45,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x854d0e,
    emissiveIntensity: 0.18,
    roughness: 0.24,
    metalness: 0.86,
  });
  const pearlWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.25,
    roughness: 0.34,
    metalness: 0.28,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.26,
    metalness: 0.84,
    flatShading: true,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.35,
    metalness: 0.75,
  });
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  disposables.materials.push(
    bodyMat,
    armorMat,
    coreMat,
    eyeMat,
    crackDarkMat,
    crackGlowMat,
    woodMat,
    foliageMat,
    sakuraMat,
    shideMat,
    iceCrystalMat,
    obsidianMat,
    mushroomCapMat,
    mushroomGillMat,
    goldTrimMat,
    pearlWhiteMat,
    brassMat,
    copperMat,
    beaconMat,
  );

  const crumbleParts: BossCrumblePart[] = [];
  const trackPart = (
    obj: THREE.Object3D,
    outDir: THREE.Vector3,
    managedVisibility = false,
  ) => {
    crumbleParts.push({
      obj,
      initPos: obj.position.clone(),
      initRot: obj.rotation.clone(),
      initScale: obj.scale.clone(),
      outDir: outDir.clone().normalize(),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      bounced: false,
      managedVisibility,
    });
  };

  // 1. Floating Titan Dais Plinth (grounded at y = 0)
  const daisGeo = new THREE.CylinderGeometry(2.15, 1.35, 0.72, 6);
  const plinthGeo = new THREE.CylinderGeometry(1.55, 1.85, 0.55, 6);
  disposables.geometries.push(daisGeo, plinthGeo);

  const dais = new THREE.Mesh(daisGeo, bodyMat);
  dais.position.y = -0.36;
  dais.castShadow = true;
  dais.receiveShadow = true;
  root.add(dais);
  trackPart(dais, new THREE.Vector3(0, -0.3, 0.2));

  const plinth = new THREE.Mesh(plinthGeo, armorMat);
  plinth.position.y = 0.26;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  bodyGroup.add(plinth);
  trackPart(plinth, new THREE.Vector3(-0.35, 0.45, 0.2));

  // 2. Towering Tapered Titan Torso
  const torsoGeo = new THREE.CylinderGeometry(1.15, 1.55, 2.75, 6);
  const chestPlateGeo = new THREE.BoxGeometry(2.05, 1.6, 1.1);
  disposables.geometries.push(torsoGeo, chestPlateGeo);

  const torsoMesh = new THREE.Mesh(torsoGeo, bodyMat);
  torsoMesh.position.y = 1.88;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);
  trackPart(torsoMesh, new THREE.Vector3(0.4, 0.65, -0.3));

  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, 1.95, 0.62);
  bodyGroup.add(chestGroup);

  const chestPlate = new THREE.Mesh(chestPlateGeo, armorMat);
  chestPlate.castShadow = true;
  chestGroup.add(chestPlate);
  trackPart(chestGroup, new THREE.Vector3(0.25, 0.85, 0.85));

  // 3. Chest Cannon Reactor Ring & Glowing Core (launches blocks toward +Z)
  const cannonRimGeo = new THREE.TorusGeometry(0.62, 0.13, 8, 16);
  const cannonCoreGeo = new THREE.OctahedronGeometry(0.46, 0);
  disposables.geometries.push(cannonRimGeo, cannonCoreGeo);

  const cannonRim = new THREE.Mesh(cannonRimGeo, armorMat);
  cannonRim.position.set(0, 1.48, 1.18);
  bodyGroup.add(cannonRim);
  trackPart(cannonRim, new THREE.Vector3(-0.5, 0.9, 1.0));

  const chestCore = new THREE.Mesh(cannonCoreGeo, coreMat);
  chestCore.position.set(0, 1.48, 1.16);
  bodyGroup.add(chestCore);
  trackPart(chestCore, new THREE.Vector3(0, 1.25, 0.9));

  // 4. Titan Head Group (base skull + eyes + toggleable default horns/brow)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.88, 0.18);
  bodyGroup.add(headGroup);

  const skullGeo = new THREE.BoxGeometry(1.48, 1.24, 1.32);
  const browGeo = new THREE.BoxGeometry(1.66, 0.28, 0.56);
  const hornGeo = new THREE.ConeGeometry(0.26, 1.05, 5);
  const eyeGeo = new THREE.BoxGeometry(0.32, 0.18, 0.18);
  disposables.geometries.push(skullGeo, browGeo, hornGeo, eyeGeo);

  const skullMesh = new THREE.Mesh(skullGeo, bodyMat);
  skullMesh.castShadow = true;
  headGroup.add(skullMesh);

  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.34, 0.02, 0.64);
  leftEye.rotation.z = -0.14;
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.34, 0.02, 0.64);
  rightEye.rotation.z = 0.14;
  headGroup.add(rightEye);

  const defaultBrowAndHornsGroup = new THREE.Group();
  const brow = new THREE.Mesh(browGeo, armorMat);
  brow.position.set(0, 0.24, 0.52);
  brow.rotation.x = 0.16;
  defaultBrowAndHornsGroup.add(brow);

  const leftHorn = new THREE.Mesh(hornGeo, armorMat);
  leftHorn.position.set(-0.62, 0.92, 0);
  leftHorn.rotation.z = 0.28;
  defaultBrowAndHornsGroup.add(leftHorn);

  const rightHorn = new THREE.Mesh(hornGeo, armorMat);
  rightHorn.position.set(0.62, 0.92, 0);
  rightHorn.rotation.z = -0.28;
  defaultBrowAndHornsGroup.add(rightHorn);

  const centerCrest = new THREE.Mesh(hornGeo, coreMat);
  centerCrest.scale.set(0.85, 0.85, 0.85);
  centerCrest.position.set(0, 0.96, 0.22);
  defaultBrowAndHornsGroup.add(centerCrest);
  headGroup.add(defaultBrowAndHornsGroup);

  // Glowing Boss Jaw / Mouth Core (lights up when shooting mouth fireballs)
  const mouthGeo = new THREE.SphereGeometry(0.28, 10, 8);
  disposables.geometries.push(mouthGeo);
  const mouthGlowMesh = new THREE.Mesh(mouthGeo, coreMat);
  mouthGlowMesh.position.set(0, -0.34, 0.6);
  mouthGlowMesh.scale.set(1.15, 0.65, 0.8);
  mouthGlowMesh.visible = false;
  headGroup.add(mouthGlowMesh);

  trackPart(headGroup, new THREE.Vector3(-0.15, 1.35, 0.35));

  // 4B. Core Animated Special Appendages (Leviathan Fins, Serpent Tail, Hydra Heads)
  const leviathanFinsGroup = new THREE.Group();
  const finGeo = new THREE.ConeGeometry(0.32, 1.5, 4);
  disposables.geometries.push(finGeo);
  const dorsalFin = new THREE.Mesh(finGeo, armorMat);
  dorsalFin.position.set(0, 3.1, -1.15);
  dorsalFin.rotation.x = -0.68;
  dorsalFin.scale.set(0.55, 1.4, 1.1);
  leviathanFinsGroup.add(dorsalFin);
  for (const side of [-1, 1] as const) {
    const sideFin = new THREE.Mesh(finGeo, coreMat);
    sideFin.position.set(side * 2.15, 2.75, -0.3);
    sideFin.rotation.z = side * -0.95;
    sideFin.rotation.x = -0.35;
    sideFin.scale.set(0.5, 1.1, 0.85);
    leviathanFinsGroup.add(sideFin);
  }
  leviathanFinsGroup.visible = false;
  bodyGroup.add(leviathanFinsGroup);
  trackPart(leviathanFinsGroup, new THREE.Vector3(0, 1.1, -0.8), true);

  // Desert Serpent Articulated Whipping Tail
  const serpentTailGroup = new THREE.Group();
  serpentTailGroup.position.set(0, 0.55, -1.15);
  const tailSegments: THREE.Group[] = [];
  const tailSegGeo = new THREE.CylinderGeometry(0.42, 0.52, 1.05, 6);
  const tailTipGeo = new THREE.ConeGeometry(0.36, 1.25, 5);
  disposables.geometries.push(tailSegGeo, tailTipGeo);
  let tailParent: THREE.Object3D = serpentTailGroup;
  for (let s = 0; s < 5; s++) {
    const segPivot = new THREE.Group();
    segPivot.position.set(0, 0.12, s === 0 ? 0 : -0.95);
    const scaleFactor = 1 - s * 0.14;
    const segMesh = new THREE.Mesh(
      s === 4 ? tailTipGeo : tailSegGeo,
      s % 2 === 0 ? armorMat : bodyMat,
    );
    segMesh.rotation.x = Math.PI / 2;
    segMesh.scale.setScalar(scaleFactor);
    segMesh.castShadow = true;
    segPivot.add(segMesh);
    tailParent.add(segPivot);
    tailSegments.push(segPivot);
    tailParent = segPivot;
  }
  serpentTailGroup.visible = false;
  bodyGroup.add(serpentTailGroup);
  trackPart(serpentTailGroup, new THREE.Vector3(0.4, 0.8, -1.2), true);

  // The Hydra Flanking Crystal Dragon Heads
  const hydraSideHeadsGroup = new THREE.Group();
  const dragonSnoutGeo = new THREE.ConeGeometry(0.34, 0.95, 5);
  disposables.geometries.push(dragonSnoutGeo);
  for (const side of [-1, 1] as const) {
    const neckHead = new THREE.Group();
    neckHead.position.set(side * 1.65, 3.45, 0.25);
    neckHead.rotation.z = side * -0.22;

    const neckCol = new THREE.Mesh(tailSegGeo, bodyMat);
    neckCol.position.set(side * -0.25, -0.58, -0.15);
    neckCol.rotation.z = side * 0.45;
    neckCol.scale.set(0.62, 1.05, 0.62);
    neckHead.add(neckCol);

    const subSkull = new THREE.Mesh(skullGeo, armorMat);
    subSkull.scale.set(0.62, 0.56, 0.78);
    subSkull.castShadow = true;
    neckHead.add(subSkull);

    const subSnout = new THREE.Mesh(dragonSnoutGeo, iceCrystalMat);
    subSnout.position.set(0, -0.05, 0.65);
    subSnout.rotation.x = Math.PI / 2;
    neckHead.add(subSnout);

    const subHornL = new THREE.Mesh(hornGeo, coreMat);
    subHornL.position.set(-0.22, 0.52, -0.1);
    subHornL.rotation.z = 0.3;
    subHornL.rotation.x = -0.3;
    subHornL.scale.setScalar(0.58);
    neckHead.add(subHornL);

    const subHornR = new THREE.Mesh(hornGeo, coreMat);
    subHornR.position.set(0.22, 0.52, -0.1);
    subHornR.rotation.z = -0.3;
    subHornR.rotation.x = -0.3;
    subHornR.scale.setScalar(0.58);
    neckHead.add(subHornR);

    const subEyeL = new THREE.Mesh(eyeGeo, eyeMat);
    subEyeL.position.set(-0.2, 0.08, 0.48);
    subEyeL.scale.setScalar(0.72);
    neckHead.add(subEyeL);

    const subEyeR = new THREE.Mesh(eyeGeo, eyeMat);
    subEyeR.position.set(0.2, 0.08, 0.48);
    subEyeR.scale.setScalar(0.72);
    neckHead.add(subEyeR);

    hydraSideHeadsGroup.add(neckHead);
  }
  hydraSideHeadsGroup.visible = false;
  bodyGroup.add(hydraSideHeadsGroup);
  trackPart(hydraSideHeadsGroup, new THREE.Vector3(0, 1.35, 0.4), true);

  // 5. Floating Monolith Arms & Pauldrons
  const pauldronGeo = new THREE.DodecahedronGeometry(0.68, 0);
  const forearmGeo = new THREE.BoxGeometry(0.74, 1.48, 0.78);
  disposables.geometries.push(pauldronGeo, forearmGeo);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 1.98, 2.38, 0.25);

    const pauldron = new THREE.Mesh(pauldronGeo, armorMat);
    pauldron.position.y = 0.42;
    pauldron.castShadow = true;
    arm.add(pauldron);

    const fist = new THREE.Mesh(forearmGeo, bodyMat);
    fist.position.set(side * 0.12, -0.58, 0.18);
    fist.rotation.z = side * -0.1;
    fist.castShadow = true;
    arm.add(fist);

    const knuckleCore = new THREE.Mesh(cannonCoreGeo, coreMat);
    knuckleCore.scale.setScalar(0.55);
    knuckleCore.position.set(side * 0.12, -1.15, 0.42);
    arm.add(knuckleCore);

    bodyGroup.add(arm);
    trackPart(arm, new THREE.Vector3(side * 1.15, 0.75, 0.4));
    return arm;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // 5B. 15 Island-Specific Multi-Part Boss Silhouette Groups!
  const islandFormGroups = {} as Record<IslandId, THREE.Group>;
  const makeIslandFormGroup = (id: IslandId): THREE.Group => {
    const g = new THREE.Group();
    g.visible = false;
    bodyGroup.add(g);
    trackPart(g, new THREE.Vector3(0, 1.1, 0.35), true);
    islandFormGroups[id] = g;
    return g;
  };

  // Shared helper geometries for unique silhouettes
  const branchGeo = new THREE.CylinderGeometry(0.08, 0.14, 1.15, 6);
  const boulderGeo = new THREE.DodecahedronGeometry(0.62, 0);
  const leafClusterGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const spikeGeo = new THREE.ConeGeometry(0.24, 1.35, 5);
  const ringTorusGeo = new THREE.TorusGeometry(1.75, 0.11, 8, 28);
  const smallSphereGeo = new THREE.SphereGeometry(0.24, 10, 8);
  const pillarColGeo = new THREE.CylinderGeometry(0.32, 0.36, 1.65, 10);
  const bladeGeo = new THREE.BoxGeometry(0.14, 2.55, 0.05);
  disposables.geometries.push(
    branchGeo,
    boulderGeo,
    leafClusterGeo,
    spikeGeo,
    ringTorusGeo,
    smallSphereGeo,
    pillarColGeo,
    bladeGeo,
  );

  // --- 1. MEADOW: Mossbound Titan (Wooden Stag Antlers, Mossy Shoulder Boulders & Vine Wreath) ---
  {
    const g = makeIslandFormGroup('meadow');
    for (const side of [-1, 1] as const) {
      // Forked stag-wood antlers atop head
      const mainAntler = new THREE.Mesh(branchGeo, woodMat);
      mainAntler.position.set(side * 0.7, 4.95, 0.12);
      mainAntler.rotation.z = side * -0.45;
      mainAntler.castShadow = true;
      g.add(mainAntler);

      const tine = new THREE.Mesh(branchGeo, woodMat);
      tine.position.set(side * 1.12, 5.25, 0.18);
      tine.rotation.z = side * 0.15;
      tine.scale.set(0.72, 0.6, 0.72);
      g.add(tine);

      // Foliage tufts sprouting from antlers
      const tuft = new THREE.Mesh(leafClusterGeo, foliageMat);
      tuft.position.set(side * 1.05, 5.55, 0.18);
      tuft.scale.set(1.1, 0.78, 0.95);
      g.add(tuft);

      // Asymmetric mossy shoulder crags
      const shoulderMoss = new THREE.Mesh(boulderGeo, foliageMat);
      shoulderMoss.position.set(side * 1.85, 3.12, 0.15);
      shoulderMoss.scale.set(1.15, 0.75, 1.05);
      g.add(shoulderMoss);

      const vineDrop = new THREE.Mesh(branchGeo, foliageMat);
      vineDrop.position.set(side * 1.38, 2.1, 0.72);
      vineDrop.scale.set(0.9, 1.1, 0.7);
      g.add(vineDrop);
    }
    const mossCrown = new THREE.Mesh(leafClusterGeo, foliageMat);
    mossCrown.position.set(0, 4.65, 0.16);
    mossCrown.scale.set(1.85, 0.7, 1.45);
    g.add(mossCrown);
  }

  // --- 2. AUTUMN: Amber Colossus (Curved Ram Horns, Jagged Cliff Pauldrons & Heavy Magma Knuckles) ---
  {
    const g = makeIslandFormGroup('autumn');
    const ramCurvePts = (side: -1 | 1) =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.62, 4.35, 0.15),
        new THREE.Vector3(side * 1.32, 4.82, 0.05),
        new THREE.Vector3(side * 1.55, 4.25, 0.45),
        new THREE.Vector3(side * 1.25, 3.85, 0.78),
      ]);
    for (const side of [-1, 1] as const) {
      const hornTube = new THREE.TubeGeometry(ramCurvePts(side), 14, 0.16, 7, false);
      disposables.geometries.push(hornTube);
      const ramHorn = new THREE.Mesh(hornTube, armorMat);
      ramHorn.castShadow = true;
      g.add(ramHorn);

      // Towering jagged cliff crag spikes on shoulders
      const crag1 = new THREE.Mesh(spikeGeo, bodyMat);
      crag1.position.set(side * 1.95, 3.55, 0.05);
      crag1.rotation.z = side * -0.45;
      crag1.scale.set(1.4, 1.15, 1.2);
      crag1.castShadow = true;
      g.add(crag1);

      const crag2 = new THREE.Mesh(spikeGeo, coreMat);
      crag2.position.set(side * 1.55, 3.38, -0.35);
      crag2.rotation.z = side * -0.22;
      crag2.scale.set(0.95, 0.9, 0.95);
      g.add(crag2);

      // Giant ground-pounder forearm braces
      const gauntlet = new THREE.Mesh(boulderGeo, armorMat);
      gauntlet.position.set(side * 2.15, 1.52, 0.55);
      gauntlet.scale.set(1.25, 1.45, 1.25);
      gauntlet.castShadow = true;
      g.add(gauntlet);
    }
  }

  // --- 3. SAKURA: Blossom Warden (Shimenawa Shrine Rope Halo, Shide Talismans, Kitsune Mask & Blossom Ring) ---
  const sakuraHaloGroup = new THREE.Group();
  sakuraHaloGroup.position.set(0, 2.75, -0.78);
  {
    const g = makeIslandFormGroup('sakura');
    g.add(sakuraHaloGroup);

    // Braided Shimenawa shrine ring behind shoulders
    const shimenawaGeo = new THREE.TorusGeometry(2.15, 0.16, 10, 32);
    disposables.geometries.push(shimenawaGeo);
    const shimenawa = new THREE.Mesh(shimenawaGeo, goldTrimMat);
    sakuraHaloGroup.add(shimenawa);

    // Hanging zig-zag white Shide talismans & glowing sakura blossoms around ring
    const shideStripGeo = new THREE.BoxGeometry(0.18, 0.56, 0.06);
    disposables.geometries.push(shideStripGeo);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rx = Math.cos(a) * 2.15;
      const ry = Math.sin(a) * 2.15;
      if (i % 2 === 0) {
        const talisman = new THREE.Mesh(shideStripGeo, shideMat);
        talisman.position.set(rx, ry, 0.08);
        talisman.rotation.z = a + Math.PI / 2;
        sakuraHaloGroup.add(talisman);
      } else {
        const petalOrb = new THREE.Mesh(smallSphereGeo, sakuraMat);
        petalOrb.position.set(rx, ry, 0.1);
        petalOrb.scale.set(1.3, 0.75, 0.6);
        petalOrb.rotation.z = a;
        sakuraHaloGroup.add(petalOrb);
      }
    }

    // Kitsune fox shrine ears + 5-petal sakura crown on head
    for (const side of [-1, 1] as const) {
      const foxEar = new THREE.Mesh(spikeGeo, shideMat);
      foxEar.position.set(side * 0.58, 4.72, 0.22);
      foxEar.rotation.z = side * -0.25;
      foxEar.scale.set(0.85, 0.72, 0.65);
      g.add(foxEar);

      const earTrim = new THREE.Mesh(spikeGeo, sakuraMat);
      earTrim.position.set(side * 0.58, 4.68, 0.3);
      earTrim.rotation.z = side * -0.25;
      earTrim.scale.set(0.48, 0.52, 0.45);
      g.add(earTrim);
    }
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(smallSphereGeo, sakuraMat);
      petal.position.set(Math.cos(pa) * 0.28, 4.55 + Math.sin(pa) * 0.28, 0.85);
      petal.scale.set(0.75, 0.48, 0.35);
      petal.rotation.z = pa;
      g.add(petal);
    }
  }

  // --- 4. FROST: Glacier Behemoth (Jagged Ice Spire Crown, Cryo Shoulder Shards & Snowflake Ring) ---
  const frostHaloGroup = new THREE.Group();
  frostHaloGroup.position.set(0, 2.75, -0.82);
  {
    const g = makeIslandFormGroup('frost');
    g.add(frostHaloGroup);

    // 5-Spire Glacial Crown atop head
    const crownHeights = [1.55, 1.15, 0.9];
    const crownOffsets = [
      { x: 0, z: 0.15, rz: 0, h: crownHeights[0] },
      { x: -0.45, z: 0.12, rz: 0.24, h: crownHeights[1] },
      { x: 0.45, z: 0.12, rz: -0.24, h: crownHeights[1] },
      { x: -0.82, z: 0.05, rz: 0.48, h: crownHeights[2] },
      { x: 0.82, z: 0.05, rz: -0.48, h: crownHeights[2] },
    ];
    for (const c of crownOffsets) {
      const spire = new THREE.Mesh(spikeGeo, iceCrystalMat);
      spire.position.set(c.x, 4.55 + c.h * 0.32, c.z);
      spire.rotation.z = c.rz;
      spire.scale.set(0.95, c.h, 0.95);
      spire.castShadow = true;
      g.add(spire);
    }

    // Massive crystalline glacier shards jutting from shoulders & beard icicles
    for (const side of [-1, 1] as const) {
      const shardA = new THREE.Mesh(spikeGeo, iceCrystalMat);
      shardA.position.set(side * 2.05, 3.45, 0.05);
      shardA.rotation.z = side * -0.78;
      shardA.scale.set(1.25, 1.45, 1.25);
      shardA.castShadow = true;
      g.add(shardA);

      const shardB = new THREE.Mesh(spikeGeo, iceCrystalMat);
      shardB.position.set(side * 1.65, 3.65, -0.32);
      shardB.rotation.z = side * -0.4;
      shardB.scale.set(0.95, 1.15, 0.95);
      g.add(shardB);

      const jawIcicle = new THREE.Mesh(spikeGeo, iceCrystalMat);
      jawIcicle.position.set(side * 0.35, 3.05, 0.72);
      jawIcicle.rotation.x = Math.PI;
      jawIcicle.scale.set(0.55, 0.45, 0.55);
      g.add(jawIcicle);
    }

    // Hexagonal cryo rune aura ring behind torso
    const hexRingGeo = new THREE.TorusGeometry(2.05, 0.08, 6, 6);
    disposables.geometries.push(hexRingGeo);
    const cryoRing = new THREE.Mesh(hexRingGeo, iceCrystalMat);
    frostHaloGroup.add(cryoRing);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(spikeGeo, coreMat);
      tip.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0);
      tip.rotation.z = a - Math.PI / 2;
      tip.scale.set(0.48, 0.42, 0.48);
      frostHaloGroup.add(tip);
    }
  }

  // --- 5. VOLCANIC: Caldera Overlord (Curving Demon Horns, Furnace Fang Maw & Shoulder Chimneys) ---
  {
    const g = makeIslandFormGroup('volcanic');
    const demonHornPts = (side: -1 | 1) =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.52, 4.32, 0.1),
        new THREE.Vector3(side * 1.18, 4.95, 0.25),
        new THREE.Vector3(side * 1.38, 5.45, 0.72),
        new THREE.Vector3(side * 1.05, 5.65, 1.15),
      ]);
    const chimneyGeo = new THREE.CylinderGeometry(0.28, 0.42, 1.15, 6);
    disposables.geometries.push(chimneyGeo);

    for (const side of [-1, 1] as const) {
      const hornGeoCurved = new THREE.TubeGeometry(demonHornPts(side), 14, 0.15, 6, false);
      disposables.geometries.push(hornGeoCurved);
      const demonHorn = new THREE.Mesh(hornGeoCurved, obsidianMat);
      demonHorn.castShadow = true;
      g.add(demonHorn);

      // Shoulder lava furnace chimneys
      const chimney = new THREE.Mesh(chimneyGeo, obsidianMat);
      chimney.position.set(side * 1.62, 3.45, -0.25);
      chimney.rotation.z = side * -0.22;
      chimney.castShadow = true;
      g.add(chimney);

      const emberCap = new THREE.Mesh(smallSphereGeo, eyeMat);
      emberCap.position.set(side * 1.74, 4.02, -0.25);
      emberCap.scale.set(1.15, 0.65, 1.15);
      g.add(emberCap);

      // Furnace jaw fangs flanking mouth
      const fang = new THREE.Mesh(spikeGeo, eyeMat);
      fang.position.set(side * 0.38, 3.42, 0.88);
      fang.scale.set(0.36, 0.28, 0.36);
      g.add(fang);
    }

    // Volcanic dorsal magma ridge plates
    for (let k = 0; k < 3; k++) {
      const dorsal = new THREE.Mesh(spikeGeo, eyeMat);
      dorsal.position.set(0, 2.85 - k * 0.65, -0.95 - k * 0.1);
      dorsal.rotation.x = -0.9;
      dorsal.scale.set(0.85, 0.75, 1.1);
      g.add(dorsal);
    }
  }

  // --- 6. AZURE: Leviathan (Sea-Serpent Snout, Angler Lure Lantern, Gill Frills & Pectoral Fins) ---
  {
    const g = makeIslandFormGroup('azure');
    const snoutGeo = new THREE.ConeGeometry(0.55, 1.35, 6);
    const lureStemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.45, 0.2),
      new THREE.Vector3(0, 5.25, 0.65),
      new THREE.Vector3(0, 4.88, 1.35),
      new THREE.Vector3(0, 4.35, 1.55),
    ]);
    const lureStemGeo = new THREE.TubeGeometry(lureStemCurve, 12, 0.06, 6, false);
    disposables.geometries.push(snoutGeo, lureStemGeo);

    const snout = new THREE.Mesh(snoutGeo, armorMat);
    snout.position.set(0, 3.82, 1.02);
    snout.rotation.x = Math.PI / 2.15;
    snout.castShadow = true;
    g.add(snout);

    const lureStem = new THREE.Mesh(lureStemGeo, armorMat);
    g.add(lureStem);
    const lureBulb = new THREE.Mesh(smallSphereGeo, eyeMat);
    lureBulb.position.set(0, 4.28, 1.56);
    lureBulb.scale.setScalar(1.2);
    g.add(lureBulb);

    // Flared abyssal gill frills on head sides
    for (const side of [-1, 1] as const) {
      for (let f = 0; f < 3; f++) {
        const frill = new THREE.Mesh(spikeGeo, coreMat);
        frill.position.set(side * (0.95 + f * 0.14), 4.05 - f * 0.26, 0.1);
        frill.rotation.z = side * -(1.05 + f * 0.18);
        frill.scale.set(0.45, 0.75, 0.35);
        g.add(frill);
      }
    }
  }

  // --- 7. MYCELIUM: Spore King (Colossal Spotted Mushroom Cap, Ruffled Gills & Orbiting Spores) ---
  const myceliumSporeOrbitGroup = new THREE.Group();
  myceliumSporeOrbitGroup.position.set(0, 3.1, 0.15);
  {
    const g = makeIslandFormGroup('mycelium');
    g.add(myceliumSporeOrbitGroup);

    // Lathe curved mushroom cap perched atop the head
    const capProfile = [
      new THREE.Vector2(0.0, 0.85),
      new THREE.Vector2(0.75, 0.8),
      new THREE.Vector2(1.55, 0.45),
      new THREE.Vector2(2.05, 0.02),
      new THREE.Vector2(1.9, -0.14),
      new THREE.Vector2(0.55, -0.1),
      new THREE.Vector2(0.0, -0.05),
    ];
    const capGeo = new THREE.LatheGeometry(capProfile, 18);
    const gillConeGeo = new THREE.CylinderGeometry(0.55, 1.85, 0.28, 16);
    const collarGeo = new THREE.TorusGeometry(1.05, 0.22, 8, 18);
    disposables.geometries.push(capGeo, gillConeGeo, collarGeo);

    const capMesh = new THREE.Mesh(capGeo, mushroomCapMat);
    capMesh.position.set(0, 4.48, 0.15);
    capMesh.castShadow = true;
    g.add(capMesh);

    const gillsMesh = new THREE.Mesh(gillConeGeo, mushroomGillMat);
    gillsMesh.position.set(0, 4.35, 0.15);
    g.add(gillsMesh);

    // Glowing bioluminescent toadstool spots across cap dome
    const spotPositions: [number, number, number, number][] = [
      [0, 5.3, 0.35, 0.95],
      [-0.95, 5.0, 0.65, 0.8],
      [0.95, 5.0, 0.65, 0.8],
      [-1.35, 4.72, -0.35, 0.72],
      [1.35, 4.72, -0.35, 0.72],
      [0.35, 5.15, -0.85, 0.78],
      [-0.45, 5.12, -0.75, 0.68],
    ];
    for (const [sx, sy, sz, sc] of spotPositions) {
      const spot = new THREE.Mesh(smallSphereGeo, coreMat);
      spot.position.set(sx, sy, sz);
      spot.scale.set(sc * 1.15, sc * 0.55, sc * 1.15);
      g.add(spot);
    }

    // Ruffled fungal neck collar
    const collar = new THREE.Mesh(collarGeo, mushroomGillMat);
    collar.position.set(0, 3.22, 0.18);
    collar.rotation.x = Math.PI / 2;
    g.add(collar);

    // Orbiting glowing spore pods
    for (let s = 0; s < 6; s++) {
      const sa = (s / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(smallSphereGeo, s % 2 === 0 ? coreMat : sakuraMat);
      orb.position.set(Math.cos(sa) * 2.45, Math.sin(sa * 2) * 0.45, Math.sin(sa) * 2.45);
      orb.scale.setScalar(0.85);
      myceliumSporeOrbitGroup.add(orb);
    }
  }

  // --- 8. SUNSTONE: Desert Serpent (Flared Cobra Hood, Golden Solar Disc Crown & Whipping Tail) ---
  {
    const g = makeIslandFormGroup('sunstone');
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0, -0.95);
    hoodShape.quadraticCurveTo(1.65, -0.5, 1.55, 0.65);
    hoodShape.quadraticCurveTo(1.15, 1.35, 0, 1.42);
    hoodShape.quadraticCurveTo(-1.15, 1.35, -1.55, 0.65);
    hoodShape.quadraticCurveTo(-1.65, -0.5, 0, -0.95);

    const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 16,
    });
    hoodGeo.translate(0, 0, -0.12);
    hoodGeo.computeVertexNormals();
    const sunDiscGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.16, 18);
    disposables.geometries.push(hoodGeo, sunDiscGeo);

    const cobraHood = new THREE.Mesh(hoodGeo, goldTrimMat);
    cobraHood.position.set(0, 3.85, -0.12);
    cobraHood.castShadow = true;
    g.add(cobraHood);

    // Inner cobra hood ribs
    for (const side of [-1, 1] as const) {
      const rib = new THREE.Mesh(branchGeo, coreMat);
      rib.position.set(side * 0.92, 3.85, 0.05);
      rib.rotation.z = side * -0.25;
      rib.scale.set(0.7, 1.25, 0.7);
      g.add(rib);
    }

    // Pharaonic Solar Disc & Uraeus Serpent Crown
    const sunDisc = new THREE.Mesh(sunDiscGeo, eyeMat);
    sunDisc.position.set(0, 5.15, 0.22);
    sunDisc.rotation.x = Math.PI / 2;
    g.add(sunDisc);

    const discRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.07, 8, 20),
      goldTrimMat,
    );
    disposables.geometries.push(discRim.geometry);
    discRim.position.set(0, 5.15, 0.22);
    g.add(discRim);
  }

  // --- 9. CLOUDHAVEN: Storm Seraph (6 Layered Angelic Wings, Radiant Tilted Halo & Lance Crest) ---
  const seraphWingPivots: SeraphWingPivot[] = [];
  {
    const g = makeIslandFormGroup('cloudhaven');
    const wingSpecs = [
      { y: 3.15, z: -0.65, len: 2.85, h: 1.15, rz: 0.35, tier: 0 },
      { y: 2.45, z: -0.78, len: 2.4, h: 0.95, rz: 0.08, tier: 1 },
      { y: 1.75, z: -0.9, len: 1.85, h: 0.78, rz: -0.22, tier: 2 },
    ];
    for (const spec of wingSpecs) {
      for (const side of [-1, 1] as const) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.85, spec.y, spec.z);
        pivot.rotation.z = side * spec.rz;
        pivot.rotation.y = side * -0.25;

        const wingMesh = createWingMesh(
          spec.len,
          spec.h,
          spec.tier === 0 ? pearlWhiteMat : goldTrimMat,
          disposables,
        );
        if (side === -1) {
          wingMesh.scale.x = -1;
        }
        pivot.add(wingMesh);
        g.add(pivot);
        seraphWingPivots.push({ group: pivot, side, tier: spec.tier });
      }
    }

    // Tilted celestial golden halo above head
    const haloGeo = new THREE.TorusGeometry(1.05, 0.08, 8, 28);
    disposables.geometries.push(haloGeo);
    const halo = new THREE.Mesh(haloGeo, goldTrimMat);
    halo.position.set(0, 5.05, 0.08);
    halo.rotation.x = Math.PI / 2.4;
    g.add(halo);

    // Visor crest
    const seraphHelm = new THREE.Mesh(spikeGeo, goldTrimMat);
    seraphHelm.position.set(0, 4.72, 0.42);
    seraphHelm.rotation.x = 0.25;
    seraphHelm.scale.set(0.65, 0.75, 0.95);
    g.add(seraphHelm);
  }

  // --- 10. PRISM: The Hydra (Central Dragon Snout + Crystal Cluster Back Spines + Flanking Heads) ---
  {
    const g = makeIslandFormGroup('prism');
    const centerSnout = new THREE.Mesh(dragonSnoutGeo, iceCrystalMat);
    centerSnout.position.set(0, 3.82, 0.95);
    centerSnout.rotation.x = Math.PI / 2;
    centerSnout.scale.set(1.3, 1.1, 1.2);
    g.add(centerSnout);

    // Crystalline spine cluster radiating behind head and shoulders
    const crystalAngles = [-0.85, -0.45, 0, 0.45, 0.85];
    for (const a of crystalAngles) {
      const shard = new THREE.Mesh(spikeGeo, a === 0 ? coreMat : iceCrystalMat);
      shard.position.set(Math.sin(a) * 1.45, 3.9 + Math.cos(a) * 0.9, -0.65);
      shard.rotation.z = -a * 0.9;
      shard.rotation.x = -0.35;
      shard.scale.set(0.82, 1.25, 0.82);
      g.add(shard);
    }
  }

  // --- 11. OLYMPUS: Marble Colossus (Doric Shoulder Columns, Corinthian Plumed Helm, Aegis Shield & Spear) ---
  {
    const g = makeIslandFormGroup('olympus');
    const shieldGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.18, 20);
    const spearShaftGeo = new THREE.CylinderGeometry(0.08, 0.08, 4.4, 8);
    disposables.geometries.push(shieldGeo, spearShaftGeo);

    // Fluted Doric temple columns mounted on shoulders
    for (const side of [-1, 1] as const) {
      const col = new THREE.Mesh(pillarColGeo, pearlWhiteMat);
      col.position.set(side * 1.85, 3.25, 0.08);
      col.scale.set(0.95, 0.85, 0.95);
      col.castShadow = true;
      g.add(col);

      const capBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.22, 0.92),
        goldTrimMat,
      );
      disposables.geometries.push(capBlock.geometry);
      capBlock.position.set(side * 1.85, 3.98, 0.08);
      g.add(capBlock);
    }

    // Corinthian helmet crest plume
    const plumeGeo = new THREE.TorusGeometry(0.72, 0.18, 8, 16, Math.PI * 1.15);
    disposables.geometries.push(plumeGeo);
    const plume = new THREE.Mesh(plumeGeo, goldTrimMat);
    plume.position.set(0, 4.45, 0.15);
    plume.rotation.y = Math.PI / 2;
    plume.rotation.z = -0.1;
    g.add(plume);

    // Round Aegis Shield on Left Arm & Olympic Spear on Right Arm
    const aegis = new THREE.Mesh(shieldGeo, goldTrimMat);
    aegis.position.set(-2.38, 1.75, 0.55);
    aegis.rotation.z = Math.PI / 2;
    aegis.rotation.y = 0.35;
    aegis.castShadow = true;
    g.add(aegis);

    const spearShaft = new THREE.Mesh(spearShaftGeo, goldTrimMat);
    spearShaft.position.set(2.35, 2.35, 0.45);
    g.add(spearShaft);
    const spearTip = new THREE.Mesh(spikeGeo, coreMat);
    spearTip.position.set(2.35, 4.75, 0.45);
    spearTip.scale.set(0.72, 0.72, 0.72);
    g.add(spearTip);
  }

  // --- 12. CRIMSON: Crimson Shogun (Kabuto Samurai Helmet, Crescent Kuwagata Horns & Twin Crossed Katanas) ---
  {
    const g = makeIslandFormGroup('crimson');
    const kabutoGeo = new THREE.CylinderGeometry(0.95, 1.25, 0.55, 8);
    const crescentGeo = new THREE.TorusGeometry(0.95, 0.11, 6, 18, Math.PI * 0.9);
    disposables.geometries.push(kabutoGeo, crescentGeo);

    const kabutoDome = new THREE.Mesh(kabutoGeo, obsidianMat);
    kabutoDome.position.set(0, 4.55, 0.15);
    kabutoDome.castShadow = true;
    g.add(kabutoDome);

    const kuwagata = new THREE.Mesh(crescentGeo, goldTrimMat);
    kuwagata.position.set(0, 4.95, 0.65);
    kuwagata.rotation.z = Math.PI + 0.16;
    g.add(kuwagata);

    // Layered red-lacquer samurai Sode shoulder plates
    for (const side of [-1, 1] as const) {
      for (let tier = 0; tier < 3; tier++) {
        const sode = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.22, 1.1),
          tier % 2 === 0 ? armorMat : goldTrimMat,
        );
        disposables.geometries.push(sode.geometry);
        sode.position.set(side * (2.05 + tier * 0.08), 3.12 - tier * 0.26, 0.2);
        sode.rotation.z = side * -0.22;
        g.add(sode);
      }

      // Crossed giant glowing Crimson Katanas behind back
      const katana = new THREE.Mesh(bladeGeo, side === -1 ? eyeMat : armorMat);
      katana.position.set(side * 0.35, 3.35, -0.78);
      katana.rotation.z = side * -0.62;
      katana.scale.set(1.2, 1.25, 1.2);
      g.add(katana);
    }
  }

  // --- 13. TIDAL: Tidal Colossus (Lighthouse Crown Turret, Beacon Beam, Ship Anchor Arm & Helm Wheel) ---
  const tidalBeaconLensGroup = new THREE.Group();
  tidalBeaconLensGroup.position.set(0, 5.15, 0.2);
  const tidalHelmWheel = new THREE.Group();
  tidalHelmWheel.position.set(0, 2.35, -0.85);
  {
    const g = makeIslandFormGroup('tidal');
    g.add(tidalBeaconLensGroup);
    g.add(tidalHelmWheel);

    // Lighthouse tower crown atop head
    const towerGeo = new THREE.CylinderGeometry(0.55, 0.72, 1.05, 8);
    const roofGeo = new THREE.ConeGeometry(0.68, 0.55, 8);
    const beamConeGeo = new THREE.ConeGeometry(0.95, 3.2, 12, 1, true);
    disposables.geometries.push(towerGeo, roofGeo, beamConeGeo);

    const tower = new THREE.Mesh(towerGeo, pearlWhiteMat);
    tower.position.set(0, 4.75, 0.2);
    tower.castShadow = true;
    g.add(tower);

    const roof = new THREE.Mesh(roofGeo, armorMat);
    roof.position.set(0, 5.55, 0.2);
    g.add(roof);

    const lanternCore = new THREE.Mesh(smallSphereGeo, eyeMat);
    lanternCore.scale.setScalar(1.35);
    tidalBeaconLensGroup.add(lanternCore);

    for (const dir of [-1, 1] as const) {
      const lightBeam = new THREE.Mesh(beamConeGeo, beaconMat);
      lightBeam.position.set(0, 0, dir * 1.75);
      lightBeam.rotation.x = dir * (Math.PI / 2);
      tidalBeaconLensGroup.add(lightBeam);
    }

    // Ship's wooden/brass helm wheel on back
    const wheelRingGeo = new THREE.TorusGeometry(1.45, 0.11, 8, 22);
    const spokeGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.45, 6);
    disposables.geometries.push(wheelRingGeo, spokeGeo);
    tidalHelmWheel.add(new THREE.Mesh(wheelRingGeo, woodMat));
    for (let sp = 0; sp < 4; sp++) {
      const spoke = new THREE.Mesh(spokeGeo, goldTrimMat);
      spoke.rotation.z = (sp / 4) * Math.PI;
      tidalHelmWheel.add(spoke);
    }

    // Giant iron Anchor on right arm
    const anchorStem = new THREE.Mesh(spokeGeo, obsidianMat);
    anchorStem.position.set(2.25, 1.45, 0.65);
    anchorStem.scale.set(1.8, 0.75, 1.8);
    g.add(anchorStem);
    const anchorFluke = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.14, 6, 14, Math.PI),
      obsidianMat,
    );
    disposables.geometries.push(anchorFluke.geometry);
    anchorFluke.position.set(2.25, 0.85, 0.65);
    anchorFluke.rotation.z = Math.PI;
    g.add(anchorFluke);
  }

  // --- 14. CLOCKWORK: Chrono Automaton (3 Spinning Brass Gears, Clock Monocle & Steam Stacks) ---
  const clockworkGears: THREE.Object3D[] = [];
  {
    const g = makeIslandFormGroup('clockwork');

    const mainGear = createGearMesh(1.75, 14, 0.22, brassMat, disposables);
    mainGear.position.set(0, 2.55, -0.82);
    g.add(mainGear);
    clockworkGears.push(mainGear);

    const leftGear = createGearMesh(0.95, 10, 0.18, copperMat, disposables);
    leftGear.position.set(-1.65, 3.45, -0.58);
    g.add(leftGear);
    clockworkGears.push(leftGear);

    const rightGear = createGearMesh(0.95, 10, 0.18, goldTrimMat, disposables);
    rightGear.position.set(1.65, 3.45, -0.58);
    g.add(rightGear);
    clockworkGears.push(rightGear);

    // Brass steam pipes rising behind shoulders
    const pipeGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.35, 8);
    disposables.geometries.push(pipeGeo);
    for (const side of [-1, 1] as const) {
      const pipe = new THREE.Mesh(pipeGeo, copperMat);
      pipe.position.set(side * 1.25, 3.65, -0.25);
      pipe.rotation.z = side * -0.18;
      g.add(pipe);
    }

    // Asymmetrical Brass Clockwork Monocle & Crown Dial
    const monocleRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.06, 8, 16),
      goldTrimMat,
    );
    disposables.geometries.push(monocleRim.geometry);
    monocleRim.position.set(0.34, 3.9, 0.84);
    g.add(monocleRim);

    const headGear = createGearMesh(0.62, 8, 0.14, brassMat, disposables);
    headGear.position.set(0, 4.78, 0.15);
    g.add(headGear);
    clockworkGears.push(headGear);
  }

  // --- 15. TWILIGHT: Twilight Warden (Sovereign Chimera: Dark Wings, Jagged Crown & Spinning Arcane Ring) ---
  const twilightRunesGroup = new THREE.Group();
  twilightRunesGroup.position.set(0, 2.75, -0.86);
  {
    const g = makeIslandFormGroup('twilight');
    g.add(twilightRunesGroup);

    // Jagged Obsidian Sovereign Crown
    for (let i = -2; i <= 2; i++) {
      const spire = new THREE.Mesh(spikeGeo, i === 0 ? coreMat : obsidianMat);
      spire.position.set(i * 0.36, 4.72 + (2 - Math.abs(i)) * 0.16, 0.25);
      spire.rotation.z = -i * 0.18;
      spire.scale.set(0.65, 0.72 + (2 - Math.abs(i)) * 0.18, 0.65);
      g.add(spire);
    }

    // Dark-Violet & Neon-Lime Chimera Wings (reuse seraphWingPivots!)
    const twilightWingSpecs = [
      { y: 3.1, z: -0.7, len: 2.95, h: 1.22, rz: 0.36, tier: 0 },
      { y: 2.2, z: -0.84, len: 2.25, h: 0.92, rz: -0.1, tier: 1 },
    ];
    for (const spec of twilightWingSpecs) {
      for (const side of [-1, 1] as const) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.95, spec.y, spec.z);
        pivot.rotation.z = side * spec.rz;
        pivot.rotation.y = side * -0.25;
        const wingMesh = createWingMesh(
          spec.len,
          spec.h,
          spec.tier === 0 ? obsidianMat : armorMat,
          disposables,
        );
        if (side === -1) wingMesh.scale.x = -1;
        pivot.add(wingMesh);
        g.add(pivot);
        seraphWingPivots.push({ group: pivot, side, tier: spec.tier });
      }
    }

    // Rotating Arcane Rune Wheel
    const arcaneRingGeo = new THREE.TorusGeometry(2.35, 0.08, 8, 36);
    disposables.geometries.push(arcaneRingGeo);
    twilightRunesGroup.add(new THREE.Mesh(arcaneRingGeo, coreMat));
    for (let r = 0; r < 8; r++) {
      const ra = (r / 8) * Math.PI * 2;
      const gem = new THREE.Mesh(cannonCoreGeo, r % 2 === 0 ? eyeMat : coreMat);
      gem.position.set(Math.cos(ra) * 2.35, Math.sin(ra) * 2.35, 0);
      gem.scale.setScalar(0.45);
      twilightRunesGroup.add(gem);
    }
  }

  // 6. Progressive Titan Crack Stages (visible after every weak-point hit!)
  const crackStages: THREE.Group[] = [];

  const stage1 = new THREE.Group();
  const s1Chest = buildBossCrackRibbon(
    [
      [0.35, 0.12],
      [0.62, 0.36],
      [0.54, 0.62],
      [0.86, 0.74],
    ],
    0.075,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s1Chest.position.set(0, 0, 0.56);
  stage1.add(s1Chest);
  chestGroup.add(stage1);
  stage1.visible = false;
  crackStages.push(stage1);

  const stage2 = new THREE.Group();
  const s2Chest = buildBossCrackRibbon(
    [
      [-0.36, 0.08],
      [-0.68, 0.34],
      [-0.58, 0.66],
      [-0.92, 0.76],
    ],
    0.082,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s2Chest.position.set(0, 0, 0.56);
  stage2.add(s2Chest);
  const s2Lower = buildBossCrackRibbon(
    [
      [-0.45, -0.25],
      [-0.78, -0.52],
      [-0.92, -0.74],
    ],
    0.068,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s2Lower.position.set(0, 0, 0.56);
  stage2.add(s2Lower);
  chestGroup.add(stage2);
  stage2.visible = false;
  crackStages.push(stage2);

  const stage3 = new THREE.Group();
  const s3Skull = buildBossCrackRibbon(
    [
      [0.05, 0.58],
      [-0.14, 0.32],
      [0.1, 0.08],
      [-0.12, -0.24],
      [-0.04, -0.55],
    ],
    0.075,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s3Skull.position.set(0, 0, 0.67);
  stage3.add(s3Skull);
  headGroup.add(stage3);
  stage3.visible = false;
  crackStages.push(stage3);

  const stage4 = new THREE.Group();
  const s4Chest = buildBossCrackRibbon(
    [
      [0.42, -0.18],
      [0.74, -0.45],
      [0.62, -0.72],
    ],
    0.088,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s4Chest.position.set(0, 0, 0.56);
  stage4.add(s4Chest);
  const s4Side = buildBossCrackRibbon(
    [
      [-0.85, 0.55],
      [-0.25, 0.25],
      [0.25, 0.45],
      [0.85, 0.62],
    ],
    0.075,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s4Side.position.set(0, 0.05, 0.56);
  stage4.add(s4Side);
  chestGroup.add(stage4);
  stage4.visible = false;
  crackStages.push(stage4);

  const stage5 = new THREE.Group();
  const s5Left = buildBossCrackRibbon(
    [
      [-0.2, 0.5],
      [0.12, 0.1],
      [-0.16, -0.35],
      [0.1, -0.65],
    ],
    0.072,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s5Left.position.set(0.12, -0.58, 0.58);
  stage5.add(s5Left);
  leftArm.add(stage5);
  stage5.visible = false;
  crackStages.push(stage5);

  const stage6 = new THREE.Group();
  const s6Right = buildBossCrackRibbon(
    [
      [0.2, 0.5],
      [-0.12, 0.08],
      [0.16, -0.38],
      [-0.08, -0.66],
    ],
    0.072,
    crackDarkMat,
    crackGlowMat,
    disposables,
  );
  s6Right.position.set(-0.12, -0.58, 0.58);
  stage6.add(s6Right);
  rightArm.add(stage6);
  stage6.visible = false;
  crackStages.push(stage6);

  // 7. Pooled Rock & Glowing Core Debris Chunks for full Boss Crumble
  const debrisRockGeo = new THREE.DodecahedronGeometry(0.36, 0);
  const debrisCoreGeo = new THREE.OctahedronGeometry(0.28, 0);
  disposables.geometries.push(debrisRockGeo, debrisCoreGeo);

  const debrisChunks: BossDebrisChunk[] = [];
  for (let i = 0; i < 28; i++) {
    const isCore = i % 4 === 0;
    const isArmor = i % 3 === 0 && !isCore;
    const mesh = new THREE.Mesh(
      isCore ? debrisCoreGeo : debrisRockGeo,
      isCore ? coreMat : isArmor ? armorMat : bodyMat,
    );
    mesh.castShadow = !isCore;
    mesh.receiveShadow = !isCore;
    mesh.visible = false;
    root.add(mesh);
    debrisChunks.push({
      mesh,
      active: false,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      baseScale: 0.75 + (i % 5) * 0.25,
      bounces: 0,
    });
  }

  // 8. Overhead Stun Weak-Point Indicator (hovering above Titan head)
  const stunIndicatorGroup = new THREE.Group();
  stunIndicatorGroup.position.set(0, 6.25, 0.35);
  stunIndicatorGroup.visible = false;
  bodyGroup.add(stunIndicatorGroup);

  const dizzyGeo = new THREE.TorusGeometry(0.98, 0.06, 8, 32);
  const dizzyMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.92,
  });
  disposables.geometries.push(dizzyGeo);
  disposables.materials.push(dizzyMat);
  const dizzyRing = new THREE.Mesh(dizzyGeo, dizzyMat);
  dizzyRing.rotation.x = Math.PI / 2.6;
  stunIndicatorGroup.add(dizzyRing);

  const stunShapes: Partial<Record<ShapeType, THREE.Group>> = {};
  for (const sType of CLASSIC_SHAPE_ORDER) {
    const emblem = createWeakPointShapeMesh(sType, disposables);
    stunIndicatorGroup.add(emblem);
    stunShapes[sType] = emblem;
  }

  return {
    root,
    bodyGroup,
    torsoMesh,
    chestGroup,
    headGroup,
    defaultBrowAndHornsGroup,
    leftArm,
    rightArm,
    chestCore,
    stunIndicatorGroup,
    dizzyRing,
    stunShapes,
    bodyMat,
    armorMat,
    coreMat,
    eyeMat,
    crackGlowMat,
    crackStages,
    crumbleParts,
    debrisChunks,
    mouthGlowMesh,
    leviathanFinsGroup,
    serpentTailGroup,
    tailSegments,
    hydraSideHeadsGroup,
    islandFormGroups,
    clockworkGears,
    seraphWingPivots,
    sakuraHaloGroup,
    frostHaloGroup,
    myceliumSporeOrbitGroup,
    tidalBeaconLensGroup,
    tidalHelmWheel,
    twilightRunesGroup,
  };
}

interface BossProportionProfile {
  torso: [number, number, number];
  chest: [number, number, number];
  head: [number, number, number];
  arms: [number, number, number];
  showDefaultHorns: boolean;
}

const BOSS_PROPORTIONS: Record<IslandId, BossProportionProfile> = {
  meadow: { torso: [1.05, 0.98, 1.05], chest: [1.02, 1.0, 1.0], head: [1.0, 1.0, 1.0], arms: [1.05, 1.02, 1.05], showDefaultHorns: false },
  autumn: { torso: [1.14, 1.02, 1.1], chest: [1.12, 1.06, 1.08], head: [1.02, 1.02, 1.02], arms: [1.24, 1.15, 1.24], showDefaultHorns: false },
  sakura: { torso: [0.84, 1.08, 0.84], chest: [0.88, 0.96, 0.9], head: [0.92, 0.96, 0.92], arms: [0.88, 1.0, 0.88], showDefaultHorns: false },
  frost: { torso: [1.08, 1.16, 1.04], chest: [1.06, 1.12, 1.04], head: [0.98, 1.08, 0.98], arms: [1.04, 1.1, 1.04], showDefaultHorns: false },
  volcanic: { torso: [1.12, 1.04, 1.12], chest: [1.1, 1.05, 1.06], head: [1.06, 1.02, 1.06], arms: [1.14, 1.08, 1.14], showDefaultHorns: false },
  azure: { torso: [0.9, 1.06, 1.12], chest: [0.94, 0.98, 1.06], head: [0.92, 0.92, 1.14], arms: [0.92, 1.06, 0.96], showDefaultHorns: false },
  mycelium: { torso: [0.96, 0.9, 0.96], chest: [0.92, 0.88, 0.92], head: [0.9, 0.88, 0.9], arms: [0.94, 0.92, 0.94], showDefaultHorns: false },
  sunstone: { torso: [0.94, 1.06, 0.94], chest: [0.96, 1.0, 0.95], head: [0.94, 1.02, 0.94], arms: [0.95, 1.02, 0.95], showDefaultHorns: false },
  cloudhaven: { torso: [0.86, 1.1, 0.86], chest: [0.92, 1.02, 0.92], head: [0.94, 1.0, 0.94], arms: [0.92, 1.05, 0.92], showDefaultHorns: false },
  prism: { torso: [1.02, 1.04, 1.06], chest: [1.02, 1.0, 1.02], head: [0.96, 0.94, 1.04], arms: [1.0, 1.02, 1.0], showDefaultHorns: true },
  olympus: { torso: [1.06, 1.08, 1.0], chest: [1.06, 1.04, 1.02], head: [0.98, 1.02, 0.98], arms: [1.04, 1.04, 1.04], showDefaultHorns: false },
  crimson: { torso: [1.08, 1.02, 1.0], chest: [1.08, 1.02, 1.04], head: [1.0, 0.98, 1.0], arms: [1.05, 1.0, 1.05], showDefaultHorns: false },
  tidal: { torso: [1.1, 1.04, 1.08], chest: [1.08, 1.04, 1.04], head: [0.95, 0.92, 0.95], arms: [1.1, 1.06, 1.1], showDefaultHorns: false },
  clockwork: { torso: [1.04, 1.0, 1.06], chest: [1.06, 1.04, 1.08], head: [0.98, 0.96, 1.0], arms: [1.02, 1.0, 1.02], showDefaultHorns: false },
  twilight: { torso: [1.08, 1.12, 1.06], chest: [1.08, 1.08, 1.06], head: [1.02, 1.04, 1.02], arms: [1.1, 1.08, 1.1], showDefaultHorns: false },
};

export function applyTitanBossTheme(
  rig: TitanBossRig,
  island: IslandSpec,
): void {
  rig.bodyMat.color.setHex(island.boss.bodyHex);
  rig.armorMat.color.setHex(island.boss.armorHex);
  rig.coreMat.emissive.setHex(island.boss.coreHex);
  rig.eyeMat.emissive.setHex(island.boss.eyeHex);
  rig.crackGlowMat.emissive.setHex(island.boss.coreHex);

  const isTwilight = island.id === 'twilight';
  rig.leviathanFinsGroup.visible = island.id === 'azure' || isTwilight;
  rig.serpentTailGroup.visible = island.id === 'sunstone' || isTwilight;
  rig.hydraSideHeadsGroup.visible = island.id === 'prism' || isTwilight;
  rig.mouthGlowMesh.visible = island.id === 'volcanic' || isTwilight;

  for (const id of Object.keys(rig.islandFormGroups) as IslandId[]) {
    rig.islandFormGroups[id].visible = id === island.id;
  }

  const profile = BOSS_PROPORTIONS[island.id];
  rig.defaultBrowAndHornsGroup.visible = profile.showDefaultHorns;
  rig.torsoMesh.scale.set(...profile.torso);
  rig.chestGroup.scale.set(...profile.chest);
  rig.headGroup.scale.set(...profile.head);
  rig.leftArm.scale.set(...profile.arms);
  rig.rightArm.scale.set(...profile.arms);

  // Sync initScale on tracked crumbleParts so resetTitanBossRig preserves island proportions
  for (const part of rig.crumbleParts) {
    part.initScale.copy(part.obj.scale);
  }
}

export function animateTitanBossSpecialParts(
  rig: TitanBossRig,
  dt: number,
  elapsed: number,
): void {
  // Clockwork gears counter-rotate continuously
  if (rig.islandFormGroups.clockwork.visible) {
    rig.clockworkGears.forEach((gear, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      gear.rotation.z += dt * (1.2 + idx * 0.35) * dir;
    });
  }

  // Seraph / Twilight wings flap smoothly
  if (rig.islandFormGroups.cloudhaven.visible || rig.islandFormGroups.twilight.visible) {
    for (const wp of rig.seraphWingPivots) {
      const flap = Math.sin(elapsed * 3.1 - wp.tier * 0.55) * 0.24;
      wp.group.rotation.y = wp.side * (-0.28 + flap);
    }
  }

  // Sakura halo gently rotates
  if (rig.islandFormGroups.sakura.visible) {
    rig.sakuraHaloGroup.rotation.z += dt * 0.55;
  }

  // Frost cryo rune ring spins
  if (rig.islandFormGroups.frost.visible) {
    rig.frostHaloGroup.rotation.z -= dt * 0.68;
  }

  // Mycelium spore pods orbit
  if (rig.islandFormGroups.mycelium.visible) {
    rig.myceliumSporeOrbitGroup.rotation.y += dt * 1.15;
  }

  // Tidal lighthouse beacon & ship helm wheel spin
  if (rig.islandFormGroups.tidal.visible) {
    rig.tidalBeaconLensGroup.rotation.y += dt * 2.2;
    rig.tidalHelmWheel.rotation.z += dt * 0.72;
  }

  // Twilight arcane ring spins
  if (rig.islandFormGroups.twilight.visible) {
    rig.twilightRunesGroup.rotation.z += dt * 0.92;
  }
}

export function updateBossCrackVisuals(
  rig: TitanBossRig,
  bossHp: number,
  bossMaxHp: number,
): void {
  const hitsTaken = Math.max(0, bossMaxHp - bossHp);
  const totalStages = rig.crackStages.length;
  const revealed =
    hitsTaken <= 0
      ? 0
      : Math.min(
          totalStages,
          Math.max(
            hitsTaken,
            Math.ceil((hitsTaken / Math.max(1, bossMaxHp)) * totalStages),
          ),
        );

  for (let i = 0; i < totalStages; i++) {
    rig.crackStages[i].visible = i < revealed;
  }
}

export function resetTitanBossRig(rig: TitanBossRig): void {
  rig.bodyGroup.position.set(0, 0, 0);
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.bodyGroup.scale.setScalar(1);
  rig.stunIndicatorGroup.visible = false;

  for (const part of rig.crumbleParts) {
    part.obj.position.copy(part.initPos);
    part.obj.rotation.copy(part.initRot);
    part.obj.scale.copy(part.initScale);
    if (!part.managedVisibility) {
      part.obj.visible = true;
    }
    part.vel.set(0, 0, 0);
    part.rotVel.set(0, 0, 0);
    part.bounced = false;
  }

  for (const chunk of rig.debrisChunks) {
    chunk.active = false;
    chunk.mesh.visible = false;
  }

  for (const stage of rig.crackStages) {
    stage.visible = false;
  }
}

export function triggerTitanBossCrumble(rig: TitanBossRig): void {
  rig.stunIndicatorGroup.visible = false;

  for (const part of rig.crumbleParts) {
    const speed = 2.8 + Math.random() * 2.8;
    part.vel.set(
      part.outDir.x * speed + (Math.random() - 0.5) * 1.8,
      part.outDir.y * speed + 1.4 + Math.random() * 2.2,
      part.outDir.z * speed + (Math.random() - 0.5) * 1.8,
    );
    part.rotVel.set(
      (Math.random() - 0.5) * 6.5,
      (Math.random() - 0.5) * 6.5,
      (Math.random() - 0.5) * 6.5,
    );
    part.bounced = false;
  }

  for (let i = 0; i < rig.debrisChunks.length; i++) {
    const chunk = rig.debrisChunks[i];
    const angle =
      (i / rig.debrisChunks.length) * Math.PI * 2 + Math.random() * 0.4;
    const r = 0.4 + Math.random() * 1.25;
    const y = 0.8 + Math.random() * 3.2;
    const speed = 3.2 + Math.random() * 4.4;

    chunk.active = true;
    chunk.bounces = 0;
    chunk.vx = Math.cos(angle) * speed;
    chunk.vy = 2.5 + Math.random() * 5.0;
    chunk.vz = Math.sin(angle) * speed;
    chunk.rx = (Math.random() - 0.5) * 10;
    chunk.ry = (Math.random() - 0.5) * 10;
    chunk.rz = (Math.random() - 0.5) * 10;
    chunk.mesh.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    chunk.mesh.scale.setScalar(chunk.baseScale);
    chunk.mesh.visible = true;
  }
}

export function animateTitanBossCrumble(rig: TitanBossRig, dt: number): void {
  for (const part of rig.crumbleParts) {
    if (!part.obj.visible) continue;
    part.vel.y -= 13.8 * dt;
    part.obj.position.x += part.vel.x * dt;
    part.obj.position.y += part.vel.y * dt;
    part.obj.position.z += part.vel.z * dt;
    part.obj.rotation.x += part.rotVel.x * dt;
    part.obj.rotation.y += part.rotVel.y * dt;
    part.obj.rotation.z += part.rotVel.z * dt;

    if (!part.bounced && part.obj.position.y < 0.45 && part.vel.y < 0) {
      part.obj.position.y = 0.45;
      part.vel.y = Math.abs(part.vel.y) * 0.34;
      part.vel.x *= 0.62;
      part.vel.z *= 0.62;
      part.rotVel.multiplyScalar(0.45);
      part.bounced = true;
    }
  }

  for (const chunk of rig.debrisChunks) {
    if (!chunk.active) continue;
    chunk.vy -= 15.0 * dt;
    chunk.mesh.position.x += chunk.vx * dt;
    chunk.mesh.position.y += chunk.vy * dt;
    chunk.mesh.position.z += chunk.vz * dt;
    chunk.mesh.rotation.x += chunk.rx * dt;
    chunk.mesh.rotation.y += chunk.ry * dt;
    chunk.mesh.rotation.z += chunk.rz * dt;

    if (chunk.bounces < 2 && chunk.mesh.position.y < 0.18 && chunk.vy < 0) {
      chunk.mesh.position.y = 0.18;
      chunk.vy = Math.abs(chunk.vy) * 0.42;
      chunk.vx *= 0.7;
      chunk.vz *= 0.7;
      chunk.bounces += 1;
    }
    if (chunk.mesh.position.y < -8) {
      chunk.active = false;
      chunk.mesh.visible = false;
    }
  }
}

export function createIslandGateRig(
  island: IslandSpec,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] },
): IslandGateRig {
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: island.rockPrimaryHex,
    roughness: 0.85,
    metalness: 0.1,
    flatShading: true,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: island.boss.armorHex,
    roughness: 0.45,
    metalness: 0.45,
    flatShading: true,
  });
  const runeMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: island.boss.coreHex,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const portalMat = new THREE.MeshBasicMaterial({
    color: island.boss.coreHex,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.materials.push(stoneMat, trimMat, runeMat, portalMat);

  const pillarGeo = new THREE.BoxGeometry(0.95, 4.4, 1.05);
  const plinthGeo = new THREE.BoxGeometry(1.3, 0.45, 1.35);
  const lintelGeo = new THREE.BoxGeometry(5.1, 0.9, 1.25);
  const crestGeo = new THREE.ConeGeometry(0.75, 1.2, 4);
  const doorGeo = new THREE.BoxGeometry(1.38, 3.65, 0.28);
  const doorTrimGeo = new THREE.BoxGeometry(0.92, 0.22, 0.34);
  const portalGeo = new THREE.PlaneGeometry(2.85, 3.7);
  disposables.geometries.push(
    pillarGeo,
    plinthGeo,
    lintelGeo,
    crestGeo,
    doorGeo,
    doorTrimGeo,
    portalGeo,
  );

  for (const side of [-1, 1] as const) {
    const base = new THREE.Mesh(plinthGeo, stoneMat);
    base.position.set(side * 1.92, 0.22, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    root.add(base);

    const pillar = new THREE.Mesh(pillarGeo, stoneMat);
    pillar.position.set(side * 1.92, 2.35, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    root.add(pillar);

    const band = new THREE.Mesh(doorTrimGeo, runeMat);
    band.position.set(side * 1.92, 2.5, 0.44);
    root.add(band);
  }

  const lintel = new THREE.Mesh(lintelGeo, stoneMat);
  lintel.position.set(0, 4.55, 0);
  lintel.castShadow = true;
  root.add(lintel);

  const crest = new THREE.Mesh(crestGeo, trimMat);
  crest.position.set(0, 5.45, 0);
  crest.rotation.y = Math.PI / 4;
  crest.castShadow = true;
  root.add(crest);

  const keystone = new THREE.Mesh(doorTrimGeo, runeMat);
  keystone.position.set(0, 4.45, 0.56);
  keystone.scale.set(0.6, 1.6, 1);
  root.add(keystone);

  const portalMesh = new THREE.Mesh(portalGeo, portalMat);
  portalMesh.position.set(0, 1.95, -0.1);
  root.add(portalMesh);

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-1.42, 0.1, 0);
  const leftDoor = new THREE.Mesh(doorGeo, trimMat);
  leftDoor.position.set(0.7, 1.85, 0);
  leftDoor.castShadow = true;
  leftDoorPivot.add(leftDoor);
  const leftSeal = new THREE.Mesh(doorTrimGeo, runeMat);
  leftSeal.position.set(0.7, 1.95, 0.04);
  leftDoorPivot.add(leftSeal);
  root.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(1.42, 0.1, 0);
  const rightDoor = new THREE.Mesh(doorGeo, trimMat);
  rightDoor.position.set(-0.7, 1.85, 0);
  rightDoor.castShadow = true;
  rightDoorPivot.add(rightDoor);
  const rightSeal = new THREE.Mesh(doorTrimGeo, runeMat);
  rightSeal.position.set(-0.7, 1.95, 0.04);
  rightDoorPivot.add(rightSeal);
  root.add(rightDoorPivot);

  return {
    root,
    leftDoorPivot,
    rightDoorPivot,
    portalMesh,
    portalMat,
    stoneMat,
    trimMat,
    runeMat,
  };
}

export function applyIslandGateTheme(
  gate: IslandGateRig,
  island: IslandSpec,
): void {
  gate.stoneMat.color.setHex(island.rockPrimaryHex);
  gate.trimMat.color.setHex(island.boss.armorHex);
  gate.runeMat.emissive.setHex(island.boss.coreHex);
  gate.portalMat.color.setHex(island.boss.coreHex);
}

export function resetIslandGateRig(gate: IslandGateRig): void {
  gate.leftDoorPivot.rotation.y = 0;
  gate.rightDoorPivot.rotation.y = 0;
  gate.portalMat.opacity = 0;
  gate.portalMesh.visible = false;
}
