import * as THREE from 'three';
import { StoneAccessoryId } from './types';

export interface StoneAccessoryRig {
  id: StoneAccessoryId;
  group: THREE.Group;
  dispose: () => void;
  animate: (elapsed: number) => void;
}

export function createStoneAccessoryRig(id: StoneAccessoryId): StoneAccessoryRig {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const addPart = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  let animateFn: (elapsed: number) => void = () => {};

  if (id === 'duck') {
    const yellowMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfacc15,
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
      }),
    );
    const wingMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xeab308,
        roughness: 0.32,
        metalness: 0.04,
        clearcoat: 0.45,
      }),
    );
    const orangeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.35,
        metalness: 0.06,
      }),
    );
    const eyeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.12,
        metalness: 0.2,
      }),
    );
    const glintMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );

    // Base body
    const bodyGeo = trackGeo(new THREE.SphereGeometry(0.36, 22, 16));
    addPart(group, bodyGeo, yellowMat, 0, 0.25, -0.03, 0, 0, 0, 1.0, 0.78, 1.24);

    // Upturned tail tuft
    const tailGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.28, 12));
    addPart(group, tailGeo, yellowMat, 0, 0.36, -0.44, -0.82, 0, 0);

    // Two tucked side wings
    const wingGeo = trackGeo(new THREE.SphereGeometry(0.22, 16, 12));
    addPart(group, wingGeo, wingMat, -0.31, 0.28, -0.05, 0.1, 0, 0.22, 0.42, 0.68, 1.15);
    addPart(group, wingGeo, wingMat, 0.31, 0.28, -0.05, 0.1, 0, -0.22, 0.42, 0.68, 1.15);

    // Articulated head group
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.46, 0.18);
    group.add(headPivot);

    const headGeo = trackGeo(new THREE.SphereGeometry(0.25, 22, 18));
    addPart(headPivot, headGeo, yellowMat, 0, 0.16, 0.02);

    // Little crest feather on top of duck head
    const crestGeo = trackGeo(new THREE.ConeGeometry(0.06, 0.14, 10));
    addPart(headPivot, crestGeo, wingMat, 0, 0.41, 0.0, -0.28, 0, 0);

    // Flat wide orange duck bill (upper & lower mandible)
    const upperBillGeo = trackGeo(new THREE.SphereGeometry(0.14, 16, 12));
    addPart(headPivot, upperBillGeo, orangeMat, 0, 0.12, 0.25, 0.08, 0, 0, 1.25, 0.42, 1.28);
    addPart(headPivot, upperBillGeo, orangeMat, 0, 0.08, 0.23, -0.05, 0, 0, 1.08, 0.28, 1.12);

    // Glossy eyes with tiny specular dots
    const eyeGeo = trackGeo(new THREE.SphereGeometry(0.044, 12, 10));
    const glintGeo = trackGeo(new THREE.SphereGeometry(0.015, 8, 8));
    [-1, 1].forEach((side) => {
      addPart(headPivot, eyeGeo, eyeMat, side * 0.145, 0.22, 0.19);
      addPart(headPivot, glintGeo, glintMat, side * 0.156, 0.235, 0.226);
    });

    animateFn = (elapsed: number) => {
      headPivot.rotation.z = Math.sin(elapsed * 2.4) * 0.06;
      headPivot.rotation.x = Math.sin(elapsed * 1.7) * 0.05;
    };
  } else if (id === 'crystal') {
    const plinthMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.78,
        metalness: 0.22,
      }),
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.22,
        metalness: 0.88,
      }),
    );
    const mainCrystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.85,
        roughness: 0.12,
        metalness: 0.15,
        clearcoat: 1.0,
        flatShading: true,
      }),
    );
    const sideCrystalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xa855f7,
        emissive: 0x6b21a8,
        emissiveIntensity: 0.72,
        roughness: 0.15,
        metalness: 0.18,
        clearcoat: 0.9,
        flatShading: true,
      }),
    );

    const plinthGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.46, 0.14, 8));
    addPart(group, plinthGeo, plinthMat, 0, 0.07, 0);

    const ringGeo = trackGeo(new THREE.TorusGeometry(0.32, 0.04, 10, 18));
    addPart(group, ringGeo, goldMat, 0, 0.14, 0, Math.PI / 2, 0, 0);

    // Central crystal prism spire (shaft + sharp 6-sided point)
    const spirePivot = new THREE.Group();
    spirePivot.position.set(0, 0.12, 0);
    group.add(spirePivot);

    const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.56, 6));
    const tipGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.28, 6));
    addPart(spirePivot, shaftGeo, mainCrystalMat, 0, 0.28, 0);
    addPart(spirePivot, tipGeo, mainCrystalMat, 0, 0.7, 0);

    // 4 angled surrounding shards
    const shardShaftGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.34, 6));
    const shardTipGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.16, 6));
    const shardAngles = [0.2, Math.PI * 0.55, Math.PI * 1.1, Math.PI * 1.6];
    shardAngles.forEach((a, idx) => {
      const shardPivot = new THREE.Group();
      shardPivot.position.set(Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2);
      shardPivot.rotation.y = -a;
      shardPivot.rotation.z = -0.38 - (idx % 2) * 0.12;
      const mat = idx % 2 === 0 ? sideCrystalMat : mainCrystalMat;
      addPart(shardPivot, shardShaftGeo, mat, 0, 0.17, 0);
      addPart(shardPivot, shardTipGeo, mat, 0, 0.42, 0);
      spirePivot.add(shardPivot);
    });

    animateFn = (elapsed: number) => {
      mainCrystalMat.emissiveIntensity = 0.78 + Math.sin(elapsed * 2.8) * 0.25;
      sideCrystalMat.emissiveIntensity = 0.65 + Math.cos(elapsed * 2.3) * 0.22;
    };
  } else if (id === 'tophat') {
    const feltMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.76,
        metalness: 0.08,
      }),
    );
    const ribbonMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        roughness: 0.35,
        metalness: 0.15,
      }),
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.22,
        metalness: 0.88,
      }),
    );

    // Wide felt brim with subtle curled edge torus
    const brimGeo = trackGeo(new THREE.CylinderGeometry(0.58, 0.6, 0.06, 28));
    addPart(group, brimGeo, feltMat, 0, 0.04, 0);
    const brimRimGeo = trackGeo(new THREE.TorusGeometry(0.58, 0.035, 10, 28));
    addPart(group, brimRimGeo, feltMat, 0, 0.055, 0, Math.PI / 2, 0, 0);

    // Tall slightly flared top hat crown
    const crownGeo = trackGeo(new THREE.CylinderGeometry(0.41, 0.35, 0.64, 28));
    addPart(group, crownGeo, feltMat, 0, 0.38, 0);

    // Recessed top crown rim accent
    const topRimGeo = trackGeo(new THREE.TorusGeometry(0.4, 0.025, 8, 28));
    addPart(group, topRimGeo, feltMat, 0, 0.7, 0, Math.PI / 2, 0, 0);

    // Crimson ribbon band
    const bandGeo = trackGeo(new THREE.CylinderGeometry(0.365, 0.358, 0.13, 28));
    addPart(group, bandGeo, ribbonMat, 0, 0.14, 0);

    // Gold buckle clasp on the front (+Z)
    const buckleGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.13, 0.04));
    addPart(group, buckleGeo, goldMat, 0, 0.14, 0.365);
    const buckleInnerGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.07, 0.05));
    addPart(group, buckleInnerGeo, ribbonMat, 0, 0.14, 0.367);
  } else if (id === 'crown') {
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.2,
        metalness: 0.9,
      }),
    );
    const velvetMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        roughness: 0.85,
        metalness: 0.05,
      }),
    );
    const rubyMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        emissive: 0x9f1239,
        emissiveIntensity: 0.5,
        roughness: 0.12,
        clearcoat: 1,
      }),
    );
    const sapphireMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.5,
        roughness: 0.12,
        clearcoat: 1,
      }),
    );

    const bandGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.39, 0.22, 20));
    addPart(group, bandGeo, goldMat, 0, 0.12, 0);

    const velvetGeo = trackGeo(new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
    addPart(group, velvetGeo, velvetMat, 0, 0.16, 0, 0, 0, 0, 1, 0.72, 1);

    const spikeGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.32, 6));
    const pearlGeo = trackGeo(new THREE.SphereGeometry(0.055, 12, 10));
    const gemGeo = trackGeo(new THREE.OctahedronGeometry(0.065, 0));

    const prongs = 5;
    for (let i = 0; i < prongs; i++) {
      const a = (i / prongs) * Math.PI * 2 + Math.PI / 2;
      const rx = Math.cos(a) * 0.39;
      const rz = Math.sin(a) * 0.39;
      addPart(group, spikeGeo, goldMat, rx, 0.36, rz, Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
      addPart(group, pearlGeo, goldMat, Math.cos(a) * 0.42, 0.53, Math.sin(a) * 0.42);
      const gemMat = i % 2 === 0 ? rubyMat : sapphireMat;
      addPart(group, gemGeo, gemMat, Math.cos(a) * 0.43, 0.13, Math.sin(a) * 0.43, 0, a, 0);
    }
  } else if (id === 'halo') {
    const stonePedestalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.72,
        metalness: 0.22,
      }),
    );
    const haloMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.35,
        roughness: 0.18,
        metalness: 0.85,
      }),
    );
    const moteMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.5,
        roughness: 0.18,
        metalness: 0.3,
      }),
    );

    const anchorGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 0.08, 12));
    addPart(group, anchorGeo, stonePedestalMat, 0, 0.04, 0);
    const emitterGeo = trackGeo(new THREE.OctahedronGeometry(0.12, 0));
    addPart(group, emitterGeo, moteMat, 0, 0.12, 0, 0, 0, 0, 1, 0.6, 1);

    const haloPivot = new THREE.Group();
    haloPivot.position.set(0, 0.52, 0);
    haloPivot.rotation.z = 0.12;
    group.add(haloPivot);

    const haloGeo = trackGeo(new THREE.TorusGeometry(0.46, 0.055, 14, 36));
    addPart(haloPivot, haloGeo, haloMat, 0, 0, 0, Math.PI / 2, 0, 0);

    const moteGeo = trackGeo(new THREE.OctahedronGeometry(0.065, 0));
    const motes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const m = addPart(
        haloPivot,
        moteGeo,
        moteMat,
        Math.cos(a) * 0.62,
        0,
        Math.sin(a) * 0.62,
      );
      motes.push(m);
    }

    animateFn = (elapsed: number) => {
      haloPivot.position.y = 0.52 + Math.sin(elapsed * 2.5) * 0.06;
      haloPivot.rotation.y = elapsed * 1.4;
      motes.forEach((m, idx) => {
        m.rotation.y = elapsed * 2.5 + idx;
      });
    };
  } else if (id === 'sprout') {
    const soilMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x573628,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    const stemMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        roughness: 0.55,
        metalness: 0.05,
      }),
    );
    const leafMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x4ade80,
        emissive: 0x15803d,
        emissiveIntensity: 0.18,
        roughness: 0.32,
        metalness: 0.05,
        clearcoat: 0.45,
      }),
    );
    const dewMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.4,
        roughness: 0.08,
        clearcoat: 1.0,
      }),
    );

    const moundGeo = trackGeo(new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5));
    addPart(group, moundGeo, soilMat, 0, 0, 0, 0, 0, 0, 1.1, 0.45, 1.1);

    const stemPivot = new THREE.Group();
    group.add(stemPivot);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 0),
      new THREE.Vector3(0.03, 0.28, 0.02),
      new THREE.Vector3(-0.02, 0.5, 0),
    ]);
    const stemGeo = trackGeo(new THREE.TubeGeometry(curve, 14, 0.045, 8, false));
    addPart(stemPivot, stemGeo, stemMat);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.22, 0.16, 0.44, 0.02);
    leafShape.quadraticCurveTo(0.22, -0.14, 0, 0);
    const leafGeo = trackGeo(
      new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      }),
    );
    addPart(stemPivot, leafGeo, leafMat, -0.02, 0.48, 0, -0.35, 0.15, 0.35);
    addPart(stemPivot, leafGeo, leafMat, -0.02, 0.46, 0, -0.3, Math.PI - 0.15, -0.45);

    const dewGeo = trackGeo(new THREE.SphereGeometry(0.055, 12, 10));
    addPart(stemPivot, dewGeo, dewMat, 0.24, 0.56, 0.05);

    animateFn = (elapsed: number) => {
      stemPivot.rotation.z = Math.sin(elapsed * 2.1) * 0.08;
      stemPivot.rotation.x = Math.cos(elapsed * 1.6) * 0.05;
    };
  } else if (id === 'viking') {
    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        roughness: 0.34,
        metalness: 0.82,
      }),
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.26,
        metalness: 0.86,
      }),
    );
    const hornMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        roughness: 0.38,
        metalness: 0.06,
      }),
    );

    // Steel dome
    const domeGeo = trackGeo(new THREE.SphereGeometry(0.42, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52));
    addPart(group, domeGeo, steelMat, 0, 0.04, 0);

    // Brass brow ring & center crest ridge
    const browGeo = trackGeo(new THREE.CylinderGeometry(0.435, 0.435, 0.1, 24));
    addPart(group, browGeo, brassMat, 0, 0.08, 0);
    const ridgeGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.032, 8, 20, Math.PI));
    addPart(group, ridgeGeo, brassMat, 0, 0.06, 0, 0, Math.PI / 2, 0);

    // Front brass nose guard
    const noseGeo = trackGeo(new THREE.BoxGeometry(0.075, 0.18, 0.04));
    addPart(group, noseGeo, brassMat, 0, 0.02, 0.44);

    // Curved twin horns
    [-1, 1].forEach((side) => {
      const hornCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.38, 0.22, 0),
        new THREE.Vector3(side * 0.62, 0.28, 0.05),
        new THREE.Vector3(side * 0.72, 0.54, 0.08),
        new THREE.Vector3(side * 0.64, 0.72, 0.04),
      ]);
      const hornGeo = trackGeo(new THREE.TubeGeometry(hornCurve, 16, 0.062, 10, false));
      const hornTipGeo = trackGeo(new THREE.ConeGeometry(0.06, 0.16, 10));
      addPart(group, hornGeo, hornMat);
      addPart(group, hornTipGeo, hornMat, side * 0.62, 0.78, 0.03, 0, 0, side * 0.42);

      const collarGeo = trackGeo(new THREE.TorusGeometry(0.08, 0.025, 8, 14));
      addPart(group, collarGeo, brassMat, side * 0.4, 0.23, 0, 0, Math.PI / 2, 0);
    });
  } else if (id === 'wizard') {
    const hatMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x312e81,
        roughness: 0.68,
        metalness: 0.15,
      }),
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.28,
        roughness: 0.24,
        metalness: 0.85,
      }),
    );

    // Wide brim
    const brimGeo = trackGeo(new THREE.CylinderGeometry(0.6, 0.66, 0.055, 28));
    addPart(group, brimGeo, hatMat, 0, 0.04, 0);

    // Gold hat sash
    const sashGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.4, 0.11, 24));
    addPart(group, sashGeo, goldMat, 0, 0.11, 0);

    // Lower cone + bent upper spire
    const baseConeGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.39, 0.42, 20));
    addPart(group, baseConeGeo, hatMat, 0, 0.34, 0);

    const tipConeGeo = trackGeo(new THREE.ConeGeometry(0.2, 0.48, 20));
    addPart(group, tipConeGeo, hatMat, 0.1, 0.68, -0.06, -0.22, 0, -0.42);

    // Front golden star ornament
    const starGeo = trackGeo(new THREE.OctahedronGeometry(0.08, 0));
    addPart(group, starGeo, goldMat, 0, 0.26, 0.35, 0, 0, Math.PI / 4, 1, 1, 0.45);
  } else if (id === 'headphones') {
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.42,
        metalness: 0.55,
      }),
    );
    const padMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.78,
        metalness: 0.08,
      }),
    );
    const neonMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.15,
        roughness: 0.18,
        metalness: 0.35,
      }),
    );

    // Padded overhead arch
    const archGeo = trackGeo(new THREE.TorusGeometry(0.54, 0.055, 12, 28, Math.PI));
    addPart(group, archGeo, bandMat, 0, 0.14, 0);
    const topPadGeo = trackGeo(new THREE.TorusGeometry(0.51, 0.042, 10, 20, Math.PI * 0.6));
    addPart(group, topPadGeo, padMat, 0, 0.14, 0, 0, 0, Math.PI * 0.2);

    // Twin earcups clamped onto sides of the capstone
    const cupGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 22));
    const cushionGeo = trackGeo(new THREE.TorusGeometry(0.2, 0.055, 10, 22));
    const ledRingGeo = trackGeo(new THREE.TorusGeometry(0.16, 0.025, 8, 22));
    [-1, 1].forEach((side) => {
      addPart(group, cupGeo, bandMat, side * 0.56, 0.14, 0, 0, 0, Math.PI / 2);
      addPart(group, cushionGeo, padMat, side * 0.49, 0.14, 0, 0, Math.PI / 2, 0);
      addPart(group, ledRingGeo, neonMat, side * 0.635, 0.14, 0, 0, Math.PI / 2, 0);
    });

    animateFn = (elapsed: number) => {
      neonMat.emissiveIntensity = 0.95 + Math.sin(elapsed * 4.2) * 0.45;
    };
  } else if (id === 'cat_ears') {
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e1b4b,
        roughness: 0.5,
        metalness: 0.25,
      }),
    );
    const outerEarMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x312e81,
        roughness: 0.55,
        metalness: 0.12,
      }),
    );
    const innerEarMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf472b6,
        emissive: 0xdb2777,
        emissiveIntensity: 0.35,
        roughness: 0.28,
        clearcoat: 0.4,
      }),
    );
    const bellGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.22,
        metalness: 0.88,
      }),
    );

    const headbandGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.036, 10, 24, Math.PI));
    addPart(group, headbandGeo, bandMat, 0, 0.05, 0);

    const earGeo = trackGeo(new THREE.ConeGeometry(0.18, 0.38, 4));
    const innerGeo = trackGeo(new THREE.ConeGeometry(0.1, 0.24, 4));
    const earPivots: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.27, 0.24, 0.02);
      pivot.rotation.z = -side * 0.32;
      pivot.rotation.y = Math.PI / 4;
      addPart(pivot, earGeo, outerEarMat, 0, 0.14, 0);
      addPart(pivot, innerGeo, innerEarMat, 0, 0.12, 0.06);
      group.add(pivot);
      earPivots.push(pivot);
    });

    const bellGeo = trackGeo(new THREE.SphereGeometry(0.065, 12, 10));
    addPart(group, bellGeo, bellGoldMat, 0, 0.26, 0.18);

    animateFn = (elapsed: number) => {
      const twitch = Math.pow(Math.max(0, Math.sin(elapsed * 2.2)), 14) * 0.16;
      earPivots[0].rotation.z = 0.32 + twitch;
      earPivots[1].rotation.z = -0.32 - twitch * 0.5;
    };
  } else if (id === 'propeller') {
    const redMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.48, metalness: 0.08 }),
    );
    const blueMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.48, metalness: 0.08 }),
    );
    const yellowMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.18 }),
    );
    const greenMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35, metalness: 0.18 }),
    );
    const chromeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 }),
    );

    // Striped beanie dome (4 quarters)
    const sliceGeo = trackGeo(
      new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 0.5, 0, Math.PI * 0.52),
    );
    const sliceMats = [redMat, blueMat, yellowMat, greenMat];
    for (let i = 0; i < 4; i++) {
      addPart(group, sliceGeo, sliceMats[i], 0, 0.02, 0, 0, i * (Math.PI / 2), 0);
    }

    // Little front cap visor
    const visorGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.28, 0.04, 16, 1, false, -0.9, 1.8));
    addPart(group, visorGeo, blueMat, 0, 0.05, 0.34, 0.1, 0, 0, 1.0, 1.0, 0.75);

    // Stem + spinning dual-color propeller
    const stemGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.18, 10));
    addPart(group, stemGeo, chromeMat, 0, 0.48, 0);

    const spinnerPivot = new THREE.Group();
    spinnerPivot.position.set(0, 0.58, 0);
    group.add(spinnerPivot);

    const hubGeo = trackGeo(new THREE.SphereGeometry(0.06, 12, 10));
    addPart(spinnerPivot, hubGeo, chromeMat);
    const bladeGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.02, 0.09));
    addPart(spinnerPivot, bladeGeo, yellowMat, -0.18, 0, 0, 0.25, 0, 0);
    addPart(spinnerPivot, bladeGeo, greenMat, 0.18, 0, 0, -0.25, 0, 0);

    animateFn = (elapsed: number) => {
      spinnerPivot.rotation.y = elapsed * 9.5;
    };
  } else if (id === 'chef') {
    const linenMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.72,
        metalness: 0.04,
      }),
    );
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        roughness: 0.45,
        metalness: 0.08,
      }),
    );

    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.4, 0.22, 24));
    addPart(group, collarGeo, linenMat, 0, 0.13, 0);
    const stripeGeo = trackGeo(new THREE.CylinderGeometry(0.405, 0.405, 0.06, 24));
    addPart(group, stripeGeo, bandMat, 0, 0.08, 0);

    // Puffy pleated mushroom crown
    const centerPuffGeo = trackGeo(new THREE.SphereGeometry(0.36, 20, 14));
    addPart(group, centerPuffGeo, linenMat, 0, 0.42, 0, 0, 0, 0, 1.05, 0.85, 1.05);
    const lobeGeo = trackGeo(new THREE.SphereGeometry(0.21, 16, 12));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addPart(group, lobeGeo, linenMat, Math.cos(a) * 0.25, 0.41, Math.sin(a) * 0.25);
    }

    animateFn = (elapsed: number) => {
      group.rotation.z = Math.sin(elapsed * 2.0) * 0.035;
    };
  } else if (id === 'pirate') {
    const leatherMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.65,
        metalness: 0.15,
      }),
    );
    const trimGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.24,
        metalness: 0.88,
      }),
    );
    const featherMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.45,
        metalness: 0.08,
      }),
    );

    const crownGeo = trackGeo(new THREE.SphereGeometry(0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55));
    addPart(group, crownGeo, leatherMat, 0, 0.08, 0);

    // Three upturned tricorne flaps + gold trim
    const flapGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.22, 0.06));
    const trimGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.045, 0.07));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const pivot = new THREE.Group();
      pivot.rotation.y = a;
      addPart(pivot, flapGeo, leatherMat, 0, 0.22, 0.34, -0.25, 0, 0);
      addPart(pivot, trimGeo, trimGoldMat, 0, 0.32, 0.31, -0.25, 0, 0);
      group.add(pivot);
    }

    // Front golden emblem + plumed crimson feather
    const crestGeo = trackGeo(new THREE.OctahedronGeometry(0.08, 0));
    addPart(group, crestGeo, trimGoldMat, 0, 0.23, 0.36, 0, 0, 0, 1, 1, 0.45);
    const plumeGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.38, 10));
    const plume = addPart(group, plumeGeo, featherMat, -0.32, 0.38, -0.1, -0.35, 0, 0.45);

    animateFn = (elapsed: number) => {
      plume.rotation.z = 0.45 + Math.sin(elapsed * 3.1) * 0.09;
    };
  } else if (id === 'samurai') {
    const lacquerMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x111827,
        roughness: 0.25,
        metalness: 0.45,
        clearcoat: 0.85,
      }),
    );
    const crimsonMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xb91c1c,
        roughness: 0.28,
        metalness: 0.3,
        clearcoat: 0.7,
      }),
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.22,
        roughness: 0.2,
        metalness: 0.9,
      }),
    );

    const bowlGeo = trackGeo(new THREE.SphereGeometry(0.42, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52));
    addPart(group, bowlGeo, lacquerMat, 0, 0.05, 0);

    // Sweeping back/side shikoro neck-guard tiers
    const guardGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.56, 0.14, 18, 1, false, Math.PI * 0.25, Math.PI * 1.5));
    addPart(group, guardGeo, crimsonMat, 0, 0.07, -0.02, 0.1, 0, 0);

    // Front visor & iconic golden crescent kuwagata horns
    const visorGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.05, 0.16));
    addPart(group, visorGeo, crimsonMat, 0, 0.1, 0.38, 0.25, 0, 0);

    const centerGemGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12));
    addPart(group, centerGemGeo, goldMat, 0, 0.24, 0.4, Math.PI / 2, 0, 0);

    [-1, 1].forEach((side) => {
      const hornCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.04, 0.24, 0.4),
        new THREE.Vector3(side * 0.32, 0.42, 0.35),
        new THREE.Vector3(side * 0.46, 0.72, 0.22),
      ]);
      const bladeGeo = trackGeo(new THREE.TubeGeometry(hornCurve, 14, 0.036, 6, false));
      const tipGeo = trackGeo(new THREE.ConeGeometry(0.04, 0.14, 6));
      addPart(group, bladeGeo, goldMat);
      addPart(group, tipGeo, goldMat, side * 0.49, 0.78, 0.19, -0.3, 0, -side * 0.32);
    });
  }

  return {
    id,
    group,
    animate: animateFn,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
