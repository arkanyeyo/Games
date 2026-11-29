import * as THREE from 'three';
import { IslandSpec } from './catalog';
import { SHAPE_ORDER, SHAPE_SPECS, ShapeType } from './types';

export interface BossCrumblePart {
  obj: THREE.Object3D;
  initPos: THREE.Vector3;
  initRot: THREE.Euler;
  outDir: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  bounced: boolean;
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

export interface TitanBossRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  chestCore: THREE.Mesh;
  stunIndicatorGroup: THREE.Group;
  dizzyRing: THREE.Mesh;
  stunShapes: Record<ShapeType, THREE.Group>;
  bodyMat: THREE.MeshStandardMaterial;
  armorMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshStandardMaterial;
  crackGlowMat: THREE.MeshStandardMaterial;
  crackStages: THREE.Group[];
  crumbleParts: BossCrumblePart[];
  debrisChunks: BossDebrisChunk[];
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

export function createTitanBossRig(
  island: IslandSpec,
  bumpMap: THREE.Texture,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] },
): TitanBossRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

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
  disposables.materials.push(
    bodyMat,
    armorMat,
    coreMat,
    eyeMat,
    crackDarkMat,
    crackGlowMat,
  );

  const crumbleParts: BossCrumblePart[] = [];
  const trackPart = (obj: THREE.Object3D, outDir: THREE.Vector3) => {
    crumbleParts.push({
      obj,
      initPos: obj.position.clone(),
      initRot: obj.rotation.clone(),
      outDir: outDir.clone().normalize(),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      bounced: false,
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

  const torso = new THREE.Mesh(torsoGeo, bodyMat);
  torso.position.y = 1.88;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);
  trackPart(torso, new THREE.Vector3(0.4, 0.65, -0.3));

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

  // 4. Massive Titan Head, Brow & Crown Horns
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.88, 0.18);
  bodyGroup.add(headGroup);

  const skullGeo = new THREE.BoxGeometry(1.48, 1.24, 1.32);
  const browGeo = new THREE.BoxGeometry(1.66, 0.28, 0.56);
  const hornGeo = new THREE.ConeGeometry(0.26, 1.05, 5);
  const eyeGeo = new THREE.BoxGeometry(0.32, 0.18, 0.18);
  disposables.geometries.push(skullGeo, browGeo, hornGeo, eyeGeo);

  const skull = new THREE.Mesh(skullGeo, bodyMat);
  skull.castShadow = true;
  headGroup.add(skull);

  const brow = new THREE.Mesh(browGeo, armorMat);
  brow.position.set(0, 0.24, 0.52);
  brow.rotation.x = 0.16;
  headGroup.add(brow);

  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.34, 0.02, 0.64);
  leftEye.rotation.z = -0.14;
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.34, 0.02, 0.64);
  rightEye.rotation.z = 0.14;
  headGroup.add(rightEye);

  const leftHorn = new THREE.Mesh(hornGeo, armorMat);
  leftHorn.position.set(-0.62, 0.92, 0);
  leftHorn.rotation.z = 0.28;
  headGroup.add(leftHorn);

  const rightHorn = new THREE.Mesh(hornGeo, armorMat);
  rightHorn.position.set(0.62, 0.92, 0);
  rightHorn.rotation.z = -0.28;
  headGroup.add(rightHorn);

  const centerCrest = new THREE.Mesh(hornGeo, coreMat);
  centerCrest.scale.set(0.85, 0.85, 0.85);
  centerCrest.position.set(0, 0.96, 0.22);
  headGroup.add(centerCrest);

  trackPart(headGroup, new THREE.Vector3(-0.15, 1.35, 0.35));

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

  // 6. Progressive Titan Crack Stages (visible after every weak-point hit!)
  const crackStages: THREE.Group[] = [];

  // Stage 1: Right chest armor fissure + shoulder crack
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

  // Stage 2: Left chest diagonal split + fork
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

  // Stage 3: Titan Skull / Forehead & side torso fracture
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

  // Stage 4: Lower chest & torso core split + cheek crack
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

  // Stage 5: Critical glowing veins across arms & brow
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
  stunIndicatorGroup.position.set(0, 5.95, 0.35);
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

  const stunShapes = {} as Record<ShapeType, THREE.Group>;
  for (const sType of SHAPE_ORDER) {
    const emblem = createWeakPointShapeMesh(sType, disposables);
    stunIndicatorGroup.add(emblem);
    stunShapes[sType] = emblem;
  }

  return {
    root,
    bodyGroup,
    headGroup,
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
  };
}

export function applyTitanBossTheme(
  rig: TitanBossRig,
  island: IslandSpec,
): void {
  rig.bodyMat.color.setHex(island.boss.bodyHex);
  rig.armorMat.color.setHex(island.boss.armorHex);
  rig.coreMat.emissive.setHex(island.boss.coreHex);
  rig.eyeMat.emissive.setHex(island.boss.eyeHex);
  rig.crackGlowMat.emissive.setHex(island.boss.coreHex);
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
    part.obj.scale.setScalar(1);
    part.obj.visible = true;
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

  // Left & Right monumental stone gate pillars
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

  // Grand arched lintel & glowing keystone crest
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

  // Glowing portal surface revealed once doors swing open
  const portalMesh = new THREE.Mesh(portalGeo, portalMat);
  portalMesh.position.set(0, 1.95, -0.1);
  root.add(portalMesh);

  // Hinged double gate doors (pivot at outer inner-edges so they swing open outward)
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
