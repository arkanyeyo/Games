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
  } else if (type === 'diamond') {
    const rx = radius * 0.82;
    const ry = radius * 1.15;
    pts = [
      [0, offsetY + ry],
      [-rx, offsetY],
      [0, offsetY - ry],
      [rx, offsetY],
    ];
  } else if (type === 'pentagon' || type === 'hexagon' || type === 'octagon') {
    const sides = type === 'pentagon' ? 5 : type === 'hexagon' ? 6 : 8;
    const r =
      type === 'pentagon'
        ? radius * 1.06
        : type === 'hexagon'
          ? radius * 1.03
          : radius * 1.0;
    const startAngle = type === 'octagon' ? Math.PI / 8 : Math.PI / 2;
    for (let i = 0; i < sides; i++) {
      const a = startAngle + (i * Math.PI * 2) / sides;
      pts.push([Math.cos(a) * r, offsetY + Math.sin(a) * r]);
    }
  } else if (type === 'star') {
    const rOuter = radius * 1.12;
    const rInner = radius * 0.48;
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push([Math.cos(a) * r, offsetY + Math.sin(a) * r]);
    }
  } else if (type === 'cross') {
    const w = radius * 0.34;
    const L = radius * 0.96;
    pts = [
      [-w, offsetY + L],
      [-w, offsetY + w],
      [-L, offsetY + w],
      [-L, offsetY - w],
      [-w, offsetY - w],
      [-w, offsetY - L],
      [w, offsetY - L],
      [w, offsetY - w],
      [L, offsetY - w],
      [L, offsetY + w],
      [w, offsetY + w],
      [w, offsetY + L],
    ];
  } else if (type === 'trapezoid') {
    const topHalf = radius * 0.54;
    const botHalf = radius * 0.98;
    const h = radius * 0.72;
    pts = [
      [-topHalf, offsetY + h],
      [-botHalf, offsetY - h],
      [botHalf, offsetY - h],
      [topHalf, offsetY + h],
    ];
  } else if (type === 'parallelogram') {
    const halfW = radius * 0.56;
    const skew = radius * 0.38;
    const h = radius * 0.68;
    pts = [
      [-halfW + skew, offsetY + h],
      [-halfW - skew, offsetY - h],
      [halfW - skew, offsetY - h],
      [halfW + skew, offsetY + h],
    ];
  } else if (type === 'kite') {
    pts = [
      [0, offsetY + radius * 1.04],
      [-radius * 0.84, offsetY + radius * 0.24],
      [0, offsetY - radius * 1.08],
      [radius * 0.84, offsetY + radius * 0.24],
    ];
  } else if (type === 'chevron') {
    pts = [
      [0, offsetY + radius * 1.08],
      [-radius * 0.94, offsetY - radius * 0.88],
      [0, offsetY - radius * 0.34],
      [radius * 0.94, offsetY - radius * 0.88],
    ];
  } else if (type === 'heart') {
    const samples = 40;
    const s = radius * 0.061;
    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t) +
        2.2;
      pts.push([-hx * s, offsetY + hy * s]);
    }
  } else if (type === 'crescent') {
    // Star-shaped crescent around (0, offsetY) so concentric rims/holes never cross
    const cx1 = -0.04 * radius;
    const r1 = 0.94 * radius;
    const cx2 = 0.72 * radius;
    const r2 = 0.64 * radius;
    const xInt = 0.6518 * radius;
    const yInt = 0.6364 * radius;
    const a1Start = Math.atan2(yInt, xInt - cx1);
    const a1End = Math.PI * 2 - a1Start;
    const outerSegs = 24;
    for (let i = 0; i <= outerSegs; i++) {
      const a = a1Start + ((a1End - a1Start) * i) / outerSegs;
      pts.push([cx1 + Math.cos(a) * r1, offsetY + Math.sin(a) * r1]);
    }
    const a2Start = Math.atan2(-yInt, xInt - cx2);
    const a2End = -Math.PI * 2 + Math.atan2(yInt, xInt - cx2);
    const innerSegs = 18;
    for (let i = 1; i < innerSegs; i++) {
      const a = a2Start + ((a2End - a2Start) * i) / innerSegs;
      pts.push([cx2 + Math.cos(a) * r2, offsetY + Math.sin(a) * r2]);
    }
  } else if (type === 'leaf') {
    const h = radius * 1.06;
    const w = radius * 0.72;
    const segs = 18;
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      const y = h * (1 - 2 * t);
      const x = -w * Math.sin(t * Math.PI);
      pts.push([x, offsetY + y]);
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      const y = h * (-1 + 2 * t);
      const x = w * Math.sin(t * Math.PI);
      pts.push([x, offsetY + y]);
    }
  } else if (type === 'clover') {
    const samples = 48;
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      const r = radius * (0.74 + 0.28 * Math.cos(4 * a));
      pts.push([Math.cos(a) * r, offsetY + Math.sin(a) * r]);
    }
  } else if (type === 'droplet') {
    const samples = 36;
    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      const x =
        -0.96 * radius * Math.sin(t) * Math.pow(Math.sin(t / 2), 0.72);
      const y = radius * (0.98 * Math.cos(t) + 0.06);
      pts.push([x, offsetY + y]);
    }
  } else {
    // 'blob' (organic coral silhouette)
    const samples = 48;
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      const r =
        radius *
        (0.8 + 0.2 * Math.sin(3 * a + 0.4) + 0.09 * Math.cos(2 * a));
      pts.push([Math.cos(a) * r, offsetY + Math.sin(a) * r]);
    }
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

interface CrackSegment {
  points: [number, number][];
  width: number;
}

// 4 progressive damage stages placed on the trapezoid wall face (outside the center hole)
const CRACK_STAGE_SEGMENTS: CrackSegment[][] = [
  // Stage 1 (4 hearts left): Upper-right fracture radiating from hole corner
  [
    {
      width: 0.042,
      points: [
        [0.34, 0.32],
        [0.45, 0.52],
        [0.39, 0.72],
        [0.54, 0.94],
        [0.49, 1.18],
      ],
    },
    {
      width: 0.026,
      points: [
        [0.45, 0.52],
        [0.62, 0.58],
        [0.71, 0.72],
      ],
    },
  ],
  // Stage 2 (3 hearts left): Lower-left fracture down to the stone base
  [
    {
      width: 0.046,
      points: [
        [-0.36, -0.42],
        [-0.52, -0.64],
        [-0.44, -0.88],
        [-0.68, -1.16],
        [-0.74, -1.32],
      ],
    },
    {
      width: 0.028,
      points: [
        [-0.52, -0.64],
        [-0.72, -0.58],
        [-0.84, -0.74],
      ],
    },
  ],
  // Stage 3 (2 hearts left): Upper-left jagged split & fork
  [
    {
      width: 0.048,
      points: [
        [-0.32, 0.34],
        [-0.46, 0.56],
        [-0.35, 0.82],
        [-0.51, 1.06],
        [-0.44, 1.3],
      ],
    },
    {
      width: 0.03,
      points: [
        [-0.35, 0.82],
        [-0.14, 0.96],
        [-0.04, 1.18],
      ],
    },
  ],
  // Stage 4 (1 heart left - critical): Lower-right & crown center cracks
  [
    {
      width: 0.052,
      points: [
        [0.38, -0.44],
        [0.56, -0.68],
        [0.47, -0.95],
        [0.68, -1.24],
      ],
    },
    {
      width: 0.044,
      points: [
        [0.02, 0.44],
        [-0.08, 0.72],
        [0.06, 0.98],
        [-0.04, 1.3],
      ],
    },
  ],
];

function buildRibbonShape(points: [number, number][], halfWidth: number): THREE.Shape {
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

    // Taper width near endpoints for sharp crack tips
    const taper =
      i === 0 || i === points.length - 1 ? 0.45 : 1.0;
    const w = halfWidth * taper;
    leftSide.push([points[i][0] + nx * w, points[i][1] + ny * w]);
    rightSide.push([points[i][0] - nx * w, points[i][1] - ny * w]);
  }

  const shape = new THREE.Shape();
  shape.moveTo(leftSide[0][0], leftSide[0][1]);
  for (let i = 1; i < leftSide.length; i++) {
    shape.lineTo(leftSide[i][0], leftSide[i][1]);
  }
  for (let i = rightSide.length - 1; i >= 0; i--) {
    shape.lineTo(rightSide[i][0], rightSide[i][1]);
  }
  shape.closePath();
  return shape;
}

/**
 * Creates a progressive crack stage group (dark fissure + glowing blue inner-core vein)
 * aligned to the outer surface of a monolith wall (in wallMesh pre-rotated Z plane).
 */
export function createCrackStageGroup(
  stageIndex: number,
  darkMat: THREE.Material,
  glowMat: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
): THREE.Group {
  const segments = CRACK_STAGE_SEGMENTS[stageIndex] ?? CRACK_STAGE_SEGMENTS[0];
  const group = new THREE.Group();

  for (const seg of segments) {
    const outerShape = buildRibbonShape(seg.points, seg.width);
    const outerGeo = new THREE.ShapeGeometry(outerShape);
    disposables.geometries.push(outerGeo);
    const darkMesh = new THREE.Mesh(outerGeo, darkMat);
    darkMesh.position.z = 0.212;
    group.add(darkMesh);

    const veinShape = buildRibbonShape(seg.points, seg.width * 0.42);
    const veinGeo = new THREE.ShapeGeometry(veinShape);
    disposables.geometries.push(veinGeo);
    const veinMesh = new THREE.Mesh(veinGeo, glowMat);
    veinMesh.position.z = 0.214;
    group.add(veinMesh);
  }

  group.visible = false;
  return group;
}

