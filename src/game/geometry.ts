import * as THREE from 'three';
import { SHAPE_SPECS, ShapeType } from './types';

function appendShapeOutline(
  target: THREE.Path,
  type: ShapeType,
  radius: number,
  clockwise: boolean,
  offsetY = 0,
): void {
  if (type === 'circle') {
    target.absarc(0, offsetY, radius, 0, Math.PI * 2, clockwise);
    return;
  }

  let pts: [number, number][] = [];
  if (type === 'triangle') {
    const r = radius * 1.18;
    pts = [
      [0, offsetY + r],
      [-r * 0.866, offsetY - r * 0.56],
      [r * 0.866, offsetY - r * 0.56],
    ];
  } else if (type === 'square') {
    const h = radius * 0.86;
    pts = [
      [-h, offsetY - h],
      [h, offsetY - h],
      [h, offsetY + h],
      [-h, offsetY + h],
    ];
  } else {
    const rx = radius * 0.82;
    const ry = radius * 1.15;
    pts = [
      [0, offsetY + ry],
      [-rx, offsetY],
      [0, offsetY - ry],
      [rx, offsetY],
    ];
  }

  const ordered = clockwise ? [...pts].reverse() : pts;
  target.moveTo(ordered[0][0], ordered[0][1]);
  for (let i = 1; i < ordered.length; i++) {
    target.lineTo(ordered[i][0], ordered[i][1]);
  }
  target.closePath();
}

/**
 * Builds a tapered upright trapezoid stone monolith wall with a real geometric
 * hole cut right through it so sky light shines straight through.
 */
export function createMonolithWallGeometry(
  type: ShapeType,
  bottomWidth = 1.95,
  topWidth = 1.18,
  height = 2.7,
  thickness = 0.36,
  holeRadius = 0.52,
  holeCenterY = -0.1,
): THREE.ExtrudeGeometry {
  const hb = bottomWidth / 2;
  const ht = topWidth / 2;
  const hh = height / 2;

  const outer = new THREE.Shape();
  outer.moveTo(-hb, -hh);
  outer.lineTo(hb, -hh);
  outer.lineTo(ht, hh);
  outer.lineTo(-ht, hh);
  outer.closePath();

  const hole = new THREE.Path();
  appendShapeOutline(hole, type, holeRadius, true, holeCenterY);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 32,
  });

  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a crisp bevel collar lining each carved monolith hole.
 */
export function createHoleRimGeometry(
  type: ShapeType,
  innerRadius = 0.51,
  rimWidth = 0.095,
  depth = 0.42,
): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  appendShapeOutline(outer, type, innerRadius + rimWidth, false, 0);

  const hole = new THREE.Path();
  appendShapeOutline(hole, type, innerRadius, true, 0);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 32,
  });

  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a composite 3D attacking geometric shape flying horizontally along -X
 * (its cross-section lies in the Y-Z plane so it passes straight through the +X hole).
 */
export function createAttackingShapeGroup(
  type: ShapeType,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] },
): THREE.Group {
  const spec = SHAPE_SPECS[type];
  const group = new THREE.Group();

  // 1. Primary 3D Prism / Block aligned to Y-Z hole plane (extruded along X)
  const bodyShape = new THREE.Shape();
  appendShapeOutline(bodyShape, type, 0.41, false, 0);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.82,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 28,
  });
  bodyGeo.translate(0, 0, -0.41);
  bodyGeo.computeVertexNormals();
  disposables.geometries.push(bodyGeo);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: spec.color,
    emissive: spec.emissive,
    emissiveIntensity: 0.22,
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.75,
    clearcoatRoughness: 0.18,
  });
  disposables.materials.push(bodyMat);

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  // Extrusion is along Z; rotate +90deg around Y so extrusion runs along X (direction of travel)
  bodyMesh.rotation.y = Math.PI / 2;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Crisp stylized highlight edges (like the bright geometric blocks in the reference)
  const edgeGeo = new THREE.EdgesGeometry(bodyGeo, 24);
  disposables.geometries.push(edgeGeo);
  const edgeMat = new THREE.LineBasicMaterial({
    color: spec.rimColor,
    transparent: true,
    opacity: 0.85,
  });
  disposables.materials.push(edgeMat);
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);
  edges.rotation.y = Math.PI / 2;
  group.add(edges);

  // 3. Secondary trailing fin / core band along the tail (+X side)
  const bandOuter = new THREE.Shape();
  appendShapeOutline(bandOuter, type, 0.45, false, 0);
  const bandInner = new THREE.Path();
  appendShapeOutline(bandInner, type, 0.37, true, 0);
  bandOuter.holes.push(bandInner);

  const bandGeo = new THREE.ExtrudeGeometry(bandOuter, {
    depth: 0.14,
    bevelEnabled: false,
    curveSegments: 24,
  });
  bandGeo.translate(0, 0, -0.07);
  bandGeo.computeVertexNormals();
  disposables.geometries.push(bandGeo);

  const bandMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: spec.rimColor,
    emissiveIntensity: 0.5,
    roughness: 0.55,
    metalness: 0.45,
  });
  disposables.materials.push(bandMat);

  const bandMesh = new THREE.Mesh(bandGeo, bandMat);
  bandMesh.rotation.y = Math.PI / 2;
  bandMesh.position.x = 0.24;
  group.add(bandMesh);

  return group;
}
