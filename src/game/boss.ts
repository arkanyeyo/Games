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
  daisMesh: THREE.Mesh;
  plinthMesh: THREE.Mesh;
  torsoMesh: THREE.Mesh;
  chestGroup: THREE.Group;
  chestPlateMesh: THREE.Mesh;
  headGroup: THREE.Group;
  skullMesh: THREE.Mesh;
  leftEyeMesh: THREE.Mesh;
  rightEyeMesh: THREE.Mesh;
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
  cannonRimMesh: THREE.Mesh;
  leviathanFinsGroup: THREE.Group;
  leviathanHeadGroup: THREE.Group;
  leviathanVortexGroup: THREE.Group;
  leviathanTailGroup: THREE.Group;
  leviathanPectoralWings: { group: THREE.Group; side: -1 | 1 }[];
  serpentHeadGroup: THREE.Group;
  serpentTongueGroup: THREE.Group;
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
  ferrisSpinners: THREE.Object3D[];
  orreryRings: THREE.Object3D[];
  propellerRotors: THREE.Object3D[];
  reelWheels: THREE.Object3D[];
  enrageAuraGroup: THREE.Group;
  enrageAuraMat: THREE.MeshBasicMaterial;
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
  const leviathanScaleMat = new THREE.MeshStandardMaterial({
    color: 0x0b4f6c,
    emissive: 0x042f4b,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.36,
  });
  const leviathanBellyMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x0891b2,
    emissiveIntensity: 0.26,
    roughness: 0.34,
    metalness: 0.22,
  });
  const leviathanMembraneMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.85,
    roughness: 0.22,
    metalness: 0.12,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });
  const serpentScaleMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    emissive: 0x451a03,
    emissiveIntensity: 0.28,
    bumpMap,
    bumpScale: 0.045,
    roughness: 0.36,
    metalness: 0.22,
  });
  const serpentDarkBandMat = new THREE.MeshStandardMaterial({
    color: 0x3b1806,
    roughness: 0.48,
    metalness: 0.14,
  });
  const serpentBellyMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.14,
    roughness: 0.42,
    metalness: 0.15,
  });
  const serpentFangMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8,
    roughness: 0.18,
    metalness: 0.08,
  });
  const serpentTongueMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const serpentSandMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    bumpMap,
    bumpScale: 0.05,
    roughness: 0.88,
    metalness: 0.04,
    flatShading: true,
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
    leviathanScaleMat,
    leviathanBellyMat,
    leviathanMembraneMat,
    serpentScaleMat,
    serpentDarkBandMat,
    serpentBellyMat,
    serpentFangMat,
    serpentTongueMat,
    serpentSandMat,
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
  trackPart(dais, new THREE.Vector3(0, -0.3, 0.2), true);

  const plinth = new THREE.Mesh(plinthGeo, armorMat);
  plinth.position.y = 0.26;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  bodyGroup.add(plinth);
  trackPart(plinth, new THREE.Vector3(-0.35, 0.45, 0.2), true);

  // 2. Towering Tapered Titan Torso
  const torsoGeo = new THREE.CylinderGeometry(1.15, 1.55, 2.75, 6);
  const chestPlateGeo = new THREE.BoxGeometry(2.05, 1.6, 1.1);
  disposables.geometries.push(torsoGeo, chestPlateGeo);

  const torsoMesh = new THREE.Mesh(torsoGeo, bodyMat);
  torsoMesh.position.y = 1.88;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);
  trackPart(torsoMesh, new THREE.Vector3(0.4, 0.65, -0.3), true);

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
  trackPart(cannonRim, new THREE.Vector3(-0.5, 0.9, 1.0), true);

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

  // Desert Serpent Articulated Whipping Tail (emerges visibly on +X flank and whips across +Z)
  const serpentTailGroup = new THREE.Group();
  serpentTailGroup.position.set(1.22, 0.52, -0.08);
  const tailSegments: THREE.Group[] = [];
  const tailSegGeo = new THREE.CylinderGeometry(0.36, 0.48, 0.86, 10);
  const tailBandGeo = new THREE.TorusGeometry(0.42, 0.08, 6, 12);
  const tailRattleGeo = new THREE.SphereGeometry(0.24, 10, 8);
  const tailTipGeo = new THREE.ConeGeometry(0.22, 0.95, 6);
  disposables.geometries.push(tailSegGeo, tailBandGeo, tailRattleGeo, tailTipGeo);
  let tailParent: THREE.Object3D = serpentTailGroup;
  for (let s = 0; s < 7; s++) {
    const scaleFactor = 1 - s * 0.11;
    const stepX = s === 0 ? 0 : 0.72 * (1 - (s - 1) * 0.095);
    const segPivot = new THREE.Group();
    segPivot.position.set(stepX, 0.03, 0);

    if (s < 5) {
      const segMesh = new THREE.Mesh(
        tailSegGeo,
        s % 2 === 0 ? bodyMat : serpentDarkBandMat,
      );
      segMesh.rotation.z = -Math.PI / 2;
      segMesh.position.x = 0.34 * scaleFactor;
      segMesh.scale.set(scaleFactor, scaleFactor, scaleFactor * 0.92);
      segMesh.castShadow = true;
      segPivot.add(segMesh);

      const band = new THREE.Mesh(tailBandGeo, goldTrimMat);
      band.rotation.y = Math.PI / 2;
      band.position.x = 0.18 * scaleFactor;
      band.scale.setScalar(scaleFactor * 0.95);
      segPivot.add(band);
    } else if (s === 5) {
      // Golden segmented rattlesnake rattle
      for (let rb = 0; rb < 3; rb++) {
        const bead = new THREE.Mesh(tailRattleGeo, goldTrimMat);
        bead.position.x = 0.14 + rb * 0.22;
        bead.scale.set(0.95, 1.0 - rb * 0.14, 0.95 - rb * 0.12);
        bead.castShadow = true;
        segPivot.add(bead);
      }
    } else {
      // Sharp glowing stinger tip
      const tipMesh = new THREE.Mesh(tailTipGeo, coreMat);
      tipMesh.rotation.z = -Math.PI / 2;
      tipMesh.position.x = 0.42;
      tipMesh.castShadow = true;
      segPivot.add(tipMesh);
    }

    tailParent.add(segPivot);
    tailSegments.push(segPivot);
    tailParent = segPivot;
  }
  serpentTailGroup.visible = false;
  bodyGroup.add(serpentTailGroup);
  trackPart(serpentTailGroup, new THREE.Vector3(0.95, 0.75, 0.4), true);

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
    trackPart(arm, new THREE.Vector3(side * 1.15, 0.75, 0.4), true);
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

  // --- 6. AZURE: Leviathan (Pure Organic Sea-Serpent: Whirlpool Vortex, Coiled Serpent Body, Manta Wings & Predatory Sea-Dragon Head) ---
  const leviathanHeadGroup = new THREE.Group();
  leviathanHeadGroup.visible = false;
  headGroup.add(leviathanHeadGroup);

  const leviathanVortexGroup = new THREE.Group();
  const leviathanTailGroup = new THREE.Group();
  const leviathanPectoralWings: { group: THREE.Group; side: -1 | 1 }[] = [];
  {
    // Custom predatory sea-dragon head mounted on headGroup (tilts on roars & stuns)
    const craniumGeo = new THREE.ConeGeometry(0.76, 1.85, 10);
    const snoutGeo = new THREE.ConeGeometry(0.54, 1.65, 10);
    const lowerJawGeo = new THREE.ConeGeometry(0.44, 1.45, 8);
    const fangGeo = new THREE.ConeGeometry(0.065, 0.34, 5);
    const lureStemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.48, 0.12),
      new THREE.Vector3(0, 1.28, 0.56),
      new THREE.Vector3(0, 1.02, 1.32),
      new THREE.Vector3(0, 0.58, 1.62),
    ]);
    const lureStemGeo = new THREE.TubeGeometry(lureStemCurve, 14, 0.055, 8, false);
    const cheekFrillGeo = new THREE.ConeGeometry(0.28, 1.35, 5);
    const dragonHornCurve = (side: -1 | 1) =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.34, 0.36, -0.08),
        new THREE.Vector3(side * 0.72, 0.92, -0.68),
        new THREE.Vector3(side * 0.92, 1.35, -1.25),
      ]);
    const eyeSlitGeo = new THREE.SphereGeometry(0.18, 10, 8);
    disposables.geometries.push(
      craniumGeo,
      snoutGeo,
      lowerJawGeo,
      fangGeo,
      lureStemGeo,
      cheekFrillGeo,
      eyeSlitGeo,
    );

    const cranium = new THREE.Mesh(craniumGeo, leviathanScaleMat);
    cranium.rotation.x = Math.PI / 2 - 0.14;
    cranium.scale.set(1.12, 1.05, 0.85);
    cranium.position.set(0, 0.08, 0.05);
    cranium.castShadow = true;
    leviathanHeadGroup.add(cranium);

    const upperSnout = new THREE.Mesh(snoutGeo, leviathanScaleMat);
    upperSnout.position.set(0, 0.05, 0.92);
    upperSnout.rotation.x = Math.PI / 2 + 0.08;
    upperSnout.scale.set(1.05, 1.0, 0.68);
    upperSnout.castShadow = true;
    leviathanHeadGroup.add(upperSnout);

    const snoutCrest = new THREE.Mesh(cheekFrillGeo, leviathanBellyMat);
    snoutCrest.position.set(0, 0.38, 0.72);
    snoutCrest.rotation.x = -Math.PI / 2 + 0.25;
    snoutCrest.scale.set(0.38, 0.9, 0.8);
    leviathanHeadGroup.add(snoutCrest);

    const lowerJaw = new THREE.Mesh(lowerJawGeo, leviathanBellyMat);
    lowerJaw.position.set(0, -0.28, 0.78);
    lowerJaw.rotation.x = Math.PI / 2 + 0.32;
    lowerJaw.scale.set(0.95, 1.0, 0.55);
    lowerJaw.castShadow = true;
    leviathanHeadGroup.add(lowerJaw);

    // Sharp glowing sea-serpent fangs along upper & lower jaws
    for (const side of [-1, 1] as const) {
      for (let f = 0; f < 3; f++) {
        const upperFang = new THREE.Mesh(fangGeo, pearlWhiteMat);
        upperFang.position.set(side * (0.26 - f * 0.045), -0.1, 0.95 + f * 0.24);
        upperFang.rotation.x = Math.PI;
        leviathanHeadGroup.add(upperFang);

        const lowerFang = new THREE.Mesh(fangGeo, pearlWhiteMat);
        lowerFang.position.set(side * (0.21 - f * 0.04), -0.24, 0.86 + f * 0.22);
        lowerFang.rotation.x = 0.25;
        lowerFang.scale.setScalar(0.8);
        leviathanHeadGroup.add(lowerFang);
      }

      // Swept-back aquatic sea-dragon horns
      const dHornGeo = new THREE.TubeGeometry(dragonHornCurve(side), 12, 0.11, 7, false);
      disposables.geometries.push(dHornGeo);
      const dHorn = new THREE.Mesh(dHornGeo, leviathanBellyMat);
      dHorn.castShadow = true;
      leviathanHeadGroup.add(dHorn);

      // Glowing lateral serpent eye + armored brow ridge
      const sEye = new THREE.Mesh(eyeSlitGeo, eyeMat);
      sEye.position.set(side * 0.44, 0.12, 0.54);
      sEye.scale.set(0.65, 0.58, 1.35);
      sEye.rotation.y = side * 0.36;
      leviathanHeadGroup.add(sEye);

      // Flared bioluminescent cheek gill fins
      for (let gIdx = 0; gIdx < 3; gIdx++) {
        const gillFin = new THREE.Mesh(cheekFrillGeo, leviathanMembraneMat);
        gillFin.position.set(side * (0.64 + gIdx * 0.12), 0.18 - gIdx * 0.2, -0.05 - gIdx * 0.06);
        gillFin.rotation.z = side * -(1.1 + gIdx * 0.22);
        gillFin.rotation.x = -0.25;
        gillFin.scale.set(0.45, 0.85 - gIdx * 0.1, 0.24);
        leviathanHeadGroup.add(gillFin);
      }
    }

    // Abyssal glowing angler lure arching over forehead
    const lureStem = new THREE.Mesh(lureStemGeo, leviathanBellyMat);
    leviathanHeadGroup.add(lureStem);
    const lureBulb = new THREE.Mesh(smallSphereGeo, eyeMat);
    lureBulb.position.set(0, 0.54, 1.64);
    lureBulb.scale.setScalar(1.15);
    leviathanHeadGroup.add(lureBulb);

    // Body Group inside islandFormGroups.azure (NOT in crumbleParts directly; its subparts are in crumbleParts)
    const g = new THREE.Group();
    g.visible = false;
    bodyGroup.add(g);
    islandFormGroups.azure = g;

    // 1. Swirling Whirlpool Vortex Base at y = 0
    leviathanVortexGroup.position.set(0, 0.08, 0);
    g.add(leviathanVortexGroup);

    const vortexRing1Geo = new THREE.TorusGeometry(2.15, 0.16, 10, 36);
    const vortexRing2Geo = new THREE.TorusGeometry(1.55, 0.14, 10, 32);
    const vortexConeGeo = new THREE.CylinderGeometry(1.95, 0.9, 0.72, 16, 1, true);
    disposables.geometries.push(vortexRing1Geo, vortexRing2Geo, vortexConeGeo);

    const vRing1 = new THREE.Mesh(vortexRing1Geo, leviathanMembraneMat);
    vRing1.rotation.x = Math.PI / 2;
    vRing1.position.y = 0.08;
    leviathanVortexGroup.add(vRing1);

    const vRing2 = new THREE.Mesh(vortexRing2Geo, leviathanBellyMat);
    vRing2.rotation.x = Math.PI / 2;
    vRing2.position.y = 0.28;
    leviathanVortexGroup.add(vRing2);

    const vSwirl = new THREE.Mesh(vortexConeGeo, leviathanScaleMat);
    vSwirl.position.y = 0.22;
    leviathanVortexGroup.add(vSwirl);

    for (let w = 0; w < 6; w++) {
      const wa = (w / 6) * Math.PI * 2;
      const waveCrest = new THREE.Mesh(cheekFrillGeo, leviathanMembraneMat);
      waveCrest.position.set(Math.cos(wa) * 2.05, 0.35, Math.sin(wa) * 2.05);
      waveCrest.rotation.y = -wa;
      waveCrest.rotation.z = -0.78;
      waveCrest.scale.set(0.75, 0.85, 0.3);
      leviathanVortexGroup.add(waveCrest);
    }
    trackPart(leviathanVortexGroup, new THREE.Vector3(0, 0.5, 0.4));

    // 2. Muscular S-Curve Coiled Sea-Serpent Body & Hooded Chest Armor (replacing stone torso)
    const serpentTorsoGroup = new THREE.Group();
    g.add(serpentTorsoGroup);

    const spineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 0.25, -0.85),
      new THREE.Vector3(1.15, 0.75, -0.35),
      new THREE.Vector3(0.45, 1.48, 0.25),
      new THREE.Vector3(-0.35, 2.38, 0.05),
      new THREE.Vector3(0, 3.35, 0.14),
      new THREE.Vector3(0, 3.85, 0.16),
    ]);
    const spineGeo = new THREE.TubeGeometry(spineCurve, 34, 0.72, 12, false);
    disposables.geometries.push(spineGeo);
    const spineMesh = new THREE.Mesh(spineGeo, leviathanScaleMat);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    serpentTorsoGroup.add(spineMesh);

    // Tapered sculptural chest/neck collar segments + pale ventral seafoam belly plates
    const chestCollarPoints = [
      { y: 1.05, z: 0.45, rx: 1.08, ry: 0.34, rz: 0.86 },
      { y: 1.52, z: 0.56, rx: 1.18, ry: 0.36, rz: 0.82 },
      { y: 2.02, z: 0.42, rx: 1.06, ry: 0.34, rz: 0.76 },
      { y: 2.52, z: 0.26, rx: 0.92, ry: 0.32, rz: 0.72 },
      { y: 3.04, z: 0.18, rx: 0.76, ry: 0.3, rz: 0.66 },
      { y: 3.52, z: 0.16, rx: 0.64, ry: 0.28, rz: 0.62 },
    ];
    const plateCylGeo = new THREE.CylinderGeometry(0.86, 0.94, 0.58, 12);
    const bellyScaleGeo = new THREE.BoxGeometry(1.05, 0.32, 0.34);
    disposables.geometries.push(plateCylGeo, bellyScaleGeo);

    chestCollarPoints.forEach((pt, idx) => {
      const seg = new THREE.Mesh(plateCylGeo, leviathanScaleMat);
      seg.position.set(0, pt.y, pt.z - 0.15);
      seg.scale.set(pt.rx, pt.ry * 2.2, pt.rz);
      seg.castShadow = true;
      serpentTorsoGroup.add(seg);

      const belly = new THREE.Mesh(bellyScaleGeo, leviathanBellyMat);
      belly.position.set(0, pt.y, pt.z + 0.36);
      belly.scale.set(pt.rx * 0.82, 1.0, 1.0);
      belly.rotation.x = -0.14;
      serpentTorsoGroup.add(belly);

      // Bioluminescent dorsal spine fins down the back
      if (idx >= 1) {
        const dorsalSpine = new THREE.Mesh(cheekFrillGeo, leviathanMembraneMat);
        dorsalSpine.position.set(0, pt.y + 0.15, pt.z - 0.85);
        dorsalSpine.rotation.x = -0.82;
        dorsalSpine.scale.set(0.32, 0.95 + (idx % 2) * 0.25, 0.75);
        serpentTorsoGroup.add(dorsalSpine);
      }
    });

    // Glowing abyssal gill ribs flanking the upper serpent neck/chest
    for (const side of [-1, 1] as const) {
      for (let r = 0; r < 3; r++) {
        const gill = new THREE.Mesh(bellyScaleGeo, coreMat);
        gill.position.set(side * (0.95 - r * 0.06), 2.15 + r * 0.38, 0.28);
        gill.rotation.y = side * 0.48;
        gill.rotation.z = side * -0.24;
        gill.scale.set(0.45, 0.32, 0.32);
        serpentTorsoGroup.add(gill);
      }
    }
    trackPart(serpentTorsoGroup, new THREE.Vector3(0.35, 0.9, 0.5));

    // 3. Sweeping Coiled Serpent Tail & Forked Caudal Fin Fluke
    leviathanTailGroup.position.set(-0.95, 0.35, -0.85);
    g.add(leviathanTailGroup);

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-1.35, 0.35, -0.65),
      new THREE.Vector3(-1.85, 1.25, -0.15),
      new THREE.Vector3(-1.45, 2.25, 0.45),
      new THREE.Vector3(-2.15, 3.05, 0.2),
    ]);
    const tailBodyGeo = new THREE.TubeGeometry(tailCurve, 26, 0.36, 10, false);
    const flukeFinGeo = new THREE.ConeGeometry(0.45, 1.45, 5);
    disposables.geometries.push(tailBodyGeo, flukeFinGeo);

    const tailMesh = new THREE.Mesh(tailBodyGeo, leviathanScaleMat);
    tailMesh.castShadow = true;
    leviathanTailGroup.add(tailMesh);

    const flukeTop = new THREE.Mesh(flukeFinGeo, leviathanMembraneMat);
    flukeTop.position.set(-2.32, 3.45, 0.16);
    flukeTop.rotation.z = 0.42;
    flukeTop.scale.set(0.35, 1.05, 0.95);
    leviathanTailGroup.add(flukeTop);

    const flukeBot = new THREE.Mesh(flukeFinGeo, leviathanMembraneMat);
    flukeBot.position.set(-2.45, 2.85, 0.24);
    flukeBot.rotation.z = 1.65;
    flukeBot.scale.set(0.32, 0.88, 0.85);
    leviathanTailGroup.add(flukeBot);
    trackPart(leviathanTailGroup, new THREE.Vector3(-1.1, 0.85, -0.7));

    // 4. Twin Flaring Manta-Wing Pectoral Fins flanking the chest
    for (const side of [-1, 1] as const) {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.96, 2.38, 0.16);
      wingPivot.rotation.z = side * 0.15;
      wingPivot.rotation.y = side * -0.22;

      const pectoralWing = createWingMesh(2.55, 1.25, leviathanMembraneMat, disposables);
      if (side === -1) {
        pectoralWing.scale.x = -1;
      }
      wingPivot.add(pectoralWing);

      // Armored fin leading-edge bone spine
      const boneSpine = new THREE.Mesh(cheekFrillGeo, leviathanBellyMat);
      boneSpine.position.set(side * 1.15, 0.38, 0.04);
      boneSpine.rotation.z = side * -1.18;
      boneSpine.scale.set(0.34, 1.65, 0.34);
      wingPivot.add(boneSpine);

      g.add(wingPivot);
      leviathanPectoralWings.push({ group: wingPivot, side });
      trackPart(wingPivot, new THREE.Vector3(side * 1.25, 0.95, 0.2));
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

  // --- 8. SUNSTONE: Desert Serpent (Full Coiled Cobra Body, Fanged Viper Head, Flared Hood & Solar Crown) ---
  const serpentHeadGroup = new THREE.Group();
  serpentHeadGroup.visible = false;
  headGroup.add(serpentHeadGroup);
  const serpentTongueGroup = new THREE.Group();
  serpentTongueGroup.position.set(0, -0.24, 1.34);
  serpentHeadGroup.add(serpentTongueGroup);

  {
    // 1. Viper Head inside headGroup (tracks stun/idle/attack head animations automatically)
    const viperCraniumGeo = new THREE.CylinderGeometry(0.58, 0.78, 0.96, 6);
    const viperSnoutGeo = new THREE.ConeGeometry(0.64, 1.28, 6);
    const viperJawGeo = new THREE.BoxGeometry(0.84, 0.24, 1.22);
    const fangGeo = new THREE.ConeGeometry(0.085, 0.42, 6);
    const tongueStemGeo = new THREE.CylinderGeometry(0.032, 0.04, 0.56, 6);
    const tongueForkGeo = new THREE.ConeGeometry(0.032, 0.28, 5);
    const serpentEyeSlitGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const pupilSlitGeo = new THREE.BoxGeometry(0.055, 0.22, 0.08);
    const sunDiscGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.16, 18);
    const discRimGeo = new THREE.TorusGeometry(0.62, 0.075, 8, 22);
    disposables.geometries.push(
      viperCraniumGeo,
      viperSnoutGeo,
      viperJawGeo,
      fangGeo,
      tongueStemGeo,
      tongueForkGeo,
      serpentEyeSlitGeo,
      pupilSlitGeo,
      sunDiscGeo,
      discRimGeo,
    );

    const viperCranium = new THREE.Mesh(viperCraniumGeo, serpentScaleMat);
    viperCranium.position.set(0, 0.08, 0.05);
    viperCranium.scale.set(1.24, 0.58, 1.22);
    viperCranium.castShadow = true;
    serpentHeadGroup.add(viperCranium);

    const viperSnout = new THREE.Mesh(viperSnoutGeo, serpentScaleMat);
    viperSnout.rotation.x = Math.PI / 2;
    viperSnout.position.set(0, 0.06, 0.78);
    viperSnout.scale.set(1.06, 1.0, 0.54);
    viperSnout.castShadow = true;
    serpentHeadGroup.add(viperSnout);

    const upperJawTrim = new THREE.Mesh(viperSnoutGeo, serpentDarkBandMat);
    upperJawTrim.rotation.x = Math.PI / 2;
    upperJawTrim.position.set(0, 0.18, 0.72);
    upperJawTrim.scale.set(0.75, 0.85, 0.34);
    serpentHeadGroup.add(upperJawTrim);

    const lowerJaw = new THREE.Mesh(viperJawGeo, serpentBellyMat);
    lowerJaw.position.set(0, -0.32, 0.58);
    lowerJaw.rotation.x = 0.28;
    lowerJaw.castShadow = true;
    serpentHeadGroup.add(lowerJaw);

    for (const side of [-1, 1] as const) {
      // Angled brow ridge
      const brow = new THREE.Mesh(viperJawGeo, serpentDarkBandMat);
      brow.position.set(side * 0.42, 0.25, 0.52);
      brow.scale.set(0.45, 0.58, 0.52);
      brow.rotation.z = side * -0.28;
      brow.rotation.y = side * 0.32;
      serpentHeadGroup.add(brow);

      // Glowing serpent eye + vertical viper pupil slit
      const sEye = new THREE.Mesh(serpentEyeSlitGeo, eyeMat);
      sEye.position.set(side * 0.44, 0.1, 0.62);
      sEye.scale.set(0.7, 0.62, 1.25);
      sEye.rotation.y = side * 0.36;
      serpentHeadGroup.add(sEye);

      const pupil = new THREE.Mesh(pupilSlitGeo, obsidianMat);
      pupil.position.set(side * 0.5, 0.1, 0.74);
      pupil.rotation.y = side * 0.36;
      serpentHeadGroup.add(pupil);

      // Curved ivory fangs
      const fang = new THREE.Mesh(fangGeo, serpentFangMat);
      fang.position.set(side * 0.26, -0.15, 1.06);
      fang.rotation.x = Math.PI + 0.18;
      serpentHeadGroup.add(fang);
    }

    // Forked crimson serpent tongue
    const tStem = new THREE.Mesh(tongueStemGeo, serpentTongueMat);
    tStem.rotation.x = Math.PI / 2;
    tStem.position.set(0, 0, 0.22);
    serpentTongueGroup.add(tStem);
    for (const side of [-1, 1] as const) {
      const tFork = new THREE.Mesh(tongueForkGeo, serpentTongueMat);
      tFork.position.set(side * 0.08, -0.02, 0.56);
      tFork.rotation.x = Math.PI / 2;
      tFork.rotation.z = side * -0.45;
      serpentTongueGroup.add(tFork);
    }

    // Flared King Cobra Hood framing neck & head
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0, -1.25);
    hoodShape.quadraticCurveTo(1.75, -0.65, 1.65, 0.48);
    hoodShape.quadraticCurveTo(1.22, 1.18, 0, 1.26);
    hoodShape.quadraticCurveTo(-1.22, 1.18, -1.65, 0.48);
    hoodShape.quadraticCurveTo(-1.75, -0.65, 0, -1.25);

    const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 16,
    });
    hoodGeo.translate(0, 0, -0.11);
    hoodGeo.computeVertexNormals();
    disposables.geometries.push(hoodGeo);

    const cobraHood = new THREE.Mesh(hoodGeo, serpentScaleMat);
    cobraHood.position.set(0, -0.22, -0.34);
    cobraHood.castShadow = true;
    serpentHeadGroup.add(cobraHood);

    const cobraHoodInner = new THREE.Mesh(hoodGeo, serpentBellyMat);
    cobraHoodInner.position.set(0, -0.24, -0.22);
    cobraHoodInner.scale.set(0.84, 0.84, 0.45);
    serpentHeadGroup.add(cobraHoodInner);

    for (const side of [-1, 1] as const) {
      const hoodTrim = new THREE.Mesh(branchGeo, goldTrimMat);
      hoodTrim.position.set(side * 1.12, -0.15, -0.18);
      hoodTrim.rotation.z = side * -0.24;
      hoodTrim.scale.set(0.55, 1.25, 0.55);
      serpentHeadGroup.add(hoodTrim);

      const hoodSpot = new THREE.Mesh(smallSphereGeo, coreMat);
      hoodSpot.position.set(side * 0.92, 0.14, -0.12);
      hoodSpot.scale.set(1.1, 1.35, 0.4);
      serpentHeadGroup.add(hoodSpot);
    }

    // Pharaonic Solar Disc & Crown above forehead
    const sunDisc = new THREE.Mesh(sunDiscGeo, eyeMat);
    sunDisc.position.set(0, 1.24, 0.04);
    sunDisc.rotation.x = Math.PI / 2;
    serpentHeadGroup.add(sunDisc);

    const discRim = new THREE.Mesh(discRimGeo, goldTrimMat);
    discRim.position.set(0, 1.24, 0.04);
    serpentHeadGroup.add(discRim);

    // 2. Coiled Muscular Snake Body inside islandFormGroups.sunstone (no boxy torso/arms)
    const g = makeIslandFormGroup('sunstone');

    // Grounded Desert Sand Dune Nest at y = 0
    const sandProfile = [
      new THREE.Vector2(0.0, 0.48),
      new THREE.Vector2(1.05, 0.42),
      new THREE.Vector2(1.85, 0.16),
      new THREE.Vector2(2.45, -0.08),
      new THREE.Vector2(2.58, -0.38),
      new THREE.Vector2(0.0, -0.38),
    ];
    const sandMoundGeo = new THREE.LatheGeometry(sandProfile, 18);
    const duneRingGeo = new THREE.TorusGeometry(2.05, 0.18, 8, 28);
    disposables.geometries.push(sandMoundGeo, duneRingGeo);

    const sandNestGroup = new THREE.Group();
    const sandMound = new THREE.Mesh(sandMoundGeo, serpentSandMat);
    sandMound.receiveShadow = true;
    sandMound.castShadow = true;
    sandNestGroup.add(sandMound);
    const duneRing = new THREE.Mesh(duneRingGeo, goldTrimMat);
    duneRing.rotation.x = Math.PI / 2;
    duneRing.position.y = 0.08;
    duneRing.scale.set(1.05, 1.05, 0.5);
    sandNestGroup.add(duneRing);
    g.add(sandNestGroup);
    trackPart(sandNestGroup, new THREE.Vector3(0, -0.25, 0.35));

    // Coiled Lower Serpent Trunk + Upright Cobra S-Curve Neck
    const coilBodyGroup = new THREE.Group();
    g.add(coilBodyGroup);

    const baseCoilCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.22, 0.52, -0.08),
      new THREE.Vector3(0.88, 0.48, 1.15),
      new THREE.Vector3(-0.92, 0.54, 1.08),
      new THREE.Vector3(-1.48, 0.68, -0.28),
      new THREE.Vector3(-0.52, 0.88, -1.24),
      new THREE.Vector3(1.02, 1.06, -0.82),
      new THREE.Vector3(0.42, 1.56, 0.24),
    ]);
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, 1.52, 0.24),
      new THREE.Vector3(-0.22, 2.15, 0.36),
      new THREE.Vector3(-0.08, 2.86, 0.24),
      new THREE.Vector3(0, 3.45, 0.18),
      new THREE.Vector3(0, 3.85, 0.18),
    ]);
    const baseCoilGeo = new THREE.TubeGeometry(baseCoilCurve, 44, 0.58, 12, false);
    const neckGeo = new THREE.TubeGeometry(neckCurve, 28, 0.54, 12, false);
    const neckBandGeo = new THREE.TorusGeometry(0.56, 0.09, 6, 14);
    const bellyScuteGeo = new THREE.BoxGeometry(0.92, 0.28, 0.34);
    const solarCollarGeo = new THREE.TorusGeometry(0.76, 0.11, 8, 22);
    disposables.geometries.push(
      baseCoilGeo,
      neckGeo,
      neckBandGeo,
      bellyScuteGeo,
      solarCollarGeo,
    );

    const baseCoilMesh = new THREE.Mesh(baseCoilGeo, serpentScaleMat);
    baseCoilMesh.castShadow = true;
    baseCoilMesh.receiveShadow = true;
    coilBodyGroup.add(baseCoilMesh);

    // Dark viper cross-bands along the coiled lower body
    for (let b = 0; b < 9; b++) {
      const t = 0.08 + b * 0.1;
      const pt = baseCoilCurve.getPoint(t);
      const tangent = baseCoilCurve.getTangent(t);
      const band = new THREE.Mesh(neckBandGeo, b % 2 === 0 ? serpentDarkBandMat : goldTrimMat);
      band.position.copy(pt);
      band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
      band.scale.setScalar(1.06);
      coilBodyGroup.add(band);
    }
    trackPart(coilBodyGroup, new THREE.Vector3(-0.6, 0.55, 0.45));

    // Upright Cobra Chest/Neck with Golden Belly Scutes & Solar Collar
    const serpentNeckGroup = new THREE.Group();
    g.add(serpentNeckGroup);

    const neckMesh = new THREE.Mesh(neckGeo, serpentScaleMat);
    neckMesh.castShadow = true;
    neckMesh.receiveShadow = true;
    serpentNeckGroup.add(neckMesh);

    const bellyPoints = [
      { x: 0.25, y: 1.48, z: 0.68, sx: 1.05 },
      { x: 0.04, y: 1.9, z: 0.72, sx: 1.12 },
      { x: -0.1, y: 2.34, z: 0.68, sx: 1.04 },
      { x: -0.06, y: 2.78, z: 0.58, sx: 0.94 },
      { x: 0, y: 3.22, z: 0.48, sx: 0.84 },
    ];
    bellyPoints.forEach((bp, idx) => {
      const scute = new THREE.Mesh(
        bellyScuteGeo,
        idx % 2 === 0 ? serpentBellyMat : goldTrimMat,
      );
      scute.position.set(bp.x, bp.y, bp.z);
      scute.scale.set(bp.sx, 1.0, 0.85);
      scute.rotation.x = -0.16;
      serpentNeckGroup.add(scute);

      const dorsalRidge = new THREE.Mesh(spikeGeo, serpentDarkBandMat);
      dorsalRidge.position.set(bp.x * 0.5, bp.y + 0.08, bp.z - 0.95);
      dorsalRidge.rotation.x = -0.78;
      dorsalRidge.scale.set(0.35, 0.65, 0.35);
      serpentNeckGroup.add(dorsalRidge);
    });

    // Golden Pharaonic Collar framing the glowing solar chestCore at (0, 1.48, 1.16)
    const solarCollar = new THREE.Mesh(solarCollarGeo, goldTrimMat);
    solarCollar.position.set(0, 1.48, 1.08);
    serpentNeckGroup.add(solarCollar);
    trackPart(serpentNeckGroup, new THREE.Vector3(0.2, 1.05, 0.6));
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

  // Animated part arrays for Islands 16-30
  const ferrisSpinners: THREE.Object3D[] = [];
  const orreryRings: THREE.Object3D[] = [];
  const propellerRotors: THREE.Object3D[] = [];
  const reelWheels: THREE.Object3D[] = [];

  // --- 16. SHIPWRECK: Dread Captain Hull (Tattered Mast Spine, Ship Prow Crest & Swinging Anchor) ---
  {
    const g = makeIslandFormGroup('shipwreck');
    const mastPole = new THREE.Mesh(pillarColGeo, woodMat);
    mastPole.position.set(0, 3.6, -0.75);
    mastPole.scale.set(0.65, 2.2, 0.65);
    g.add(mastPole);
    const yardArm = new THREE.Mesh(bladeGeo, woodMat);
    yardArm.position.set(0, 4.45, -0.75);
    yardArm.rotation.z = Math.PI / 2;
    yardArm.scale.set(1.2, 1.35, 1.8);
    g.add(yardArm);
    const sailWing = createWingMesh(2.6, 1.25, pearlWhiteMat, disposables);
    sailWing.position.set(-1.3, 3.55, -0.82);
    g.add(sailWing);
    const prowHorn = new THREE.Mesh(spikeGeo, woodMat);
    prowHorn.position.set(0, 4.65, 0.65);
    prowHorn.rotation.x = 0.85;
    prowHorn.scale.set(0.95, 1.15, 0.95);
    g.add(prowHorn);
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 6, 16), goldTrimMat);
    disposables.geometries.push(wheelRing.geometry);
    wheelRing.position.set(0, 2.3, -0.68);
    g.add(wheelRing);
  }

  // --- 17. CHECKMATE: Grandmaster Rook (Castle Battlement Shoulders & Royal King Crown) ---
  {
    const g = makeIslandFormGroup('checkmate');
    for (const side of [-1, 1] as const) {
      const rookTower = new THREE.Mesh(pillarColGeo, pearlWhiteMat);
      rookTower.position.set(side * 1.95, 3.25, 0.12);
      rookTower.scale.set(1.25, 0.95, 1.25);
      g.add(rookTower);
      for (let m = -1; m <= 1; m += 2) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), obsidianMat);
        disposables.geometries.push(merlon.geometry);
        merlon.position.set(side * 1.95 + m * 0.24, 4.18, 0.12);
        g.add(merlon);
      }
    }
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.12, 8, 18), goldTrimMat);
    disposables.geometries.push(crownBand.geometry);
    crownBand.rotation.x = Math.PI / 2;
    crownBand.position.set(0, 4.68, 0.18);
    g.add(crownBand);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.18), goldTrimMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.18), goldTrimMat);
    disposables.geometries.push(crossV.geometry, crossH.geometry);
    crossV.position.set(0, 5.15, 0.18);
    crossH.position.set(0, 5.25, 0.18);
    g.add(crossV, crossH);
  }

  // --- 18. WONDERPARK: Carny Colossus (Spinning Neon Ferris Wheel Halo & Striped Canopy Pauldrons) ---
  {
    const g = makeIslandFormGroup('wonderpark');
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 2.95, -0.88);
    const rimGeo = new THREE.TorusGeometry(2.25, 0.1, 8, 24);
    disposables.geometries.push(rimGeo);
    wheelGroup.add(new THREE.Mesh(rimGeo, goldTrimMat));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(branchGeo, pearlWhiteMat);
      spoke.scale.set(0.55, 1.95, 0.55);
      spoke.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
      spoke.rotation.z = a - Math.PI / 2;
      wheelGroup.add(spoke);
      const pod = new THREE.Mesh(smallSphereGeo, k % 2 === 0 ? eyeMat : coreMat);
      pod.scale.setScalar(1.25);
      pod.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0);
      wheelGroup.add(pod);
    }
    g.add(wheelGroup);
    ferrisSpinners.push(wheelGroup);
    const jesterHatL = new THREE.Mesh(spikeGeo, armorMat);
    jesterHatL.position.set(-0.55, 4.9, 0.2);
    jesterHatL.rotation.z = 0.48;
    const jesterHatR = new THREE.Mesh(spikeGeo, eyeMat);
    jesterHatR.position.set(0.55, 4.9, 0.2);
    jesterHatR.rotation.z = -0.48;
    g.add(jesterHatL, jesterHatR);
  }

  // --- 19. FOSSIL: Rex Ossuary (Prehistoric Horned Skull Crest, Ribcage Chest & Fossil Tail) ---
  {
    const g = makeIslandFormGroup('fossil');
    for (let r = 0; r < 4; r++) {
      const ribL = new THREE.Mesh(branchGeo, pearlWhiteMat);
      ribL.position.set(-0.85, 1.35 + r * 0.42, 0.72);
      ribL.rotation.z = 0.95;
      ribL.rotation.y = 0.35;
      const ribR = new THREE.Mesh(branchGeo, pearlWhiteMat);
      ribR.position.set(0.85, 1.35 + r * 0.42, 0.72);
      ribR.rotation.z = -0.95;
      ribR.rotation.y = -0.35;
      g.add(ribL, ribR);
    }
    const dinoSnout = new THREE.Mesh(dragonSnoutGeo, pearlWhiteMat);
    dinoSnout.position.set(0, 3.85, 1.02);
    dinoSnout.rotation.x = Math.PI / 2;
    dinoSnout.scale.set(1.25, 1.25, 1.1);
    g.add(dinoSnout);
    for (const side of [-1, 1] as const) {
      const browHorn = new THREE.Mesh(spikeGeo, serpentFangMat);
      browHorn.position.set(side * 0.56, 4.65, 0.55);
      browHorn.rotation.x = 0.55;
      browHorn.rotation.z = side * -0.25;
      g.add(browHorn);
    }
  }

  // --- 20. REELWORLD: Director Reel (Spinning Twin Cinema Film Reels & Spotlight Cyclops Lens) ---
  {
    const g = makeIslandFormGroup('reelworld');
    for (const side of [-1, 1] as const) {
      const reel = createGearMesh(0.92, 6, 0.2, goldTrimMat, disposables);
      reel.position.set(side * 1.22, 4.92, -0.15);
      g.add(reel);
      reelWheels.push(reel);
    }
    const lensBarrel = new THREE.Mesh(pillarColGeo, obsidianMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0, 3.9, 0.92);
    lensBarrel.scale.set(1.15, 0.48, 1.15);
    g.add(lensBarrel);
    const lensGlass = new THREE.Mesh(smallSphereGeo, eyeMat);
    lensGlass.position.set(0, 3.9, 1.22);
    lensGlass.scale.set(1.35, 1.35, 0.65);
    g.add(lensGlass);
    const spotlight = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.8, 12, 1, true), beaconMat);
    disposables.geometries.push(spotlight.geometry);
    spotlight.position.set(0, 3.9, 2.55);
    spotlight.rotation.x = -Math.PI / 2;
    g.add(spotlight);
  }

  // --- 21. MELODY: Maestro Forte (Golden Pipe Organ Crown & Curved Harp Wings) ---
  {
    const g = makeIslandFormGroup('melody');
    for (let p = -2; p <= 2; p++) {
      const h = 1.6 - Math.abs(p) * 0.25;
      const pipe = new THREE.Mesh(pillarColGeo, goldTrimMat);
      pipe.position.set(p * 0.38, 4.8 + h * 0.35, -0.35);
      pipe.scale.set(0.42, h, 0.42);
      g.add(pipe);
    }
    for (const side of [-1, 1] as const) {
      const harpWing = createWingMesh(2.5, 1.15, goldTrimMat, disposables);
      harpWing.position.set(side * 1.15, 2.8, -0.68);
      if (side === -1) harpWing.scale.x = -1;
      g.add(harpWing);
    }
  }

  // --- 22. CROWN: Emperor Aurelius (High Royal Crown, Velvet Mantle & Ceremonial Halberds) ---
  {
    const g = makeIslandFormGroup('crown');
    for (let c = -2; c <= 2; c++) {
      const peak = new THREE.Mesh(spikeGeo, c === 0 ? coreMat : goldTrimMat);
      peak.position.set(c * 0.32, 4.78 + (2 - Math.abs(c)) * 0.14, 0.22);
      peak.scale.set(0.5, 0.72 + (2 - Math.abs(c)) * 0.15, 0.5);
      g.add(peak);
    }
    for (const side of [-1, 1] as const) {
      const halberd = new THREE.Mesh(bladeGeo, goldTrimMat);
      halberd.position.set(side * 2.25, 2.85, 0.45);
      halberd.scale.set(1.1, 1.3, 1.1);
      g.add(halberd);
    }
  }

  // --- 23. BUILDERS: Foreman Crane (Yellow Steel Girder Boom & Wrecking Ball Fist) ---
  {
    const g = makeIslandFormGroup('builders');
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.8, 0.48), goldTrimMat);
    disposables.geometries.push(boom.geometry);
    boom.position.set(-1.35, 3.9, -0.55);
    boom.rotation.z = -0.52;
    g.add(boom);
    const hardhat = new THREE.Mesh(new THREE.SphereGeometry(0.86, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), goldTrimMat);
    disposables.geometries.push(hardhat.geometry);
    hardhat.position.set(0, 4.28, 0.18);
    g.add(hardhat);
    const wreckBall = new THREE.Mesh(boulderGeo, obsidianMat);
    wreckBall.position.set(2.12, 1.15, 0.45);
    wreckBall.scale.setScalar(1.32);
    g.add(wreckBall);
  }

  // --- 24. STARWATCH: Astral Orrery (3 Gyroscopic Brass Star Rings & Telescope Visor) ---
  {
    const g = makeIslandFormGroup('starwatch');
    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Group();
      ring.position.set(0, 2.75, -0.65);
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(2.1 + r * 0.38, 0.075, 8, 30),
        r === 1 ? coreMat : goldTrimMat,
      );
      disposables.geometries.push(torus.geometry);
      ring.add(torus);
      ring.rotation.set(r * 0.65, r * 0.42, 0);
      g.add(ring);
      orreryRings.push(ring);
    }
    const visorTube = new THREE.Mesh(pillarColGeo, brassMat);
    visorTube.rotation.x = Math.PI / 2;
    visorTube.position.set(0.32, 3.92, 0.85);
    visorTube.scale.set(0.85, 0.62, 0.85);
    g.add(visorTube);
  }

  // --- 25. PAPERFOLD: Origami Shogun (Faceted Paper Crane Wings & Folded Samurai Kabuto) ---
  {
    const g = makeIslandFormGroup('paperfold');
    for (const side of [-1, 1] as const) {
      const paperWing = createWingMesh(2.8, 1.3, pearlWhiteMat, disposables);
      paperWing.position.set(side * 1.0, 2.95, -0.75);
      paperWing.rotation.z = side * 0.3;
      if (side === -1) paperWing.scale.x = -1;
      g.add(paperWing);
    }
    const foldHornL = new THREE.Mesh(spikeGeo, armorMat);
    foldHornL.position.set(-0.68, 4.85, 0.25);
    foldHornL.rotation.z = 0.58;
    const foldHornR = new THREE.Mesh(spikeGeo, armorMat);
    foldHornR.position.set(0.68, 4.85, 0.25);
    foldHornR.rotation.z = -0.58;
    g.add(foldHornL, foldHornR);
  }

  // --- 26. SKYPORT: Jetstream Admiral (Spinning Shoulder Turbine Propellers & Swept Delta Wings) ---
  {
    const g = makeIslandFormGroup('skyport');
    for (const side of [-1, 1] as const) {
      const jetWing = createWingMesh(3.0, 1.05, pearlWhiteMat, disposables);
      jetWing.position.set(side * 1.15, 2.65, -0.75);
      jetWing.rotation.z = side * -0.15;
      if (side === -1) jetWing.scale.x = -1;
      g.add(jetWing);

      const propGroup = new THREE.Group();
      propGroup.position.set(side * 1.95, 3.35, 0.55);
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 0.06), goldTrimMat);
      const bladeB = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.18, 0.06), goldTrimMat);
      disposables.geometries.push(bladeA.geometry, bladeB.geometry);
      propGroup.add(bladeA, bladeB);
      g.add(propGroup);
      propellerRotors.push(propGroup);
    }
  }

  // --- 27. CIRCUS: Ringmaster Tophat (Tall Striped Tophat Crown & Twin Shoulder Cannons) ---
  {
    const g = makeIslandFormGroup('circus');
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.14, 16), obsidianMat);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.68, 1.35, 16), armorMat);
    const hatRibbon = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.22, 16), goldTrimMat);
    disposables.geometries.push(hatBrim.geometry, hatCrown.geometry, hatRibbon.geometry);
    hatBrim.position.set(0, 4.48, 0.18);
    hatCrown.position.set(0, 5.18, 0.18);
    hatRibbon.position.set(0, 4.68, 0.18);
    g.add(hatBrim, hatCrown, hatRibbon);

    for (const side of [-1, 1] as const) {
      const cannon = new THREE.Mesh(pillarColGeo, obsidianMat);
      cannon.position.set(side * 1.85, 3.25, 0.35);
      cannon.rotation.x = Math.PI / 2;
      cannon.scale.set(1.15, 0.9, 1.15);
      g.add(cannon);
    }
  }

  // --- 28. MALL: Neon Bargain-Bot (Holographic Neon Halo & Atrium Prism Wings) ---
  {
    const g = makeIslandFormGroup('mall');
    const neonFrame = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.09, 6, 4), coreMat);
    disposables.geometries.push(neonFrame.geometry);
    neonFrame.position.set(0, 2.75, -0.78);
    neonFrame.rotation.z = Math.PI / 4;
    g.add(neonFrame);
    for (const side of [-1, 1] as const) {
      const signFin = new THREE.Mesh(bladeGeo, side === -1 ? eyeMat : coreMat);
      signFin.position.set(side * 1.85, 3.45, -0.25);
      signFin.rotation.z = side * -0.4;
      g.add(signFin);
    }
  }

  // --- 29. ARMADA: Sky Dreadnought (Airship Shoulder Hulls, Propellers & Admiral Bridge Crown) ---
  {
    const g = makeIslandFormGroup('armada');
    for (const side of [-1, 1] as const) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.4, 10), pearlWhiteMat);
      disposables.geometries.push(pod.geometry);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(side * 1.95, 3.45, -0.15);
      g.add(pod);

      const propGroup = new THREE.Group();
      propGroup.position.set(side * 1.95, 3.45, 1.15);
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 0.06), brassMat);
      const bladeB = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.06), brassMat);
      disposables.geometries.push(bladeA.geometry, bladeB.geometry);
      propGroup.add(bladeA, bladeB);
      g.add(propGroup);
      propellerRotors.push(propGroup);
    }
    const bridgeCrest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 0.65), brassMat);
    disposables.geometries.push(bridgeCrest.geometry);
    bridgeCrest.position.set(0, 4.72, 0.18);
    g.add(bridgeCrest);
  }

  // --- 30. MUSEUM: Curator Eternal (Grand Pantheon Colonnade Crown, Relic Wings & Astral Wheel) ---
  {
    const g = makeIslandFormGroup('museum');
    for (let i = -2; i <= 2; i++) {
      const pillarCrown = new THREE.Mesh(pillarColGeo, i === 0 ? coreMat : goldTrimMat);
      pillarCrown.position.set(i * 0.4, 4.82 + (2 - Math.abs(i)) * 0.15, 0.22);
      pillarCrown.scale.set(0.36, 0.7 + (2 - Math.abs(i)) * 0.18, 0.36);
      g.add(pillarCrown);
    }
    for (const side of [-1, 1] as const) {
      const grandWing = createWingMesh(3.2, 1.35, goldTrimMat, disposables);
      grandWing.position.set(side * 1.05, 3.05, -0.72);
      grandWing.rotation.z = side * 0.28;
      if (side === -1) grandWing.scale.x = -1;
      g.add(grandWing);
    }
    const relicWheel = new THREE.Group();
    relicWheel.position.set(0, 2.8, -0.92);
    const rRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.09, 8, 36), coreMat);
    disposables.geometries.push(rRing.geometry);
    relicWheel.add(rRing);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const artifact = new THREE.Mesh(cannonCoreGeo, k % 2 === 0 ? eyeMat : goldTrimMat);
      artifact.position.set(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0);
      artifact.scale.setScalar(0.45);
      relicWheel.add(artifact);
    }
    g.add(relicWheel);
    orreryRings.push(relicWheel);
  }

  // Phase 2 Enraged Overdrive Floor Aura Ring
  const enrageAuraGroup = new THREE.Group();
  enrageAuraGroup.position.set(0, 0.18, 0.25);
  enrageAuraGroup.visible = false;
  const enrageAuraMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.materials.push(enrageAuraMat);
  const enrageOuterGeo = new THREE.RingGeometry(2.65, 3.15, 32);
  const enrageInnerGeo = new THREE.RingGeometry(1.95, 2.2, 6);
  disposables.geometries.push(enrageOuterGeo, enrageInnerGeo);
  const enrageOuterMesh = new THREE.Mesh(enrageOuterGeo, enrageAuraMat);
  enrageOuterMesh.rotation.x = -Math.PI / 2;
  const enrageInnerMesh = new THREE.Mesh(enrageInnerGeo, enrageAuraMat);
  enrageInnerMesh.rotation.x = -Math.PI / 2;
  enrageInnerMesh.position.y = 0.04;
  enrageAuraGroup.add(enrageOuterMesh, enrageInnerMesh);
  root.add(enrageAuraGroup);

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
    daisMesh: dais,
    plinthMesh: plinth,
    torsoMesh,
    chestGroup,
    chestPlateMesh: chestPlate,
    headGroup,
    skullMesh,
    leftEyeMesh: leftEye,
    rightEyeMesh: rightEye,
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
    cannonRimMesh: cannonRim,
    leviathanFinsGroup,
    leviathanHeadGroup,
    leviathanVortexGroup,
    leviathanTailGroup,
    leviathanPectoralWings,
    serpentHeadGroup,
    serpentTongueGroup,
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
    ferrisSpinners,
    orreryRings,
    propellerRotors,
    reelWheels,
    enrageAuraGroup,
    enrageAuraMat,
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
  azure: { torso: [1.0, 1.0, 1.0], chest: [1.0, 1.0, 1.0], head: [1.06, 1.06, 1.08], arms: [1.0, 1.0, 1.0], showDefaultHorns: false },
  mycelium: { torso: [0.96, 0.9, 0.96], chest: [0.92, 0.88, 0.92], head: [0.9, 0.88, 0.9], arms: [0.94, 0.92, 0.94], showDefaultHorns: false },
  sunstone: { torso: [0.94, 1.06, 0.94], chest: [0.96, 1.0, 0.95], head: [0.94, 1.02, 0.94], arms: [0.95, 1.02, 0.95], showDefaultHorns: false },
  cloudhaven: { torso: [0.86, 1.1, 0.86], chest: [0.92, 1.02, 0.92], head: [0.94, 1.0, 0.94], arms: [0.92, 1.05, 0.92], showDefaultHorns: false },
  prism: { torso: [1.02, 1.04, 1.06], chest: [1.02, 1.0, 1.02], head: [0.96, 0.94, 1.04], arms: [1.0, 1.02, 1.0], showDefaultHorns: true },
  olympus: { torso: [1.06, 1.08, 1.0], chest: [1.06, 1.04, 1.02], head: [0.98, 1.02, 0.98], arms: [1.04, 1.04, 1.04], showDefaultHorns: false },
  crimson: { torso: [1.08, 1.02, 1.0], chest: [1.08, 1.02, 1.04], head: [1.0, 0.98, 1.0], arms: [1.05, 1.0, 1.05], showDefaultHorns: false },
  tidal: { torso: [1.1, 1.04, 1.08], chest: [1.08, 1.04, 1.04], head: [0.95, 0.92, 0.95], arms: [1.1, 1.06, 1.1], showDefaultHorns: false },
  clockwork: { torso: [1.04, 1.0, 1.06], chest: [1.06, 1.04, 1.08], head: [0.98, 0.96, 1.0], arms: [1.02, 1.0, 1.02], showDefaultHorns: false },
  twilight: { torso: [1.08, 1.12, 1.06], chest: [1.08, 1.08, 1.06], head: [1.02, 1.04, 1.02], arms: [1.1, 1.08, 1.1], showDefaultHorns: false },
  shipwreck: { torso: [1.1, 1.02, 1.12], chest: [1.08, 1.04, 1.08], head: [1.0, 1.0, 1.0], arms: [1.1, 1.05, 1.1], showDefaultHorns: false },
  checkmate: { torso: [1.02, 1.12, 1.02], chest: [1.04, 1.08, 1.04], head: [0.96, 1.04, 0.96], arms: [1.0, 1.06, 1.0], showDefaultHorns: false },
  wonderpark: { torso: [1.04, 1.06, 1.04], chest: [1.06, 1.02, 1.04], head: [1.02, 1.02, 1.02], arms: [1.02, 1.02, 1.02], showDefaultHorns: false },
  fossil: { torso: [1.08, 1.04, 1.08], chest: [1.04, 1.02, 1.06], head: [1.04, 1.0, 1.08], arms: [1.08, 1.06, 1.08], showDefaultHorns: false },
  reelworld: { torso: [1.0, 1.04, 1.04], chest: [1.04, 1.02, 1.06], head: [1.02, 0.96, 1.06], arms: [1.0, 1.0, 1.0], showDefaultHorns: false },
  melody: { torso: [0.94, 1.1, 0.96], chest: [0.98, 1.04, 0.98], head: [0.96, 1.02, 0.96], arms: [0.96, 1.04, 0.96], showDefaultHorns: false },
  crown: { torso: [1.06, 1.08, 1.02], chest: [1.08, 1.06, 1.04], head: [1.0, 1.02, 1.0], arms: [1.06, 1.04, 1.06], showDefaultHorns: false },
  builders: { torso: [1.14, 1.04, 1.1], chest: [1.14, 1.06, 1.08], head: [1.02, 1.0, 1.02], arms: [1.18, 1.12, 1.18], showDefaultHorns: false },
  starwatch: { torso: [0.98, 1.1, 1.0], chest: [1.0, 1.04, 1.0], head: [1.02, 1.04, 1.02], arms: [0.98, 1.04, 0.98], showDefaultHorns: false },
  paperfold: { torso: [0.88, 1.08, 0.88], chest: [0.92, 1.0, 0.92], head: [0.94, 0.98, 0.94], arms: [0.9, 1.02, 0.9], showDefaultHorns: false },
  skyport: { torso: [1.04, 1.04, 1.06], chest: [1.06, 1.02, 1.06], head: [0.98, 0.98, 1.0], arms: [1.04, 1.02, 1.04], showDefaultHorns: false },
  circus: { torso: [1.1, 1.06, 1.08], chest: [1.12, 1.04, 1.08], head: [1.02, 1.0, 1.02], arms: [1.08, 1.04, 1.08], showDefaultHorns: false },
  mall: { torso: [1.04, 1.04, 1.04], chest: [1.08, 1.04, 1.06], head: [1.0, 0.98, 1.0], arms: [1.04, 1.04, 1.04], showDefaultHorns: false },
  armada: { torso: [1.12, 1.08, 1.1], chest: [1.12, 1.06, 1.08], head: [1.02, 1.02, 1.04], arms: [1.14, 1.08, 1.14], showDefaultHorns: false },
  museum: { torso: [1.1, 1.14, 1.08], chest: [1.12, 1.1, 1.08], head: [1.04, 1.06, 1.04], arms: [1.12, 1.1, 1.12], showDefaultHorns: false },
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

  const isLeviathan = island.id === 'azure';
  const isDesertSerpent = island.id === 'sunstone';
  const isTwilight = island.id === 'twilight';
  const isGrandMuseum = island.id === 'museum';
  const hideGolemBase = isLeviathan || isDesertSerpent;

  // Hide boxy stone golem base meshes on Azure Leviathan & Sunstone Desert Serpent
  rig.daisMesh.visible = !hideGolemBase;
  rig.plinthMesh.visible = !hideGolemBase;
  rig.torsoMesh.visible = !hideGolemBase;
  rig.chestPlateMesh.visible = !hideGolemBase;
  rig.skullMesh.visible = !hideGolemBase;
  rig.leftEyeMesh.visible = !hideGolemBase;
  rig.rightEyeMesh.visible = !hideGolemBase;
  rig.leftArm.visible = !hideGolemBase;
  rig.rightArm.visible = !hideGolemBase;
  rig.cannonRimMesh.visible = !isDesertSerpent;
  rig.leviathanHeadGroup.visible = isLeviathan;
  rig.serpentHeadGroup.visible = isDesertSerpent;

  rig.leviathanFinsGroup.visible = isTwilight;
  rig.serpentTailGroup.visible = isDesertSerpent || isTwilight || island.id === 'fossil';
  rig.hydraSideHeadsGroup.visible = island.id === 'prism' || isTwilight || isGrandMuseum;
  rig.mouthGlowMesh.visible = island.id === 'volcanic' || isTwilight || island.id === 'circus';
  rig.enrageAuraGroup.visible = false;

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

  // Azure Leviathan aquatic animation: churning whirlpool, manta pectoral wings & sweeping tail
  if (rig.islandFormGroups.azure.visible) {
    rig.leviathanVortexGroup.rotation.y += dt * 2.1;
    rig.leviathanTailGroup.rotation.y = Math.sin(elapsed * 2.3) * 0.24;
    rig.leviathanTailGroup.rotation.z = Math.cos(elapsed * 1.9) * 0.08;
    for (const pw of rig.leviathanPectoralWings) {
      pw.group.rotation.y = pw.side * (-0.24 + Math.sin(elapsed * 2.8) * 0.22);
      pw.group.rotation.z = pw.side * (0.15 + Math.cos(elapsed * 2.4) * 0.12);
    }
  }

  // Sunstone Desert Serpent tongue flick
  if (rig.islandFormGroups.sunstone.visible) {
    const flickBurst = Math.pow(Math.max(0, Math.sin(elapsed * 2.1)), 6);
    const tongueOut = flickBurst * (0.55 + 0.45 * Math.sin(elapsed * 42));
    rig.serpentTongueGroup.position.z = 1.18 + tongueOut * 0.28;
    rig.serpentTongueGroup.scale.z = 0.55 + tongueOut * 0.75;
    rig.serpentTongueGroup.rotation.x = Math.sin(elapsed * 28) * 0.18 * flickBurst;
  }

  // Twilight arcane ring spins
  if (rig.islandFormGroups.twilight.visible) {
    rig.twilightRunesGroup.rotation.z += dt * 0.92;
  }

  // Wonderpark Ferris Wheel
  if (rig.islandFormGroups.wonderpark.visible) {
    for (const fw of rig.ferrisSpinners) {
      fw.rotation.z += dt * 0.85;
    }
  }

  // Reelworld Twin Cinema Reels
  if (rig.islandFormGroups.reelworld.visible) {
    rig.reelWheels.forEach((rw, idx) => {
      rw.rotation.z += dt * (idx % 2 === 0 ? 1.8 : -1.8);
    });
  }

  // Starwatch & Grand Museum Orrery / Relic Rings
  if (rig.islandFormGroups.starwatch.visible || rig.islandFormGroups.museum.visible) {
    rig.orreryRings.forEach((orRing, idx) => {
      orRing.rotation.z += dt * (0.75 + idx * 0.35);
      orRing.rotation.y += dt * (0.45 - idx * 0.15);
    });
  }

  // Skyport & Cloud Armada Propellers
  if (rig.islandFormGroups.skyport.visible || rig.islandFormGroups.armada.visible) {
    rig.propellerRotors.forEach((pr, idx) => {
      pr.rotation.z += dt * (11.0 * (idx % 2 === 0 ? 1 : -1));
    });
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
