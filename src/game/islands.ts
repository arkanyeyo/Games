import * as THREE from 'three';
import { IslandSpec } from './catalog';

export interface IslandPropDisposable {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
}

function addBoulderCluster(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  primaryMat: THREE.Material,
  secondaryMat: THREE.Material,
  rockGeo: THREE.BufferGeometry,
): void {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);

  const main = new THREE.Mesh(rockGeo, primaryMat);
  main.scale.set(1.0 * scale, 0.78 * scale, 0.9 * scale);
  main.position.set(0, 0.22 * scale, 0);
  main.rotation.set(0.2, 0.6, 0.1);
  main.castShadow = true;
  main.receiveShadow = true;
  cluster.add(main);

  const side = new THREE.Mesh(rockGeo, secondaryMat);
  side.scale.set(0.58 * scale, 0.52 * scale, 0.58 * scale);
  side.position.set(0.3 * scale, 0.15 * scale, 0.22 * scale);
  side.rotation.set(-0.3, 1.1, 0.2);
  side.castShadow = true;
  side.receiveShadow = true;
  cluster.add(side);

  const chip = new THREE.Mesh(rockGeo, primaryMat);
  chip.scale.set(0.4 * scale, 0.34 * scale, 0.44 * scale);
  chip.position.set(-0.26 * scale, 0.1 * scale, -0.18 * scale);
  chip.rotation.set(0.4, 2.2, -0.2);
  chip.castShadow = true;
  cluster.add(chip);

  parent.add(cluster);
}

function addStylizedTree(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  trunkMat: THREE.Material,
  canopyMatA: THREE.Material,
  canopyMatB: THREE.Material,
  trunkGeo: THREE.BufferGeometry,
  puffGeo: THREE.BufferGeometry,
): void {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.scale.setScalar(scale);
  trunk.position.y = 0.42 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const crown1 = new THREE.Mesh(puffGeo, canopyMatA);
  crown1.scale.set(0.95 * scale, 0.72 * scale, 0.95 * scale);
  crown1.position.set(0, 1.05 * scale, 0);
  crown1.castShadow = true;
  crown1.receiveShadow = true;
  tree.add(crown1);

  const crown2 = new THREE.Mesh(puffGeo, canopyMatB);
  crown2.scale.set(0.7 * scale, 0.56 * scale, 0.7 * scale);
  crown2.position.set(0.24 * scale, 1.28 * scale, -0.1 * scale);
  crown2.castShadow = true;
  tree.add(crown2);

  const crown3 = new THREE.Mesh(puffGeo, canopyMatA);
  crown3.scale.set(0.62 * scale, 0.5 * scale, 0.62 * scale);
  crown3.position.set(-0.22 * scale, 1.18 * scale, 0.16 * scale);
  crown3.castShadow = true;
  tree.add(crown3);

  parent.add(tree);
}

function addStoneLantern(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  stoneMat: THREE.Material,
  glowMat: THREE.Material,
  boxGeo: THREE.BufferGeometry,
  capGeo: THREE.BufferGeometry,
): void {
  const lantern = new THREE.Group();
  lantern.position.set(x, 0, z);

  const base = new THREE.Mesh(boxGeo, stoneMat);
  base.scale.set(0.36 * scale, 0.16 * scale, 0.36 * scale);
  base.position.y = 0.08 * scale;
  base.castShadow = true;
  lantern.add(base);

  const post = new THREE.Mesh(boxGeo, stoneMat);
  post.scale.set(0.16 * scale, 0.42 * scale, 0.16 * scale);
  post.position.y = 0.35 * scale;
  post.castShadow = true;
  lantern.add(post);

  const chamber = new THREE.Mesh(boxGeo, glowMat);
  chamber.scale.set(0.24 * scale, 0.22 * scale, 0.24 * scale);
  chamber.position.y = 0.64 * scale;
  lantern.add(chamber);

  const roof = new THREE.Mesh(capGeo, stoneMat);
  roof.scale.set(0.38 * scale, 0.24 * scale, 0.38 * scale);
  roof.position.y = 0.84 * scale;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  lantern.add(roof);

  parent.add(lantern);
}

function addCrystalCluster(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  crystalMat: THREE.Material,
  baseMat: THREE.Material,
  spireGeo: THREE.BufferGeometry,
  rockGeo: THREE.BufferGeometry,
): void {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);

  const bed = new THREE.Mesh(rockGeo, baseMat);
  bed.scale.set(0.75 * scale, 0.36 * scale, 0.75 * scale);
  bed.position.y = 0.1 * scale;
  bed.castShadow = true;
  cluster.add(bed);

  const shards: [number, number, number, number, number, number][] = [
    [0, 0.45, 0, 1.0, 0.08, -0.05],
    [0.18, 0.34, 0.12, 0.72, 0.32, 0.24],
    [-0.17, 0.31, -0.1, 0.66, -0.28, -0.22],
  ];
  for (const [sx, sy, sz, sc, rx, rz] of shards) {
    const spire = new THREE.Mesh(spireGeo, crystalMat);
    spire.scale.set(0.85 * sc * scale, 1.15 * sc * scale, 0.85 * sc * scale);
    spire.position.set(sx * scale, sy * scale, sz * scale);
    spire.rotation.set(rx, sx * 3, rz);
    spire.castShadow = true;
    cluster.add(spire);
  }

  parent.add(cluster);
}

function addPalmTree(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  trunkMat: THREE.Material,
  leafMat: THREE.Material,
  trunkGeo: THREE.BufferGeometry,
  boxGeo: THREE.BufferGeometry,
): void {
  const palm = new THREE.Group();
  palm.position.set(x, 0, z);

  const seg1 = new THREE.Mesh(trunkGeo, trunkMat);
  seg1.scale.set(0.85 * scale, 0.85 * scale, 0.85 * scale);
  seg1.position.set(0, 0.38 * scale, 0);
  seg1.rotation.z = 0.08;
  seg1.castShadow = true;
  palm.add(seg1);

  const seg2 = new THREE.Mesh(trunkGeo, trunkMat);
  seg2.scale.set(0.72 * scale, 0.85 * scale, 0.72 * scale);
  seg2.position.set(-0.08 * scale, 1.0 * scale, 0);
  seg2.rotation.z = 0.18;
  seg2.castShadow = true;
  palm.add(seg2);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(boxGeo, leafMat);
    frond.scale.set(0.72 * scale, 0.06 * scale, 0.24 * scale);
    frond.position.set(
      (-0.15 + Math.cos(a) * 0.36) * scale,
      1.36 * scale,
      Math.sin(a) * 0.36 * scale,
    );
    frond.rotation.y = -a;
    frond.rotation.z = -0.25;
    frond.castShadow = true;
    palm.add(frond);
  }

  parent.add(palm);
}

function addWaterPool(
  parent: THREE.Group,
  x: number,
  z: number,
  rx: number,
  rz: number,
  waterMat: THREE.Material,
  rimMat: THREE.Material,
  discGeo: THREE.BufferGeometry,
): void {
  const pool = new THREE.Group();
  pool.position.set(x, 0.015, z);

  const rim = new THREE.Mesh(discGeo, rimMat);
  rim.scale.set(rx * 1.12, 0.04, rz * 1.12);
  rim.receiveShadow = true;
  pool.add(rim);

  const water = new THREE.Mesh(discGeo, waterMat);
  water.scale.set(rx, 0.055, rz);
  water.position.y = 0.01;
  pool.add(water);

  parent.add(pool);
}

function addGiantMushroom(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  stalkMat: THREE.Material,
  capMat: THREE.Material,
  spotMat: THREE.Material,
  trunkGeo: THREE.BufferGeometry,
  puffGeo: THREE.BufferGeometry,
  spotGeo: THREE.BufferGeometry,
): void {
  const mush = new THREE.Group();
  mush.position.set(x, 0, z);

  const stalk = new THREE.Mesh(trunkGeo, stalkMat);
  stalk.scale.set(1.25 * scale, 1.05 * scale, 1.25 * scale);
  stalk.position.y = 0.45 * scale;
  stalk.castShadow = true;
  mush.add(stalk);

  const cap = new THREE.Mesh(puffGeo, capMat);
  cap.scale.set(1.45 * scale, 0.68 * scale, 1.45 * scale);
  cap.position.y = 1.0 * scale;
  cap.castShadow = true;
  mush.add(cap);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    const spot = new THREE.Mesh(spotGeo, spotMat);
    spot.scale.setScalar(1.1 * scale);
    spot.position.set(
      Math.cos(a) * 0.34 * scale,
      1.18 * scale,
      Math.sin(a) * 0.34 * scale,
    );
    mush.add(spot);
  }

  parent.add(mush);
}

function addCactus(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  cactusMat: THREE.Material,
  boxGeo: THREE.BufferGeometry,
): void {
  const c = new THREE.Group();
  c.position.set(x, 0, z);

  const trunk = new THREE.Mesh(boxGeo, cactusMat);
  trunk.scale.set(0.22 * scale, 0.95 * scale, 0.22 * scale);
  trunk.position.y = 0.48 * scale;
  trunk.castShadow = true;
  c.add(trunk);

  const armL = new THREE.Mesh(boxGeo, cactusMat);
  armL.scale.set(0.32 * scale, 0.16 * scale, 0.16 * scale);
  armL.position.set(-0.22 * scale, 0.52 * scale, 0);
  c.add(armL);

  const armLUp = new THREE.Mesh(boxGeo, cactusMat);
  armLUp.scale.set(0.16 * scale, 0.36 * scale, 0.16 * scale);
  armLUp.position.set(-0.32 * scale, 0.66 * scale, 0);
  armLUp.castShadow = true;
  c.add(armLUp);

  const armR = new THREE.Mesh(boxGeo, cactusMat);
  armR.scale.set(0.28 * scale, 0.15 * scale, 0.15 * scale);
  armR.position.set(0.2 * scale, 0.62 * scale, 0);
  c.add(armR);

  const armRUp = new THREE.Mesh(boxGeo, cactusMat);
  armRUp.scale.set(0.15 * scale, 0.28 * scale, 0.15 * scale);
  armRUp.position.set(0.28 * scale, 0.72 * scale, 0);
  armRUp.castShadow = true;
  c.add(armRUp);

  parent.add(c);
}

function addMarbleTemple(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  marbleMat: THREE.Material,
  goldMat: THREE.Material,
  boxGeo: THREE.BufferGeometry,
  trunkGeo: THREE.BufferGeometry,
  capGeo: THREE.BufferGeometry,
): void {
  const temple = new THREE.Group();
  temple.position.set(x, 0, z);

  const base = new THREE.Mesh(boxGeo, marbleMat);
  base.scale.set(1.55 * scale, 0.2 * scale, 1.15 * scale);
  base.position.y = 0.1 * scale;
  base.castShadow = true;
  temple.add(base);

  const colOffsets: [number, number][] = [
    [-0.55, -0.36],
    [0.55, -0.36],
    [-0.55, 0.36],
    [0.55, 0.36],
  ];
  for (const [cx, cz] of colOffsets) {
    const col = new THREE.Mesh(trunkGeo, marbleMat);
    col.scale.set(0.9 * scale, 1.0 * scale, 0.9 * scale);
    col.position.set(cx * scale, 0.65 * scale, cz * scale);
    col.castShadow = true;
    temple.add(col);
  }

  const roof = new THREE.Mesh(capGeo, goldMat);
  roof.scale.set(1.35 * scale, 0.58 * scale, 1.05 * scale);
  roof.position.y = 1.38 * scale;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  temple.add(roof);

  parent.add(temple);
}

function addClockworkGear(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  scale: number,
  rotX: number,
  rotY: number,
  brassMat: THREE.Material,
  discGeo: THREE.BufferGeometry,
  boxGeo: THREE.BufferGeometry,
): void {
  const gear = new THREE.Group();
  gear.position.set(x, y, z);
  gear.rotation.set(rotX, rotY, 0);

  const wheel = new THREE.Mesh(discGeo, brassMat);
  wheel.scale.set(0.62 * scale, 0.12 * scale, 0.62 * scale);
  wheel.castShadow = true;
  gear.add(wheel);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tooth = new THREE.Mesh(boxGeo, brassMat);
    tooth.scale.set(0.16 * scale, 0.13 * scale, 0.16 * scale);
    tooth.position.set(Math.cos(a) * 0.64 * scale, 0, Math.sin(a) * 0.64 * scale);
    tooth.rotation.y = -a;
    gear.add(tooth);
  }

  parent.add(gear);
}

function addLighthouse(
  parent: THREE.Group,
  x: number,
  z: number,
  scale: number,
  whiteMat: THREE.Material,
  redMat: THREE.Material,
  glowMat: THREE.Material,
  trunkGeo: THREE.BufferGeometry,
  capGeo: THREE.BufferGeometry,
): void {
  const lh = new THREE.Group();
  lh.position.set(x, 0, z);

  const b1 = new THREE.Mesh(trunkGeo, whiteMat);
  b1.scale.set(2.2 * scale, 0.65 * scale, 2.2 * scale);
  b1.position.y = 0.28 * scale;
  b1.castShadow = true;
  lh.add(b1);

  const b2 = new THREE.Mesh(trunkGeo, redMat);
  b2.scale.set(1.8 * scale, 0.65 * scale, 1.8 * scale);
  b2.position.y = 0.85 * scale;
  b2.castShadow = true;
  lh.add(b2);

  const b3 = new THREE.Mesh(trunkGeo, whiteMat);
  b3.scale.set(1.45 * scale, 0.55 * scale, 1.45 * scale);
  b3.position.y = 1.38 * scale;
  b3.castShadow = true;
  lh.add(b3);

  const lantern = new THREE.Mesh(trunkGeo, glowMat);
  lantern.scale.set(1.25 * scale, 0.35 * scale, 1.25 * scale);
  lantern.position.y = 1.75 * scale;
  lh.add(lantern);

  const roof = new THREE.Mesh(capGeo, redMat);
  roof.scale.set(0.38 * scale, 0.38 * scale, 0.38 * scale);
  roof.position.y = 2.08 * scale;
  roof.rotation.y = Math.PI / 4;
  lh.add(roof);

  parent.add(lh);
}

/**
 * Populates unique 3D scenery props around the island perimeter & back wings,
 * staying strictly clear of the 45-degree front-left & front-right attack lanes.
 */
export function buildIslandSceneryGroup(
  island: IslandSpec,
  localDisposables: IslandPropDisposable,
): THREE.Group {
  const group = new THREE.Group();

  const rockGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.9, 6);
  const puffGeo = new THREE.IcosahedronGeometry(0.48, 0);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const capGeo = new THREE.ConeGeometry(0.65, 1, 4);
  const spireGeo = new THREE.ConeGeometry(0.18, 0.95, 5);
  const pineGeo = new THREE.ConeGeometry(0.46, 0.85, 6);
  const flowerStemGeo = new THREE.CylinderGeometry(0.02, 0.025, 0.18, 5);
  const flowerHeadGeo = new THREE.OctahedronGeometry(0.075, 0);
  const discGeo = new THREE.CylinderGeometry(1, 1, 1, 16);

  localDisposables.geometries.push(
    rockGeo,
    trunkGeo,
    puffGeo,
    boxGeo,
    capGeo,
    spireGeo,
    pineGeo,
    flowerStemGeo,
    flowerHeadGeo,
    discGeo,
  );

  const rockPrimaryMat = new THREE.MeshStandardMaterial({
    color: island.rockPrimaryHex,
    roughness: 0.9,
    metalness: 0.06,
    flatShading: true,
  });
  const rockSecondaryMat = new THREE.MeshStandardMaterial({
    color: island.rockSecondaryHex,
    roughness: 0.78,
    metalness: 0.1,
    flatShading: true,
  });
  localDisposables.materials.push(rockPrimaryMat, rockSecondaryMat);

  // Common perimeter boulder formations safely off the two 45-degree front lanes
  addBoulderCluster(group, -2.95, 0.0, 0.95, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, 2.95, 0.0, 0.9, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, -1.5, -1.95, 0.85, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, 1.5, -1.95, 0.8, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, 0.0, 2.85, 0.45, rockPrimaryMat, rockSecondaryMat, rockGeo);

  if (island.id === 'meadow') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 });
    const petalPalette = [0xfef08a, 0xffffff, 0x7dd3fc, 0xfdba74];
    const petalMats = petalPalette.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.18,
          roughness: 0.45,
        }),
    );
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92, flatShading: true });
    const leafMatA = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.82, flatShading: true });
    const leafMatB = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.78, flatShading: true });
    localDisposables.materials.push(stemMat, ...petalMats, trunkMat, leafMatA, leafMatB);

    const flowerSpots: [number, number][] = [
      [-2.35, -0.35],
      [-2.1, -0.8],
      [-1.1, -2.2],
      [-0.4, -2.5],
      [0.45, -2.45],
      [1.15, -2.15],
      [2.15, -0.7],
      [2.45, -0.25],
      [0.32, 2.55],
      [-0.35, 2.52],
    ];
    flowerSpots.forEach(([fx, fz], idx) => {
      const f = new THREE.Group();
      f.position.set(fx, 0, fz);
      const stem = new THREE.Mesh(flowerStemGeo, stemMat);
      stem.position.y = 0.09;
      const head = new THREE.Mesh(flowerHeadGeo, petalMats[idx % petalMats.length]);
      head.position.y = 0.2;
      f.add(stem, head);
      group.add(f);
    });
    addStylizedTree(group, 0.0, -2.65, 1.05, trunkMat, leafMatA, leafMatB, trunkGeo, puffGeo);
  } else if (island.id === 'autumn') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92, flatShading: true });
    const mapleMatA = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.8, flatShading: true });
    const mapleMatB = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.76, flatShading: true });
    const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.9, roughness: 0.2 });
    localDisposables.materials.push(trunkMat, mapleMatA, mapleMatB, lanternGlowMat);

    addStylizedTree(group, -1.95, -1.2, 0.98, trunkMat, mapleMatA, mapleMatB, trunkGeo, puffGeo);
    addStylizedTree(group, 1.95, -1.2, 1.12, trunkMat, mapleMatB, mapleMatA, trunkGeo, puffGeo);
    addStoneLantern(group, 0.0, -2.55, 0.88, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
  } else if (island.id === 'sakura') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3742, roughness: 0.9, flatShading: true });
    const blossomMatA = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.14, roughness: 0.72, flatShading: true });
    const blossomMatB = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, emissive: 0xf472b6, emissiveIntensity: 0.16, roughness: 0.68, flatShading: true });
    const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 2.0, roughness: 0.2 });
    localDisposables.materials.push(trunkMat, blossomMatA, blossomMatB, lanternGlowMat);

    addStylizedTree(group, -2.05, -1.05, 1.08, trunkMat, blossomMatA, blossomMatB, trunkGeo, puffGeo);
    addStylizedTree(group, 2.05, -1.05, 0.95, trunkMat, blossomMatB, blossomMatA, trunkGeo, puffGeo);
    addStoneLantern(group, -1.0, -2.25, 0.82, rockSecondaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 1.0, -2.25, 0.82, rockSecondaryMat, lanternGlowMat, boxGeo, capGeo);
  } else if (island.id === 'frost') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, flatShading: true });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.8, flatShading: true });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.62, flatShading: true });
    const iceCrystalMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 1.15, roughness: 0.16, metalness: 0.35, flatShading: true });
    localDisposables.materials.push(trunkMat, pineMat, snowCapMat, iceCrystalMat);

    const addFrostPine = (px: number, pz: number, sc: number) => {
      const pine = new THREE.Group();
      pine.position.set(px, 0, pz);
      const t = new THREE.Mesh(trunkGeo, trunkMat);
      t.scale.set(0.8 * sc, 0.65 * sc, 0.8 * sc);
      t.position.y = 0.28 * sc;
      pine.add(t);
      const c1 = new THREE.Mesh(pineGeo, pineMat);
      c1.scale.set(1.0 * sc, 0.9 * sc, 1.0 * sc);
      c1.position.y = 0.82 * sc;
      c1.castShadow = true;
      pine.add(c1);
      const c2 = new THREE.Mesh(pineGeo, snowCapMat);
      c2.scale.set(0.75 * sc, 0.72 * sc, 0.75 * sc);
      c2.position.y = 1.24 * sc;
      c2.castShadow = true;
      pine.add(c2);
      group.add(pine);
    };

    addFrostPine(-2.0, -1.1, 1.05);
    addFrostPine(2.05, -1.05, 0.92);
    addCrystalCluster(group, 0.0, -2.55, 1.2, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, -2.55, -0.35, 0.85, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.55, -0.35, 0.85, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
  } else if (island.id === 'volcanic') {
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.45, metalness: 0.35, flatShading: true });
    const magmaCrystalMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 2.2, roughness: 0.22, metalness: 0.2, flatShading: true });
    const emberPoolMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, emissive: 0xef4444, emissiveIntensity: 2.4, roughness: 0.25 });
    localDisposables.materials.push(obsidianMat, magmaCrystalMat, emberPoolMat);

    addCrystalCluster(group, 0.0, -2.55, 1.32, magmaCrystalMat, obsidianMat, spireGeo, rockGeo);
    addCrystalCluster(group, -2.1, -1.05, 1.05, magmaCrystalMat, obsidianMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.1, -1.05, 1.05, magmaCrystalMat, obsidianMat, spireGeo, rockGeo);
    addStoneLantern(group, -2.55, -0.25, 0.78, obsidianMat, emberPoolMat, boxGeo, capGeo);
    addStoneLantern(group, 2.55, -0.25, 0.78, obsidianMat, emberPoolMat, boxGeo, capGeo);
  } else if (island.id === 'azure') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88, flatShading: true });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72, flatShading: true });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.6, roughness: 0.14, metalness: 0.2 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 });
    localDisposables.materials.push(trunkMat, palmLeafMat, waterMat, sandMat);

    addWaterPool(group, -1.85, -1.25, 0.9, 0.65, waterMat, sandMat, discGeo);
    addWaterPool(group, 1.85, -1.35, 0.75, 0.55, waterMat, sandMat, discGeo);
    // Turquoise waterfall ribbon cascading at the rear cliff
    const waterfall = new THREE.Mesh(boxGeo, waterMat);
    waterfall.scale.set(0.75, 1.45, 0.18);
    waterfall.position.set(0, 0.25, -2.9);
    group.add(waterfall);

    addPalmTree(group, -2.25, -0.45, 1.05, trunkMat, palmLeafMat, trunkGeo, boxGeo);
    addPalmTree(group, 2.15, -0.55, 0.95, trunkMat, palmLeafMat, trunkGeo, boxGeo);
    addPalmTree(group, 0.0, -2.4, 1.15, trunkMat, palmLeafMat, trunkGeo, boxGeo);
  } else if (island.id === 'mycelium') {
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, roughness: 0.78 });
    const capMatA = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.45, roughness: 0.55, flatShading: true });
    const capMatB = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.55, roughness: 0.5, flatShading: true });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 1.6, roughness: 0.2 });
    localDisposables.materials.push(stalkMat, capMatA, capMatB, spotMat);

    addGiantMushroom(group, -2.05, -1.1, 1.05, stalkMat, capMatA, spotMat, trunkGeo, puffGeo, flowerHeadGeo);
    addGiantMushroom(group, 2.05, -1.05, 0.92, stalkMat, capMatB, spotMat, trunkGeo, puffGeo, flowerHeadGeo);
    addGiantMushroom(group, 0.0, -2.55, 1.25, stalkMat, capMatA, spotMat, trunkGeo, puffGeo, flowerHeadGeo);
    addCrystalCluster(group, -2.55, -0.2, 0.75, spotMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.55, -0.2, 0.75, spotMat, rockPrimaryMat, spireGeo, rockGeo);
  } else if (island.id === 'sunstone') {
    const sandStoneMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88, flatShading: true });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.82, flatShading: true });
    const oasisMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.45, roughness: 0.18 });
    const grassRimMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 });
    localDisposables.materials.push(sandStoneMat, cactusMat, oasisMat, grassRimMat);

    addWaterPool(group, 0.0, -2.35, 0.95, 0.65, oasisMat, grassRimMat, discGeo);
    addCactus(group, -2.15, -1.0, 1.05, cactusMat, boxGeo);
    addCactus(group, 2.2, -0.95, 0.95, cactusMat, boxGeo);
    // Sandstone ruin pillars
    const pillarL = new THREE.Mesh(boxGeo, sandStoneMat);
    pillarL.scale.set(0.32, 1.15, 0.32);
    pillarL.position.set(-1.35, 0.56, -2.05);
    pillarL.castShadow = true;
    const pillarR = new THREE.Mesh(boxGeo, sandStoneMat);
    pillarR.scale.set(0.32, 0.88, 0.32);
    pillarR.position.set(1.35, 0.44, -2.05);
    pillarR.castShadow = true;
    group.add(pillarL, pillarR);
  } else if (island.id === 'cloudhaven') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.4 });
    const rainbowColors = [0xef4444, 0xfbbf24, 0x34d399, 0x38bdf8, 0xa855f7];
    const rainbowMats = rainbowColors.map((hex) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.35, roughness: 0.3 }));
    localDisposables.materials.push(whiteMat, goldMat, ...rainbowMats);

    // Rainbow arch at the back
    rainbowMats.forEach((mat, idx) => {
      const arc = new THREE.Mesh(boxGeo, mat);
      arc.scale.set(2.4 - idx * 0.14, 0.12, 0.28);
      arc.position.set(0, 1.35 - idx * 0.11, -2.6);
      group.add(arc);
    });
    // Miniature sky turrets
    addStoneLantern(group, -2.05, -1.05, 1.15, whiteMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 2.05, -1.05, 1.15, whiteMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'prism') {
    const prismColors = [0x22d3ee, 0xf472b6, 0xa78bfa, 0x34d399];
    const prismMats = prismColors.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.35,
          roughness: 0.14,
          metalness: 0.35,
          flatShading: true,
        }),
    );
    const lakeMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, emissive: 0x22d3ee, emissiveIntensity: 0.55, roughness: 0.1, metalness: 0.6 });
    localDisposables.materials.push(...prismMats, lakeMat);

    addWaterPool(group, 0.0, -2.35, 0.95, 0.62, lakeMat, rockPrimaryMat, discGeo);
    addCrystalCluster(group, -2.05, -1.1, 1.2, prismMats[0], rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.05, -1.1, 1.2, prismMats[1], rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, -2.55, -0.25, 0.95, prismMats[2], rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.55, -0.25, 0.95, prismMats[3], rockPrimaryMat, spireGeo, rockGeo);
  } else if (island.id === 'olympus') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.08, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.72, flatShading: true });
    localDisposables.materials.push(marbleMat, goldMat);

    addMarbleTemple(group, 0.0, -2.45, 1.05, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addStoneLantern(group, -2.05, -1.1, 1.0, marbleMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 2.05, -1.1, 1.0, marbleMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'crimson') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9, flatShading: true });
    const mapleRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75, flatShading: true });
    const mapleOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.75, flatShading: true });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85, flatShading: true });
    localDisposables.materials.push(trunkMat, mapleRed, mapleOrange, woodMat);

    addStylizedTree(group, -2.0, -1.1, 1.08, trunkMat, mapleRed, mapleOrange, trunkGeo, puffGeo);
    addStylizedTree(group, 2.0, -1.1, 1.02, trunkMat, mapleOrange, mapleRed, trunkGeo, puffGeo);
    // Wooden bridge accent at rear
    const bridgeDeck = new THREE.Mesh(boxGeo, woodMat);
    bridgeDeck.scale.set(2.1, 0.14, 0.65);
    bridgeDeck.position.set(0, 0.18, -2.45);
    bridgeDeck.castShadow = true;
    group.add(bridgeDeck);
  } else if (island.id === 'tidal') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, flatShading: true });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7, flatShading: true });
    const beaconMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.2 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88, flatShading: true });
    const waveMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.25 });
    localDisposables.materials.push(whiteMat, redMat, beaconMat, woodMat, waveMat);

    addLighthouse(group, -2.05, -1.15, 0.95, whiteMat, redMat, beaconMat, trunkGeo, capGeo);
    // Stylized shipwreck hull on opposite bank
    const hull = new THREE.Mesh(boxGeo, woodMat);
    hull.scale.set(1.1, 0.36, 0.48);
    hull.position.set(1.95, 0.22, -1.15);
    hull.rotation.set(0.18, -0.5, 0.22);
    hull.castShadow = true;
    group.add(hull);
    const mast = new THREE.Mesh(trunkGeo, woodMat);
    mast.position.set(1.95, 0.75, -1.15);
    mast.rotation.z = 0.25;
    group.add(mast);

    addWaterPool(group, 0.0, -2.45, 1.05, 0.55, waveMat, rockPrimaryMat, discGeo);
  } else if (island.id === 'clockwork') {
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.72, flatShading: true });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.48, metalness: 0.6, flatShading: true });
    const faceGlow = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 1.5 });
    localDisposables.materials.push(brassMat, ironMat, faceGlow);

    addClockworkGear(group, -2.15, 0.55, -1.1, 1.05, Math.PI / 2, 0.4, brassMat, discGeo, boxGeo);
    addClockworkGear(group, 2.15, 0.55, -1.1, 0.95, Math.PI / 2, -0.4, ironMat, discGeo, boxGeo);
    addStoneLantern(group, 0.0, -2.5, 1.0, ironMat, faceGlow, boxGeo, capGeo);
  } else if (island.id === 'twilight') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.9, flatShading: true });
    const leafMatA = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.78, flatShading: true });
    const leafMatB = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.74, flatShading: true });
    const fireflyMat = new THREE.MeshStandardMaterial({ color: 0xd9f99d, emissive: 0xa3e635, emissiveIntensity: 2.5 });
    const magicLakeMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x6b21a8, emissiveIntensity: 0.85, roughness: 0.15 });
    localDisposables.materials.push(trunkMat, leafMatA, leafMatB, fireflyMat, magicLakeMat);

    addStylizedTree(group, -2.0, -1.1, 1.06, trunkMat, leafMatA, leafMatB, trunkGeo, puffGeo);
    addStylizedTree(group, 2.0, -1.1, 1.02, trunkMat, leafMatB, leafMatA, trunkGeo, puffGeo);
    addWaterPool(group, 0.0, -2.4, 0.9, 0.58, magicLakeMat, rockPrimaryMat, discGeo);

    const ffSpots: [number, number, number][] = [
      [-1.5, 0.85, -1.6],
      [1.45, 0.95, -1.5],
      [0.0, 1.25, -2.2],
      [-2.25, 0.7, -0.35],
      [2.25, 0.75, -0.35],
    ];
    for (const [fx, fy, fz] of ffSpots) {
      const orb = new THREE.Mesh(flowerHeadGeo, fireflyMat);
      orb.position.set(fx, fy, fz);
      group.add(orb);
    }
  } else if (island.id === 'shipwreck') {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88, flatShading: true });
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, flatShading: true });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65, flatShading: true });
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 1.8 });
    localDisposables.materials.push(hullMat, sailMat, ironMat, lanternMat);

    // Floating angled ship hull + broken mast on left rear
    const hullL = new THREE.Mesh(boxGeo, hullMat);
    hullL.scale.set(1.35, 0.42, 0.56);
    hullL.position.set(-2.05, 0.35, -1.15);
    hullL.rotation.set(0.18, 0.42, -0.22);
    hullL.castShadow = true;
    const mastL = new THREE.Mesh(trunkGeo, hullMat);
    mastL.scale.set(1.1, 1.35, 1.1);
    mastL.position.set(-2.05, 0.95, -1.15);
    mastL.rotation.z = -0.24;
    const sailL = new THREE.Mesh(boxGeo, sailMat);
    sailL.scale.set(0.68, 0.52, 0.06);
    sailL.position.set(-1.95, 1.15, -1.15);
    sailL.rotation.set(0, 0.4, -0.2);
    group.add(hullL, mastL, sailL);

    // Suspended iron anchor + ghost lantern on right rear
    const anchorBar = new THREE.Mesh(boxGeo, ironMat);
    anchorBar.scale.set(0.14, 0.95, 0.14);
    anchorBar.position.set(2.1, 0.65, -1.1);
    anchorBar.rotation.z = 0.25;
    const anchorCross = new THREE.Mesh(boxGeo, ironMat);
    anchorCross.scale.set(0.62, 0.14, 0.14);
    anchorCross.position.set(2.02, 0.95, -1.1);
    anchorCross.rotation.z = 0.25;
    group.add(anchorBar, anchorCross);
    addStoneLantern(group, 0.0, -2.55, 0.95, ironMat, lanternMat, boxGeo, capGeo);
  } else if (island.id === 'checkmate') {
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.35, metalness: 0.12, flatShading: true });
    const onyxMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.35, metalness: 0.18, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4, roughness: 0.25, metalness: 0.72 });
    localDisposables.materials.push(ivoryMat, onyxMat, goldMat);

    const addChessPiece = (px: number, pz: number, sc: number, mat: THREE.Material, crowned: boolean) => {
      const piece = new THREE.Group();
      piece.position.set(px, 0, pz);
      const base = new THREE.Mesh(discGeo, mat);
      base.scale.set(0.36 * sc, 0.16 * sc, 0.36 * sc);
      base.position.y = 0.08 * sc;
      const body = new THREE.Mesh(trunkGeo, mat);
      body.scale.set(2.2 * sc, 1.05 * sc, 2.2 * sc);
      body.position.y = 0.58 * sc;
      body.castShadow = true;
      const top = new THREE.Mesh(crowned ? capGeo : puffGeo, crowned ? goldMat : mat);
      top.scale.set(0.46 * sc, 0.42 * sc, 0.46 * sc);
      top.position.y = 1.18 * sc;
      piece.add(base, body, top);
      group.add(piece);
    };

    // Checker tiles along the rear deck
    for (let cx = -2; cx <= 2; cx++) {
      const tile = new THREE.Mesh(boxGeo, (cx + 2) % 2 === 0 ? ivoryMat : onyxMat);
      tile.scale.set(0.48, 0.06, 0.48);
      tile.position.set(cx * 0.5, 0.04, -2.15);
      group.add(tile);
    }
    addChessPiece(-2.05, -1.1, 1.05, ivoryMat, false);
    addChessPiece(2.05, -1.1, 1.05, onyxMat, false);
    addChessPiece(0.0, -2.55, 1.25, ivoryMat, true);
  } else if (island.id === 'wonderpark') {
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.25, roughness: 0.45, flatShading: true });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xeab308, emissiveIntensity: 0.4, roughness: 0.35, flatShading: true });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.3 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    localDisposables.materials.push(pinkMat, yellowMat, cyanMat, whiteMat);

    // Carousel pavilion at rear center
    const carBase = new THREE.Mesh(discGeo, pinkMat);
    carBase.scale.set(0.75, 0.14, 0.75);
    carBase.position.set(0, 0.08, -2.45);
    const carPost = new THREE.Mesh(trunkGeo, yellowMat);
    carPost.scale.set(1.2, 1.15, 1.2);
    carPost.position.set(0, 0.6, -2.45);
    const carRoof = new THREE.Mesh(capGeo, pinkMat);
    carRoof.scale.set(1.35, 0.7, 1.35);
    carRoof.position.set(0, 1.38, -2.45);
    group.add(carBase, carPost, carRoof);

    // Mini Ferris wheel silhouette on left & coaster track arch on right
    addClockworkGear(group, -2.1, 0.95, -1.1, 1.15, Math.PI / 2, 0.3, yellowMat, discGeo, boxGeo);
    const archL = new THREE.Mesh(boxGeo, cyanMat);
    archL.scale.set(0.16, 1.25, 0.16);
    archL.position.set(2.05, 0.62, -1.1);
    const archTop = new THREE.Mesh(boxGeo, pinkMat);
    archTop.scale.set(0.95, 0.16, 0.22);
    archTop.position.set(2.05, 1.28, -1.1);
    archTop.rotation.z = -0.22;
    group.add(archL, archTop);
  } else if (island.id === 'fossil') {
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72, flatShading: true });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.35, roughness: 0.16 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, flatShading: true });
    localDisposables.materials.push(boneMat, amberMat, rockMat);

    // Curved giant fossil ribs emerging along the rear rim
    for (let r = -2; r <= 2; r++) {
      const rib = new THREE.Mesh(boxGeo, boneMat);
      rib.scale.set(0.14, 1.05 + (2 - Math.abs(r)) * 0.2, 0.18);
      rib.position.set(r * 0.45, 0.55, -2.45 + Math.abs(r) * 0.12);
      rib.rotation.z = r * -0.18;
      rib.rotation.x = 0.22;
      rib.castShadow = true;
      group.add(rib);
    }
    addCrystalCluster(group, -2.1, -1.1, 1.15, amberMat, rockMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.1, -1.1, 1.1, amberMat, rockMat, spireGeo, rockGeo);
  } else if (island.id === 'reelworld') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.45, metalness: 0.6, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.6 });
    const lensGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf43f5e, emissiveIntensity: 1.8 });
    localDisposables.materials.push(bodyMat, goldMat, lensGlowMat);

    // Oversized vintage 35mm movie camera on rear dais
    const camBox = new THREE.Mesh(boxGeo, bodyMat);
    camBox.scale.set(0.85, 0.56, 0.55);
    camBox.position.set(0, 0.72, -2.45);
    const lens = new THREE.Mesh(discGeo, lensGlowMat);
    lens.scale.set(0.22, 0.42, 0.22);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.72, -2.05);
    const reelA = new THREE.Mesh(discGeo, goldMat);
    reelA.scale.set(0.32, 0.12, 0.32);
    reelA.rotation.z = Math.PI / 2;
    reelA.position.set(-0.22, 1.24, -2.45);
    const reelB = new THREE.Mesh(discGeo, goldMat);
    reelB.scale.set(0.32, 0.12, 0.32);
    reelB.rotation.z = Math.PI / 2;
    reelB.position.set(0.22, 1.24, -2.45);
    group.add(camBox, lens, reelA, reelB);

    addClockworkGear(group, -2.1, 0.65, -1.1, 1.0, Math.PI / 2, 0.35, bodyMat, discGeo, boxGeo);
    addStoneLantern(group, 2.05, -1.1, 1.0, bodyMat, lensGlowMat, boxGeo, capGeo);
  } else if (island.id === 'melody') {
    const ebonyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.25 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.8 });
    const noteMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5 });
    localDisposables.materials.push(ebonyMat, ivoryMat, brassMat, noteMat);

    // Piano keyboard arc behind stone
    for (let k = -3; k <= 3; k++) {
      const key = new THREE.Mesh(boxGeo, k % 2 === 0 ? ivoryMat : ebonyMat);
      key.scale.set(0.24, k % 2 === 0 ? 0.14 : 0.22, 0.56);
      key.position.set(k * 0.28, 0.12, -2.45);
      group.add(key);
    }
    // Golden organ pipes & glowing note crystals
    for (let p = -1; p <= 1; p++) {
      const pipe = new THREE.Mesh(trunkGeo, brassMat);
      pipe.scale.set(1.25, 1.4 - Math.abs(p) * 0.28, 1.25);
      pipe.position.set(-2.05 + p * 0.24, 0.68, -1.1);
      group.add(pipe);
    }
    addCrystalCluster(group, 2.05, -1.1, 1.05, noteMat, brassMat, spireGeo, rockGeo);
  } else if (island.id === 'crown') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.78, flatShading: true });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75 });
    localDisposables.materials.push(marbleMat, goldMat, velvetMat);

    addMarbleTemple(group, 0.0, -2.45, 1.15, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addStoneLantern(group, -2.05, -1.1, 1.05, marbleMat, velvetMat, boxGeo, capGeo);
    addStoneLantern(group, 2.05, -1.1, 1.05, marbleMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'builders') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.35, flatShading: true });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.5, metalness: 0.65, flatShading: true });
    const orangeGlow = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 1.8 });
    localDisposables.materials.push(yellowMat, steelMat, orangeGlow);

    // Tall yellow construction crane tower + jib boom
    const craneMast = new THREE.Mesh(boxGeo, yellowMat);
    craneMast.scale.set(0.28, 1.95, 0.28);
    craneMast.position.set(-2.05, 0.98, -1.15);
    craneMast.castShadow = true;
    const craneBoom = new THREE.Mesh(boxGeo, yellowMat);
    craneBoom.scale.set(1.65, 0.2, 0.22);
    craneBoom.position.set(-1.55, 1.92, -1.15);
    craneBoom.rotation.z = 0.14;
    group.add(craneMast, craneBoom);

    // Stacked steel I-beams & hazard beacon on opposite flank
    const beam = new THREE.Mesh(boxGeo, steelMat);
    beam.scale.set(1.15, 0.24, 0.32);
    beam.position.set(2.05, 0.26, -1.1);
    beam.rotation.y = 0.4;
    group.add(beam);
    addStoneLantern(group, 0.0, -2.55, 0.95, steelMat, orangeGlow, boxGeo, capGeo);
  } else if (island.id === 'starwatch') {
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.65, flatShading: true });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 });
    const starGlow = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.9 });
    localDisposables.materials.push(domeMat, brassMat, starGlow);

    // Observatory dome + giant tilted telescope barrel
    const base = new THREE.Mesh(discGeo, domeMat);
    base.scale.set(0.75, 0.58, 0.75);
    base.position.set(0, 0.3, -2.45);
    const dome = new THREE.Mesh(puffGeo, domeMat);
    dome.scale.set(1.35, 1.1, 1.35);
    dome.position.set(0, 0.75, -2.45);
    const scope = new THREE.Mesh(trunkGeo, brassMat);
    scope.scale.set(2.2, 1.35, 2.2);
    scope.position.set(0.32, 1.25, -2.15);
    scope.rotation.z = -0.65;
    scope.rotation.x = 0.45;
    group.add(base, dome, scope);

    addCrystalCluster(group, -2.05, -1.1, 1.05, starGlow, domeMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.05, -1.1, 1.05, starGlow, domeMat, spireGeo, rockGeo);
  } else if (island.id === 'paperfold') {
    const paperWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true });
    const paperRed = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.78, flatShading: true });
    const paperGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.65, flatShading: true });
    localDisposables.materials.push(paperWhite, paperRed, paperGold);

    const addOrigamiCrane = (ox: number, oz: number, sc: number, mat: THREE.Material) => {
      const crane = new THREE.Group();
      crane.position.set(ox, 0.35 * sc, oz);
      const body = new THREE.Mesh(capGeo, mat);
      body.scale.set(0.55 * sc, 0.75 * sc, 0.55 * sc);
      body.rotation.x = Math.PI / 2;
      const wingL = new THREE.Mesh(capGeo, mat);
      wingL.scale.set(0.5 * sc, 0.9 * sc, 0.14 * sc);
      wingL.position.set(-0.42 * sc, 0.25 * sc, 0);
      wingL.rotation.z = 0.9;
      const wingR = new THREE.Mesh(capGeo, mat);
      wingR.scale.set(0.5 * sc, 0.9 * sc, 0.14 * sc);
      wingR.position.set(0.42 * sc, 0.25 * sc, 0);
      wingR.rotation.z = -0.9;
      crane.add(body, wingL, wingR);
      group.add(crane);
    };

    addOrigamiCrane(-2.05, -1.1, 1.1, paperRed);
    addOrigamiCrane(2.05, -1.1, 1.05, paperGold);
    addOrigamiCrane(0.0, -2.45, 1.25, paperWhite);
  } else if (island.id === 'skyport') {
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.55, flatShading: true });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, flatShading: true });
    const radarGlow = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.9 });
    localDisposables.materials.push(metalMat, orangeMat, radarGlow);

    // Air traffic control tower rear-left + parked mini biplane rear-right
    const towerShaft = new THREE.Mesh(trunkGeo, metalMat);
    towerShaft.scale.set(1.6, 1.65, 1.6);
    towerShaft.position.set(-2.05, 0.72, -1.15);
    const towerCab = new THREE.Mesh(discGeo, radarGlow);
    towerCab.scale.set(0.48, 0.28, 0.48);
    towerCab.position.set(-2.05, 1.55, -1.15);
    group.add(towerShaft, towerCab);

    const fuselage = new THREE.Mesh(boxGeo, orangeMat);
    fuselage.scale.set(0.32, 0.28, 0.95);
    fuselage.position.set(2.05, 0.35, -1.1);
    fuselage.rotation.y = -0.5;
    const wings = new THREE.Mesh(boxGeo, metalMat);
    wings.scale.set(1.25, 0.08, 0.32);
    wings.position.set(2.05, 0.42, -1.1);
    wings.rotation.y = -0.5;
    group.add(fuselage, wings);
    addStoneLantern(group, 0.0, -2.55, 0.95, metalMat, orangeMat, boxGeo, capGeo);
  } else if (island.id === 'circus') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65, flatShading: true });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.8 });
    localDisposables.materials.push(redMat, whiteMat, goldMat);

    // Big-top carnival tent at rear center
    const tentBase = new THREE.Mesh(discGeo, whiteMat);
    tentBase.scale.set(0.88, 0.62, 0.88);
    tentBase.position.set(0, 0.32, -2.45);
    const tentTop = new THREE.Mesh(capGeo, redMat);
    tentTop.scale.set(1.48, 0.92, 1.48);
    tentTop.position.set(0, 1.08, -2.45);
    const pennant = new THREE.Mesh(flowerHeadGeo, goldMat);
    pennant.position.set(0, 1.65, -2.45);
    pennant.scale.setScalar(1.8);
    group.add(tentBase, tentTop, pennant);

    addStoneLantern(group, -2.05, -1.1, 1.05, redMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 2.05, -1.1, 1.05, whiteMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'mall') {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0891b2, emissiveIntensity: 0.6, roughness: 0.14, metalness: 0.4 });
    const neonPink = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.8 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.78 });
    localDisposables.materials.push(glassMat, neonPink, chromeMat);

    // Floating escalator ramps & illuminated mall atrium
    const atrium = new THREE.Mesh(boxGeo, glassMat);
    atrium.scale.set(1.45, 0.95, 0.68);
    atrium.position.set(0, 0.48, -2.45);
    const sign = new THREE.Mesh(boxGeo, neonPink);
    sign.scale.set(1.15, 0.24, 0.16);
    sign.position.set(0, 1.15, -2.28);
    group.add(atrium, sign);

    addStoneLantern(group, -2.05, -1.1, 1.05, chromeMat, glassMat, boxGeo, capGeo);
    addStoneLantern(group, 2.05, -1.1, 1.05, chromeMat, neonPink, boxGeo, capGeo);
  } else if (island.id === 'armada') {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.55, flatShading: true });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.78, flatShading: true });
    const balloonMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75, flatShading: true });
    const engineGlow = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 2.0 });
    localDisposables.materials.push(hullMat, brassMat, balloonMat, engineGlow);

    // Twin miniature docked airships hovering on left & right rear
    for (const sx of [-2.1, 2.1]) {
      const gasBag = new THREE.Mesh(puffGeo, balloonMat);
      gasBag.scale.set(0.82, 0.58, 1.45);
      gasBag.position.set(sx, 1.28, -1.15);
      const gondola = new THREE.Mesh(boxGeo, hullMat);
      gondola.scale.set(0.32, 0.22, 0.85);
      gondola.position.set(sx, 0.86, -1.15);
      group.add(gasBag, gondola);
    }
    addClockworkGear(group, 0.0, 0.75, -2.55, 1.1, Math.PI / 2, 0, brassMat, discGeo, boxGeo);
    addStoneLantern(group, 0.0, -2.55, 0.8, hullMat, engineGlow, boxGeo, capGeo);
  } else if (island.id === 'museum') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.12, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.82 });
    const relicGlow = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.9 });
    localDisposables.materials.push(marbleMat, goldMat, relicGlow);

    addMarbleTemple(group, 0.0, -2.45, 1.25, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addCrystalCluster(group, -2.05, -1.1, 1.15, relicGlow, marbleMat, spireGeo, rockGeo);
    addCrystalCluster(group, 2.05, -1.1, 1.15, goldMat, marbleMat, spireGeo, rockGeo);
  }

  return group;
}

/**
 * Populates themed 3D scenery around the enlarged octagonal Boss Arena perimeter,
 * keeping the central -Z combat lane and right-front camera sightlines completely clear.
 */
export function buildBossIslandSceneryGroup(
  island: IslandSpec,
  localDisposables: IslandPropDisposable,
): THREE.Group {
  const group = new THREE.Group();

  const rockGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.9, 6);
  const puffGeo = new THREE.IcosahedronGeometry(0.48, 0);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const capGeo = new THREE.ConeGeometry(0.65, 1, 4);
  const spireGeo = new THREE.ConeGeometry(0.18, 0.95, 5);
  const pineGeo = new THREE.ConeGeometry(0.46, 0.85, 6);
  const flowerStemGeo = new THREE.CylinderGeometry(0.02, 0.025, 0.18, 5);
  const flowerHeadGeo = new THREE.OctahedronGeometry(0.075, 0);
  const discGeo = new THREE.CylinderGeometry(1, 1, 1, 16);

  localDisposables.geometries.push(
    rockGeo,
    trunkGeo,
    puffGeo,
    boxGeo,
    capGeo,
    spireGeo,
    pineGeo,
    flowerStemGeo,
    flowerHeadGeo,
    discGeo,
  );

  const rockPrimaryMat = new THREE.MeshStandardMaterial({
    color: island.rockPrimaryHex,
    roughness: 0.9,
    metalness: 0.06,
    flatShading: true,
  });
  const rockSecondaryMat = new THREE.MeshStandardMaterial({
    color: island.rockSecondaryHex,
    roughness: 0.78,
    metalness: 0.1,
    flatShading: true,
  });
  localDisposables.materials.push(rockPrimaryMat, rockSecondaryMat);

  // Grand perimeter boulder formations framing the battle arena
  addBoulderCluster(group, -4.85, -1.0, 1.25, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, -5.25, -9.2, 1.4, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, 5.25, -9.4, 1.3, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, -3.9, -17.2, 1.45, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, 3.9, -17.2, 1.45, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, -2.9, 2.7, 0.85, rockPrimaryMat, rockSecondaryMat, rockGeo);
  addBoulderCluster(group, 2.8, 2.6, 0.72, rockPrimaryMat, rockSecondaryMat, rockGeo);

  if (island.id === 'meadow') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 });
    const petalPalette = [0xfef08a, 0xffffff, 0x7dd3fc, 0xfdba74];
    const petalMats = petalPalette.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.18,
          roughness: 0.45,
        }),
    );
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92, flatShading: true });
    const leafMatA = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.82, flatShading: true });
    const leafMatB = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.78, flatShading: true });
    localDisposables.materials.push(stemMat, ...petalMats, trunkMat, leafMatA, leafMatB);

    addStylizedTree(group, -4.8, -4.6, 1.3, trunkMat, leafMatA, leafMatB, trunkGeo, puffGeo);
    addStylizedTree(group, -4.5, -14.4, 1.5, trunkMat, leafMatB, leafMatA, trunkGeo, puffGeo);
    addStylizedTree(group, 4.7, -14.6, 1.38, trunkMat, leafMatA, leafMatB, trunkGeo, puffGeo);

    const flowerSpots: [number, number][] = [
      [-3.7, -2.2],
      [-4.1, -6.8],
      [-4.0, -11.6],
      [3.9, -7.2],
      [4.0, -12.0],
      [-2.1, 2.6],
      [2.0, 2.5],
    ];
    flowerSpots.forEach(([fx, fz], idx) => {
      const f = new THREE.Group();
      f.position.set(fx, 0, fz);
      const stem = new THREE.Mesh(flowerStemGeo, stemMat);
      stem.position.y = 0.09;
      const head = new THREE.Mesh(flowerHeadGeo, petalMats[idx % petalMats.length]);
      head.position.y = 0.2;
      f.add(stem, head);
      group.add(f);
    });
  } else if (island.id === 'autumn') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92, flatShading: true });
    const mapleMatA = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.8, flatShading: true });
    const mapleMatB = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.76, flatShading: true });
    const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.9, roughness: 0.2 });
    localDisposables.materials.push(trunkMat, mapleMatA, mapleMatB, lanternGlowMat);

    addStylizedTree(group, -4.8, -4.8, 1.28, trunkMat, mapleMatA, mapleMatB, trunkGeo, puffGeo);
    addStylizedTree(group, -4.4, -14.6, 1.48, trunkMat, mapleMatB, mapleMatA, trunkGeo, puffGeo);
    addStylizedTree(group, 4.7, -14.8, 1.36, trunkMat, mapleMatA, mapleMatB, trunkGeo, puffGeo);
    addStoneLantern(group, -3.7, -6.5, 1.08, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -6.5, 1.08, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, -3.7, -11.4, 1.12, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -11.4, 1.12, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
  } else if (island.id === 'sakura') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3742, roughness: 0.9, flatShading: true });
    const blossomMatA = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.14, roughness: 0.72, flatShading: true });
    const blossomMatB = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, emissive: 0xf472b6, emissiveIntensity: 0.16, roughness: 0.68, flatShading: true });
    const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 2.0, roughness: 0.2 });
    localDisposables.materials.push(trunkMat, blossomMatA, blossomMatB, lanternGlowMat);

    addStylizedTree(group, -4.8, -4.6, 1.3, trunkMat, blossomMatA, blossomMatB, trunkGeo, puffGeo);
    addStylizedTree(group, -4.4, -14.6, 1.46, trunkMat, blossomMatB, blossomMatA, trunkGeo, puffGeo);
    addStylizedTree(group, 4.7, -14.8, 1.35, trunkMat, blossomMatA, blossomMatB, trunkGeo, puffGeo);
    addStoneLantern(group, -3.65, -6.5, 1.05, rockSecondaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.75, -6.5, 1.05, rockSecondaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, -3.65, -11.4, 1.1, rockSecondaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.75, -11.4, 1.1, rockSecondaryMat, lanternGlowMat, boxGeo, capGeo);
  } else if (island.id === 'frost') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, flatShading: true });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.8, flatShading: true });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.62, flatShading: true });
    const iceCrystalMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 1.15, roughness: 0.16, metalness: 0.35, flatShading: true });
    localDisposables.materials.push(trunkMat, pineMat, snowCapMat, iceCrystalMat);

    const addFrostPine = (px: number, pz: number, sc: number) => {
      const pine = new THREE.Group();
      pine.position.set(px, 0, pz);
      const t = new THREE.Mesh(trunkGeo, trunkMat);
      t.scale.set(0.8 * sc, 0.65 * sc, 0.8 * sc);
      t.position.y = 0.28 * sc;
      pine.add(t);
      const c1 = new THREE.Mesh(pineGeo, pineMat);
      c1.scale.set(1.0 * sc, 0.9 * sc, 1.0 * sc);
      c1.position.y = 0.82 * sc;
      c1.castShadow = true;
      pine.add(c1);
      const c2 = new THREE.Mesh(pineGeo, snowCapMat);
      c2.scale.set(0.75 * sc, 0.72 * sc, 0.75 * sc);
      c2.position.y = 1.24 * sc;
      c2.castShadow = true;
      pine.add(c2);
      group.add(pine);
    };

    addFrostPine(-4.8, -4.7, 1.3);
    addFrostPine(-4.45, -14.5, 1.46);
    addFrostPine(4.7, -14.7, 1.35);
    addCrystalCluster(group, -3.9, -7.2, 1.3, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 4.0, -7.2, 1.2, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, -3.9, -11.6, 1.35, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 4.0, -11.6, 1.25, iceCrystalMat, rockPrimaryMat, spireGeo, rockGeo);
  } else if (island.id === 'volcanic') {
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.45, metalness: 0.35, flatShading: true });
    const magmaCrystalMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 2.2, roughness: 0.22, metalness: 0.2, flatShading: true });
    const emberPoolMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, emissive: 0xef4444, emissiveIntensity: 2.4, roughness: 0.25 });
    localDisposables.materials.push(obsidianMat, magmaCrystalMat, emberPoolMat);

    addCrystalCluster(group, -4.65, -4.8, 1.4, magmaCrystalMat, obsidianMat, spireGeo, rockGeo);
    addCrystalCluster(group, -4.4, -14.6, 1.6, magmaCrystalMat, obsidianMat, spireGeo, rockGeo);
    addCrystalCluster(group, 4.65, -14.6, 1.55, magmaCrystalMat, obsidianMat, spireGeo, rockGeo);
    addStoneLantern(group, -3.75, -7.0, 1.0, obsidianMat, emberPoolMat, boxGeo, capGeo);
    addStoneLantern(group, 3.85, -7.0, 1.0, obsidianMat, emberPoolMat, boxGeo, capGeo);
    addStoneLantern(group, -3.75, -11.5, 1.05, obsidianMat, emberPoolMat, boxGeo, capGeo);
    addStoneLantern(group, 3.85, -11.5, 1.05, obsidianMat, emberPoolMat, boxGeo, capGeo);
  } else if (island.id === 'azure') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88, flatShading: true });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72, flatShading: true });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.6, roughness: 0.14 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 });
    localDisposables.materials.push(trunkMat, palmLeafMat, waterMat, sandMat);

    addWaterPool(group, -3.75, -7.2, 1.15, 1.4, waterMat, sandMat, discGeo);
    addWaterPool(group, 3.85, -11.2, 1.1, 1.35, waterMat, sandMat, discGeo);
    addPalmTree(group, -4.6, -4.5, 1.45, trunkMat, palmLeafMat, trunkGeo, boxGeo);
    addPalmTree(group, -4.4, -14.4, 1.5, trunkMat, palmLeafMat, trunkGeo, boxGeo);
    addPalmTree(group, 4.5, -14.5, 1.42, trunkMat, palmLeafMat, trunkGeo, boxGeo);
  } else if (island.id === 'mycelium') {
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, roughness: 0.78 });
    const capMatA = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.45, roughness: 0.55, flatShading: true });
    const capMatB = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.55, roughness: 0.5, flatShading: true });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 1.6, roughness: 0.2 });
    localDisposables.materials.push(stalkMat, capMatA, capMatB, spotMat);

    addGiantMushroom(group, -4.4, -5.0, 1.45, stalkMat, capMatA, spotMat, trunkGeo, puffGeo, flowerHeadGeo);
    addGiantMushroom(group, -4.2, -14.2, 1.6, stalkMat, capMatB, spotMat, trunkGeo, puffGeo, flowerHeadGeo);
    addGiantMushroom(group, 4.4, -14.2, 1.5, stalkMat, capMatA, spotMat, trunkGeo, puffGeo, flowerHeadGeo);
    addCrystalCluster(group, -3.8, -9.2, 1.15, spotMat, rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 3.8, -9.2, 1.15, spotMat, rockPrimaryMat, spireGeo, rockGeo);
  } else if (island.id === 'sunstone') {
    const sandStoneMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88, flatShading: true });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.82, flatShading: true });
    const oasisMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.45, roughness: 0.18 });
    const grassRimMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 });
    localDisposables.materials.push(sandStoneMat, cactusMat, oasisMat, grassRimMat);

    addWaterPool(group, -3.8, -10.8, 1.25, 1.35, oasisMat, grassRimMat, discGeo);
    addCactus(group, -4.5, -5.2, 1.35, cactusMat, boxGeo);
    addCactus(group, 4.4, -13.6, 1.3, cactusMat, boxGeo);
    addCactus(group, -4.2, -15.0, 1.3, cactusMat, boxGeo);
    for (const [rx, rz] of [[-3.7, -6.8], [3.8, -6.8], [-3.7, -14.4], [3.8, -14.4]]) {
      const col = new THREE.Mesh(boxGeo, sandStoneMat);
      col.scale.set(0.45, 1.9, 0.45);
      col.position.set(rx, 0.95, rz);
      col.castShadow = true;
      group.add(col);
    }
  } else if (island.id === 'cloudhaven') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.4 });
    localDisposables.materials.push(whiteMat, goldMat);

    addStoneLantern(group, -4.2, -6.2, 1.4, whiteMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 4.2, -6.2, 1.4, whiteMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, -4.2, -12.6, 1.5, whiteMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 4.2, -12.6, 1.5, whiteMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'prism') {
    const prismColors = [0x22d3ee, 0xf472b6, 0xa78bfa, 0x34d399];
    const prismMats = prismColors.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.35,
          roughness: 0.14,
          metalness: 0.35,
          flatShading: true,
        }),
    );
    const lakeMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, emissive: 0x22d3ee, emissiveIntensity: 0.55, roughness: 0.1, metalness: 0.6 });
    localDisposables.materials.push(...prismMats, lakeMat);

    addWaterPool(group, -3.75, -8.5, 1.15, 1.35, lakeMat, rockPrimaryMat, discGeo);
    addCrystalCluster(group, -4.4, -5.0, 1.5, prismMats[0], rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 4.3, -7.2, 1.45, prismMats[1], rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, -4.3, -13.6, 1.65, prismMats[2], rockPrimaryMat, spireGeo, rockGeo);
    addCrystalCluster(group, 4.4, -13.8, 1.6, prismMats[3], rockPrimaryMat, spireGeo, rockGeo);
  } else if (island.id === 'olympus') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.08, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.72, flatShading: true });
    localDisposables.materials.push(marbleMat, goldMat);

    addMarbleTemple(group, -4.2, -13.6, 1.25, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addMarbleTemple(group, 4.2, -13.6, 1.25, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addStoneLantern(group, -3.8, -6.8, 1.15, marbleMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -6.8, 1.15, marbleMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'crimson') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9, flatShading: true });
    const mapleRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75, flatShading: true });
    const mapleOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.75, flatShading: true });
    const lanternGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.9, roughness: 0.2 });
    localDisposables.materials.push(trunkMat, mapleRed, mapleOrange, lanternGlowMat);

    addStylizedTree(group, -4.7, -4.8, 1.4, trunkMat, mapleRed, mapleOrange, trunkGeo, puffGeo);
    addStylizedTree(group, -4.4, -14.2, 1.5, trunkMat, mapleOrange, mapleRed, trunkGeo, puffGeo);
    addStylizedTree(group, 4.5, -14.4, 1.45, trunkMat, mapleRed, mapleOrange, trunkGeo, puffGeo);
    addStoneLantern(group, -3.7, -7.2, 1.1, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -7.2, 1.1, rockPrimaryMat, lanternGlowMat, boxGeo, capGeo);
  } else if (island.id === 'tidal') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, flatShading: true });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.7, flatShading: true });
    const beaconMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.2 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88, flatShading: true });
    const waveMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.25 });
    localDisposables.materials.push(whiteMat, redMat, beaconMat, woodMat, waveMat);

    addLighthouse(group, -4.3, -13.6, 1.35, whiteMat, redMat, beaconMat, trunkGeo, capGeo);
    addLighthouse(group, 4.3, -13.6, 1.25, whiteMat, redMat, beaconMat, trunkGeo, capGeo);
    addWaterPool(group, -3.7, -7.8, 1.2, 1.4, waveMat, rockPrimaryMat, discGeo);
    const hull = new THREE.Mesh(boxGeo, woodMat);
    hull.scale.set(1.5, 0.45, 0.65);
    hull.position.set(4.1, 0.3, -7.4);
    hull.rotation.set(0.16, -0.45, 0.2);
    hull.castShadow = true;
    group.add(hull);
  } else if (island.id === 'clockwork') {
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.72, flatShading: true });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.48, metalness: 0.6, flatShading: true });
    const faceGlow = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 1.5 });
    localDisposables.materials.push(brassMat, ironMat, faceGlow);

    addClockworkGear(group, -4.3, 0.9, -6.5, 1.4, Math.PI / 2, 0.35, brassMat, discGeo, boxGeo);
    addClockworkGear(group, 4.3, 0.9, -6.5, 1.4, Math.PI / 2, -0.35, ironMat, discGeo, boxGeo);
    addClockworkGear(group, -4.2, 1.1, -13.8, 1.65, Math.PI / 2, 0.25, brassMat, discGeo, boxGeo);
    addClockworkGear(group, 4.2, 1.1, -13.8, 1.65, Math.PI / 2, -0.25, brassMat, discGeo, boxGeo);
    addStoneLantern(group, -3.7, -10.2, 1.15, ironMat, faceGlow, boxGeo, capGeo);
    addStoneLantern(group, 3.7, -10.2, 1.15, ironMat, faceGlow, boxGeo, capGeo);
  } else if (island.id === 'twilight') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.9, flatShading: true });
    const leafMatA = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.78, flatShading: true });
    const leafMatB = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.74, flatShading: true });
    const fireflyMat = new THREE.MeshStandardMaterial({ color: 0xd9f99d, emissive: 0xa3e635, emissiveIntensity: 2.5 });
    const magicLakeMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x6b21a8, emissiveIntensity: 0.85, roughness: 0.15 });
    localDisposables.materials.push(trunkMat, leafMatA, leafMatB, fireflyMat, magicLakeMat);

    addStylizedTree(group, -4.6, -4.8, 1.4, trunkMat, leafMatA, leafMatB, trunkGeo, puffGeo);
    addStylizedTree(group, -4.3, -14.2, 1.5, trunkMat, leafMatB, leafMatA, trunkGeo, puffGeo);
    addStylizedTree(group, 4.5, -14.2, 1.42, trunkMat, leafMatA, leafMatB, trunkGeo, puffGeo);
    addWaterPool(group, -3.7, -9.2, 1.15, 1.35, magicLakeMat, rockPrimaryMat, discGeo);

    for (const [fx, fy, fz] of [
      [-3.8, 1.4, -6.5],
      [3.9, 1.5, -7.2],
      [-3.9, 1.6, -12.4],
      [4.0, 1.5, -12.4],
    ]) {
      const orb = new THREE.Mesh(flowerHeadGeo, fireflyMat);
      orb.position.set(fx, fy, fz);
      orb.scale.setScalar(1.4);
      group.add(orb);
    }
  } else if (island.id === 'shipwreck') {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88, flatShading: true });
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, flatShading: true });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65, flatShading: true });
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 1.8 });
    localDisposables.materials.push(hullMat, sailMat, ironMat, lanternMat);

    for (const [hx, hz, ry, rz] of [[-4.2, -7.2, 0.4, -0.22], [4.2, -13.4, -0.45, 0.2]] as [number, number, number, number][]) {
      const hull = new THREE.Mesh(boxGeo, hullMat);
      hull.scale.set(1.9, 0.58, 0.8);
      hull.position.set(hx, 0.45, hz);
      hull.rotation.set(0.15, ry, rz);
      hull.castShadow = true;
      const mast = new THREE.Mesh(trunkGeo, hullMat);
      mast.scale.set(1.4, 1.85, 1.4);
      mast.position.set(hx, 1.35, hz);
      mast.rotation.z = rz;
      const sail = new THREE.Mesh(boxGeo, sailMat);
      sail.scale.set(0.95, 0.7, 0.08);
      sail.position.set(hx, 1.65, hz);
      sail.rotation.y = ry;
      group.add(hull, mast, sail);
    }
    addStoneLantern(group, -3.7, -12.2, 1.15, ironMat, lanternMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -7.2, 1.15, ironMat, lanternMat, boxGeo, capGeo);
  } else if (island.id === 'checkmate') {
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.35, metalness: 0.12, flatShading: true });
    const onyxMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.35, metalness: 0.18, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4, roughness: 0.25, metalness: 0.72 });
    localDisposables.materials.push(ivoryMat, onyxMat, goldMat);

    for (const [px, pz, mat] of [[-4.1, -6.5, ivoryMat], [4.1, -6.5, onyxMat], [-4.2, -13.8, onyxMat], [4.2, -13.8, ivoryMat]] as [number, number, THREE.Material][]) {
      const base = new THREE.Mesh(discGeo, mat);
      base.scale.set(0.55, 0.22, 0.55);
      base.position.set(px, 0.11, pz);
      const body = new THREE.Mesh(trunkGeo, mat);
      body.scale.set(3.1, 1.85, 3.1);
      body.position.set(px, 1.0, pz);
      body.castShadow = true;
      const cap = new THREE.Mesh(capGeo, goldMat);
      cap.scale.set(0.75, 0.62, 0.75);
      cap.position.set(px, 2.0, pz);
      group.add(base, body, cap);
    }
  } else if (island.id === 'wonderpark') {
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.25, roughness: 0.45, flatShading: true });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xeab308, emissiveIntensity: 0.4, roughness: 0.35, flatShading: true });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.3 });
    localDisposables.materials.push(pinkMat, yellowMat, cyanMat);

    addClockworkGear(group, -4.3, 1.4, -12.5, 1.9, Math.PI / 2, 0.3, yellowMat, discGeo, boxGeo);
    addClockworkGear(group, 4.3, 1.4, -12.5, 1.9, Math.PI / 2, -0.3, cyanMat, discGeo, boxGeo);
    addStoneLantern(group, -3.7, -6.8, 1.2, pinkMat, yellowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -6.8, 1.2, cyanMat, pinkMat, boxGeo, capGeo);
  } else if (island.id === 'fossil') {
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72, flatShading: true });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.35, roughness: 0.16 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, flatShading: true });
    localDisposables.materials.push(boneMat, amberMat, rockMat);

    for (const [rx, rz, side] of [[-4.1, -7.0, 1], [-4.1, -11.5, 1], [4.1, -7.0, -1], [4.1, -11.5, -1]] as [number, number, number][]) {
      const rib = new THREE.Mesh(boxGeo, boneMat);
      rib.scale.set(0.24, 2.1, 0.28);
      rib.position.set(rx, 1.0, rz);
      rib.rotation.z = side * -0.28;
      rib.castShadow = true;
      group.add(rib);
    }
    addCrystalCluster(group, -4.4, -14.2, 1.55, amberMat, rockMat, spireGeo, rockGeo);
    addCrystalCluster(group, 4.4, -14.2, 1.55, amberMat, rockMat, spireGeo, rockGeo);
  } else if (island.id === 'reelworld') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.45, metalness: 0.6, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.6 });
    const lensGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf43f5e, emissiveIntensity: 1.8 });
    localDisposables.materials.push(bodyMat, goldMat, lensGlowMat);

    addClockworkGear(group, -4.3, 1.3, -12.8, 1.75, Math.PI / 2, 0.35, goldMat, discGeo, boxGeo);
    addClockworkGear(group, 4.3, 1.3, -12.8, 1.75, Math.PI / 2, -0.35, bodyMat, discGeo, boxGeo);
    addStoneLantern(group, -3.7, -6.8, 1.15, bodyMat, lensGlowMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -6.8, 1.15, bodyMat, lensGlowMat, boxGeo, capGeo);
  } else if (island.id === 'melody') {
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.8 });
    const noteMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5 });
    const ebonyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.25 });
    localDisposables.materials.push(brassMat, noteMat, ebonyMat);

    for (const [ox, oz] of [[-4.1, -7.2], [4.1, -7.2], [-4.2, -13.6], [4.2, -13.6]]) {
      for (let p = -1; p <= 1; p++) {
        const pipe = new THREE.Mesh(trunkGeo, p === 0 ? brassMat : ebonyMat);
        pipe.scale.set(1.5, 2.0 - Math.abs(p) * 0.4, 1.5);
        pipe.position.set(ox + p * 0.3, 0.95, oz);
        group.add(pipe);
      }
    }
    addCrystalCluster(group, -3.7, -10.4, 1.3, noteMat, brassMat, spireGeo, rockGeo);
    addCrystalCluster(group, 3.7, -10.4, 1.3, noteMat, brassMat, spireGeo, rockGeo);
  } else if (island.id === 'crown') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.78, flatShading: true });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75 });
    localDisposables.materials.push(marbleMat, goldMat, velvetMat);

    addMarbleTemple(group, -4.2, -13.6, 1.3, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addMarbleTemple(group, 4.2, -13.6, 1.3, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addStoneLantern(group, -3.8, -6.8, 1.15, marbleMat, velvetMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -6.8, 1.15, marbleMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'builders') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.35, flatShading: true });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.5, metalness: 0.65, flatShading: true });
    const orangeGlow = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 1.8 });
    localDisposables.materials.push(yellowMat, steelMat, orangeGlow);

    for (const [cx, cz, dir] of [[-4.3, -13.2, 1], [4.3, -13.2, -1]]) {
      const mast = new THREE.Mesh(boxGeo, yellowMat);
      mast.scale.set(0.38, 2.8, 0.38);
      mast.position.set(cx, 1.4, cz);
      const boom = new THREE.Mesh(boxGeo, yellowMat);
      boom.scale.set(2.1, 0.26, 0.28);
      boom.position.set(cx + dir * 0.7, 2.7, cz);
      boom.rotation.z = dir * 0.14;
      group.add(mast, boom);
    }
    addStoneLantern(group, -3.7, -7.0, 1.15, steelMat, orangeGlow, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -7.0, 1.15, steelMat, orangeGlow, boxGeo, capGeo);
  } else if (island.id === 'starwatch') {
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.65, flatShading: true });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 });
    const starGlow = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.9 });
    localDisposables.materials.push(domeMat, brassMat, starGlow);

    for (const [dx, dz] of [[-4.2, -13.6], [4.2, -13.6]]) {
      const base = new THREE.Mesh(discGeo, domeMat);
      base.scale.set(0.95, 0.78, 0.95);
      base.position.set(dx, 0.38, dz);
      const dome = new THREE.Mesh(puffGeo, domeMat);
      dome.scale.set(1.75, 1.4, 1.75);
      dome.position.set(dx, 1.0, dz);
      const scope = new THREE.Mesh(trunkGeo, brassMat);
      scope.scale.set(2.6, 1.65, 2.6);
      scope.position.set(dx * 0.92, 1.65, dz + 0.3);
      scope.rotation.z = dx < 0 ? -0.55 : 0.55;
      group.add(base, dome, scope);
    }
    addCrystalCluster(group, -3.8, -7.2, 1.35, starGlow, domeMat, spireGeo, rockGeo);
    addCrystalCluster(group, 3.8, -7.2, 1.35, starGlow, domeMat, spireGeo, rockGeo);
  } else if (island.id === 'paperfold') {
    const paperWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true });
    const paperRed = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.78, flatShading: true });
    const paperGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.65, flatShading: true });
    localDisposables.materials.push(paperWhite, paperRed, paperGold);

    for (const [px, pz, mat] of [[-4.2, -6.8, paperRed], [4.2, -6.8, paperWhite], [-4.2, -13.8, paperGold], [4.2, -13.8, paperRed]] as [number, number, THREE.Material][]) {
      const peak = new THREE.Mesh(capGeo, mat);
      peak.scale.set(1.1, 1.9, 1.1);
      peak.position.set(px, 0.95, pz);
      peak.castShadow = true;
      group.add(peak);
    }
  } else if (island.id === 'skyport') {
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.55, flatShading: true });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, flatShading: true });
    const radarGlow = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.9 });
    localDisposables.materials.push(metalMat, orangeMat, radarGlow);

    for (const tx of [-4.2, 4.2]) {
      const shaft = new THREE.Mesh(trunkGeo, metalMat);
      shaft.scale.set(2.0, 2.2, 2.0);
      shaft.position.set(tx, 1.0, -13.4);
      const cab = new THREE.Mesh(discGeo, radarGlow);
      cab.scale.set(0.65, 0.38, 0.65);
      cab.position.set(tx, 2.15, -13.4);
      group.add(shaft, cab);
    }
    addStoneLantern(group, -3.7, -7.0, 1.15, metalMat, orangeMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -7.0, 1.15, metalMat, orangeMat, boxGeo, capGeo);
  } else if (island.id === 'circus') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65, flatShading: true });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.8 });
    localDisposables.materials.push(redMat, whiteMat, goldMat);

    for (const [tx, tz] of [[-4.2, -13.4], [4.2, -13.4]]) {
      const tentBase = new THREE.Mesh(discGeo, whiteMat);
      tentBase.scale.set(1.15, 0.85, 1.15);
      tentBase.position.set(tx, 0.42, tz);
      const tentTop = new THREE.Mesh(capGeo, redMat);
      tentTop.scale.set(1.9, 1.2, 1.9);
      tentTop.position.set(tx, 1.4, tz);
      group.add(tentBase, tentTop);
    }
    addStoneLantern(group, -3.7, -6.8, 1.15, redMat, goldMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -6.8, 1.15, whiteMat, goldMat, boxGeo, capGeo);
  } else if (island.id === 'mall') {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0891b2, emissiveIntensity: 0.6, roughness: 0.14, metalness: 0.4 });
    const neonPink = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.8 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.78 });
    localDisposables.materials.push(glassMat, neonPink, chromeMat);

    for (const [mx, mz] of [[-4.2, -13.5], [4.2, -13.5]]) {
      const tower = new THREE.Mesh(boxGeo, glassMat);
      tower.scale.set(1.4, 1.9, 1.1);
      tower.position.set(mx, 0.95, mz);
      const trim = new THREE.Mesh(boxGeo, neonPink);
      trim.scale.set(1.5, 0.22, 1.16);
      trim.position.set(mx, 1.75, mz);
      group.add(tower, trim);
    }
    addStoneLantern(group, -3.7, -7.0, 1.15, chromeMat, glassMat, boxGeo, capGeo);
    addStoneLantern(group, 3.8, -7.0, 1.15, chromeMat, neonPink, boxGeo, capGeo);
  } else if (island.id === 'armada') {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.55, flatShading: true });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.78, flatShading: true });
    const balloonMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75, flatShading: true });
    localDisposables.materials.push(hullMat, brassMat, balloonMat);

    for (const sx of [-4.2, 4.2]) {
      const gasBag = new THREE.Mesh(puffGeo, balloonMat);
      gasBag.scale.set(1.15, 0.85, 2.1);
      gasBag.position.set(sx, 2.0, -11.5);
      const gondola = new THREE.Mesh(boxGeo, hullMat);
      gondola.scale.set(0.5, 0.32, 1.3);
      gondola.position.set(sx, 1.35, -11.5);
      group.add(gasBag, gondola);
    }
    addClockworkGear(group, -3.8, 0.95, -6.5, 1.4, Math.PI / 2, 0.3, brassMat, discGeo, boxGeo);
    addClockworkGear(group, 3.8, 0.95, -6.5, 1.4, Math.PI / 2, -0.3, brassMat, discGeo, boxGeo);
  } else if (island.id === 'museum') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.12, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.82 });
    const relicGlow = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.9 });
    localDisposables.materials.push(marbleMat, goldMat, relicGlow);

    addMarbleTemple(group, -4.2, -13.6, 1.35, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addMarbleTemple(group, 4.2, -13.6, 1.35, marbleMat, goldMat, boxGeo, trunkGeo, capGeo);
    addCrystalCluster(group, -3.7, -7.2, 1.4, relicGlow, marbleMat, spireGeo, rockGeo);
    addCrystalCluster(group, 3.7, -7.2, 1.4, goldMat, marbleMat, spireGeo, rockGeo);
  }

  return group;
}


