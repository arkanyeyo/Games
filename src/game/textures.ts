import * as THREE from 'three';
import { ISLANDS, IslandSpec, STONE_SKINS, StoneSkinSpec } from './catalog';

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createStoneAlbedoTexture(
  maxAnisotropy: number,
  skin: StoneSkinSpec = STONE_SKINS[0],
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(4091 + skin.id.length * 97);

  ctx.fillStyle = skin.albedoBase;
  ctx.fillRect(0, 0, size, size);

  // Soft mineral mottling
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 7;
    ctx.fillStyle = rand() > 0.5 ? skin.albedoFleckLight : skin.albedoFleckDark;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine rock grain speckles
  for (let i = 0; i < 3800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.65 ? skin.albedoFleckLight : skin.albedoFleckDark;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Chiseled stone fissures / veins
  ctx.strokeStyle = skin.fissureColor;
  ctx.lineWidth =
    skin.id === 'gold' ||
    skin.id === 'jade' ||
    skin.id === 'neonite' ||
    skin.id === 'marble'
      ? 2.1
      : 1.4;
  const veinCount = skin.id === 'marble' || skin.id === 'neonite' ? 22 : 14;
  for (let i = 0; i < veinCount; i++) {
    let cx = rand() * size;
    let cy = rand() * size;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const steps = 4 + Math.floor(rand() * 5);
    for (let s = 0; s < steps; s++) {
      cx += (rand() - 0.5) * (skin.id === 'marble' ? 76 : 52);
      cy += (rand() - 0.5) * (skin.id === 'marble' ? 76 : 52);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  if (skin.id === 'neonite') {
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.52)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 12; i++) {
      let cx = rand() * size;
      let cy = rand() * size;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += (rand() - 0.5) * 60;
        cy += (rand() - 0.5) * 60;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 1.2);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createStoneBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(8837);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.5;
    const v = Math.floor(100 + rand() * 58);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 1.2);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTurfTexture(
  maxAnisotropy: number,
  island: IslandSpec = ISLANDS[0],
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(2177 + island.stageNumber * 313);

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    24,
    size * 0.5,
    size * 0.5,
    size * 0.65,
  );
  grad.addColorStop(0, island.grassStops[0]);
  grad.addColorStop(0.7, island.grassStops[1]);
  grad.addColorStop(1, island.grassStops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Surface mottling / fallen petals / frost patches / ember speckles
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 8;
    ctx.fillStyle =
      rand() > 0.5 ? island.grassLightFleck : island.grassDarkFleck;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp grass blade / magma crack strokes
  ctx.lineWidth = island.id === 'volcanic' ? 2.0 : 1.6;
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.strokeStyle =
      rand() > 0.45 ? island.grassLightFleck : island.grassDarkFleck;
    ctx.beginPath();
    ctx.moveTo(x, y);
    if (island.id === 'volcanic') {
      ctx.lineTo(x + (rand() - 0.5) * 14, y + (rand() - 0.5) * 14);
    } else {
      ctx.lineTo(x + (rand() - 0.5) * 6, y - 4 - rand() * 6);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createNeonTurfTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    24,
    size * 0.5,
    size * 0.5,
    size * 0.65,
  );
  grad.addColorStop(0, '#31105e');
  grad.addColorStop(0.65, '#1e0b3b');
  grad.addColorStop(1, '#09061a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.38)';
  ctx.lineWidth = 2;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, size - 16, size - 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSkyBackdropTexture(
  island: IslandSpec = ISLANDS[0],
): THREE.CanvasTexture {
  const width = 32;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, island.skyStops[0]);
  grad.addColorStop(0.35, island.skyStops[1]);
  grad.addColorStop(0.7, island.skyStops[2]);
  grad.addColorStop(1, island.skyStops[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createNeonBackdropTexture(
  stops: [string, string, string, string],
): THREE.CanvasTexture {
  const width = 32;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.35, stops[1]);
  grad.addColorStop(0.72, stops[2]);
  grad.addColorStop(1, stops[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 12, half, half, half);
  grad.addColorStop(0, 'rgba(20, 48, 10, 0.48)');
  grad.addColorStop(0.55, 'rgba(20, 48, 10, 0.2)');
  grad.addColorStop(1, 'rgba(20, 48, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
