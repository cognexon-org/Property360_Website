import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CameraView, FurnitureItem, RoomConfig, StudioProject, TransformMode } from '../types';
import { createVisibilityRafLoop } from '../utils/visibilityRafLoop';
import { furnitureFootprints } from './furnitureFootprints';

interface StudioSceneProps {
  project: StudioProject;
  selectedId: string | null;
  transformMode: TransformMode;
  cameraView: CameraView;
  snapshotToken: number;
  onSelect: (id: string | null) => void;
  onChangeItem: (item: FurnitureItem) => void;
}

function standard(color: string | number, roughness = 0.65, metalness = 0.02) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function physical(color: string | number, roughness = 0.6, metalness = 0.02, clearcoat = 0.2) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.32 });
}

function addMesh(
  group: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  mat: THREE.Material,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0]
) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addRounded(
  group: THREE.Object3D,
  size: [number, number, number],
  mat: THREE.Material,
  position: [number, number, number],
  radius = 0.06,
  rotation: [number, number, number] = [0, 0, 0]
) {
  return addMesh(group, new RoundedBoxGeometry(...size, 5, radius), mat, position, rotation);
}

function furnitureGroup(item: FurnitureItem) {
  const group = new THREE.Group();
  group.name = item.name;
  group.userData.itemId = item.id;
  const [w, d, h] = furnitureFootprints[item.kind];
  const main = new THREE.MeshPhysicalMaterial({
    color: item.color,
    roughness: item.kind === 'table' || item.kind === 'cabinet' ? 0.48 : 0.75,
    metalness: item.kind === 'table' ? 0.04 : 0.01,
    clearcoat: item.kind === 'table' || item.kind === 'cabinet' ? 0.45 : 0.08,
    sheen: item.kind === 'sofa' || item.kind === 'chair' || item.kind === 'bed' ? 0.5 : 0,
    sheenColor: new THREE.Color('#ffffff')
  });
  const dark = physical('#17211f', 0.46, 0.34, 0.24);
  const light = standard('#f0ece5', 0.9);
  const warmMetal = physical('#b49769', 0.35, 0.72, 0.55);

  switch (item.kind) {
    case 'sofa': {
      addRounded(group, [w, h * 0.4, d], main, [0, h * 0.29, 0], 0.14);
      addRounded(group, [w, h * 0.72, d * 0.18], main, [0, h * 0.72, -d * 0.39], 0.08, [-0.11, 0, 0]);
      addRounded(group, [d * 0.2, h * 0.58, d], main, [-w * 0.46, h * 0.52, 0], 0.08);
      addRounded(group, [d * 0.2, h * 0.58, d], main, [w * 0.46, h * 0.52, 0], 0.08);
      [-0.66, 0, 0.66].forEach((offset) => addRounded(group, [w / 3.25, h * 0.14, d * 0.7], light, [offset * w / 1.55, h * 0.53, d * 0.025], 0.07));
      [-0.78, 0.78].forEach((offset, index) => addRounded(group, [0.38, 0.36, 0.13], standard(index ? '#537269' : '#b58668', 0.86), [offset, h * 0.82, -d * 0.24], 0.08, [0, 0, index ? -0.16 : 0.16]));
      [-0.87, 0.87].forEach((x) => [-0.29, 0.29].forEach((z) => addRounded(group, [0.08, 0.16, 0.08], dark, [x, 0.08, z], 0.02)));
      break;
    }
    case 'chair': {
      addRounded(group, [w * 0.9, h * 0.14, d * 0.88], main, [0, h * 0.48, 0], 0.08);
      addRounded(group, [w * 0.9, h * 0.62, d * 0.17], main, [0, h * 0.72, -d * 0.36], 0.075, [-0.14, 0, 0]);
      addRounded(group, [w * 0.72, h * 0.08, d * 0.7], light, [0, h * 0.57, 0.015], 0.055);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => addMesh(group, new THREE.CylinderGeometry(0.026, 0.04, h * 0.48, 12), dark, [x * w * 0.34, h * 0.24, z * d * 0.34]));
      break;
    }
    case 'table': {
      addMesh(group, new THREE.CylinderGeometry(w * 0.47, w * 0.47, h * 0.13, 64), main, [0, h * 0.88, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.075, 0.2, h * 0.78, 28), dark, [0, h * 0.43, 0]);
      addMesh(group, new THREE.CylinderGeometry(w * 0.28, w * 0.36, h * 0.06, 36), dark, [0, h * 0.03, 0]);
      addMesh(group, new THREE.TorusGeometry(w * 0.34, 0.018, 10, 48), warmMetal, [0, h * 0.96, 0], [-Math.PI / 2, 0, 0]);
      break;
    }
    case 'bed': {
      addRounded(group, [w, h * 0.32, d], dark, [0, h * 0.2, 0], 0.09);
      addRounded(group, [w * 0.95, h * 0.3, d * 0.94], main, [0, h * 0.44, 0], 0.1);
      addRounded(group, [w, h * 1.22, d * 0.13], main, [0, h * 0.66, -d * 0.46], 0.08);
      addRounded(group, [w * 0.9, h * 0.08, d * 0.62], standard('#e9dfd3', 0.92), [0, h * 0.64, d * 0.1], 0.05);
      [-0.48, 0.48].forEach((x) => addRounded(group, [w * 0.38, h * 0.16, d * 0.28], light, [x * w * 0.42, h * 0.71, -d * 0.25], 0.08));
      break;
    }
    case 'cabinet': {
      addRounded(group, [w, h, d], main, [0, h * 0.5, 0], 0.075);
      addRounded(group, [w * 0.98, h * 0.025, d * 1.04], dark, [0, h * 0.985, 0], 0.02);
      addMesh(group, new THREE.BoxGeometry(0.015, h * 0.9, d * 1.03), dark, [0, h * 0.5, d * 0.015]);
      [-0.18, 0.18].forEach((x) => addMesh(group, new THREE.CylinderGeometry(0.018, 0.018, 0.18, 12), warmMetal, [x, h * 0.53, d * 0.53], [Math.PI / 2, 0, 0]));
      [-0.46, 0.46].forEach((x) => addRounded(group, [0.07, 0.08, 0.07], dark, [x * w, 0.04, 0], 0.018));
      break;
    }
    case 'plant': {
      addMesh(group, new THREE.CylinderGeometry(w * 0.25, w * 0.31, h * 0.33, 28), physical('#93644b', 0.58, 0, 0.35), [0, h * 0.165, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.025, 0.045, h * 0.67, 12), standard('#365e43', 0.8), [0, h * 0.62, 0]);
      for (let index = 0; index < 11; index += 1) {
        const angle = index / 11 * Math.PI * 2;
        const leaf = addMesh(group, new THREE.SphereGeometry(w * 0.25, 18, 12), standard(item.color, 0.78), [Math.cos(angle) * w * 0.23, h * (0.66 + (index % 3) * 0.1), Math.sin(angle) * d * 0.23]);
        leaf.scale.set(0.48, 1.32, 0.33);
        leaf.rotation.z = Math.cos(angle) * 0.58;
        leaf.rotation.x = Math.sin(angle) * 0.24;
      }
      break;
    }
    case 'lamp': {
      addMesh(group, new THREE.CylinderGeometry(w * 0.29, w * 0.33, h * 0.055, 36), dark, [0, h * 0.028, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.024, 0.028, h * 0.72, 14), warmMetal, [0, h * 0.39, 0]);
      addMesh(group, new THREE.TorusGeometry(w * 0.34, 0.026, 10, 52, Math.PI * 1.05), warmMetal, [w * 0.26, h * 0.82, 0], [0, 0, Math.PI / 2]);
      const shade = addMesh(group, new THREE.ConeGeometry(w * 0.27, h * 0.24, 36, 1, true), physical(item.color, 0.44, 0.05, 0.32), [w * 0.58, h * 0.98, 0], [0, 0, Math.PI]);
      shade.material.side = THREE.DoubleSide;
      const bulb = addMesh(group, new THREE.SphereGeometry(0.075, 18, 18), new THREE.MeshStandardMaterial({ color: '#fff0bc', emissive: '#ffd36a', emissiveIntensity: 3 }), [w * 0.58, h * 0.88, 0]);
      bulb.userData.ignorePick = true;
      break;
    }
  }

  group.position.set(item.x, 0, item.z);
  group.rotation.y = item.rotation;
  group.scale.setScalar(item.scale);
  group.traverse((child) => { child.userData.itemId = item.id; });
  return group;
}

function makeWoodTexture(color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const gradient = context.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, new THREE.Color(color).offsetHSL(0, -0.05, 0.08).getStyle());
  gradient.addColorStop(0.5, color);
  gradient.addColorStop(1, new THREE.Color(color).offsetHSL(0, 0.03, -0.09).getStyle());
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);
  context.globalAlpha = 0.16;
  for (let y = 0; y < 512; y += 48) {
    context.fillStyle = y % 96 === 0 ? '#ffffff' : '#000000';
    context.fillRect(0, y, 512, 2);
    const offset = (y / 48) % 2 ? 70 : 0;
    for (let x = -offset; x < 512; x += 150) context.fillRect(x, y, 1.5, 48);
  }
  context.globalAlpha = 0.055;
  for (let line = 0; line < 120; line += 1) {
    context.strokeStyle = line % 2 ? '#ffffff' : '#000000';
    context.beginPath();
    const y = Math.random() * 512;
    context.moveTo(0, y);
    context.bezierCurveTo(150, y + Math.random() * 9, 350, y - Math.random() * 9, 512, y + Math.random() * 5);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.6, 3.6);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const context = canvas.getContext('2d')!;
  const gradient = context.createLinearGradient(0, 0, 512, 384);
  gradient.addColorStop(0, '#8f7f6e');
  gradient.addColorStop(1, '#665e61');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 384);
  context.strokeStyle = 'rgba(240,231,215,.28)';
  context.lineWidth = 3;
  for (let index = -3; index < 10; index += 1) {
    context.beginPath();
    context.moveTo(index * 76, 0);
    context.lineTo(index * 76 + 240, 384);
    context.stroke();
  }
  context.strokeStyle = 'rgba(24,37,35,.18)';
  context.lineWidth = 2;
  for (let y = 35; y < 384; y += 70) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(512, y + 28);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const context = canvas.getContext('2d')!;
  const sky = context.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#89bfc7');
  sky.addColorStop(0.55, '#b8d6cf');
  sky.addColorStop(1, '#d4b790');
  context.fillStyle = sky;
  context.fillRect(0, 0, 640, 420);
  context.fillStyle = 'rgba(33,57,56,.58)';
  for (let index = 0; index < 16; index += 1) {
    const width = 28 + Math.random() * 58;
    const height = 70 + Math.random() * 180;
    const x = index * 44 - 15;
    context.fillRect(x, 420 - height, width, height);
    context.fillStyle = 'rgba(241,218,151,.45)';
    for (let wy = 420 - height + 16; wy < 405; wy += 20) {
      for (let wx = x + 8; wx < x + width - 6; wx += 15) context.fillRect(wx, wy, 5, 7);
    }
    context.fillStyle = 'rgba(33,57,56,.58)';
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface RoomBuild {
  group: THREE.Group;
  grid: THREE.GridHelper;
  textures: THREE.Texture[];
}

interface SceneRuntime {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  transform: TransformControls;
  itemsRoot: THREE.Group;
  itemGroups: Map<string, THREE.Group>;
  itemSignatures: Map<string, string>;
  roomGroup: THREE.Group | null;
  roomTextures: THREE.Texture[];
  grid: THREE.GridHelper | null;
  selectionBox: THREE.BoxHelper | null;
}

function disposeObject3D(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((object) => {
    const renderable = object as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (renderable.geometry) geometries.add(renderable.geometry);
    if (Array.isArray(renderable.material)) renderable.material.forEach((material) => materials.add(material));
    else if (renderable.material) materials.add(renderable.material);
    if (object instanceof THREE.Light && 'shadow' in object) {
      const shadow = (object as THREE.DirectionalLight | THREE.SpotLight).shadow;
      shadow.map?.dispose();
    }
  });

  root.removeFromParent();
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}

function disposeSelectionBox(runtime: SceneRuntime) {
  if (!runtime.selectionBox) return;
  disposeObject3D(runtime.selectionBox);
  runtime.selectionBox = null;
}

function buildRoom(room: RoomConfig): RoomBuild {
  const group = new THREE.Group();
  const floorTexture = makeWoodTexture(room.floorColor);
  const rugTexture = makeRugTexture();
  const windowTexture = makeWindowTexture();
  const floorMaterial = new THREE.MeshPhysicalMaterial({ map: floorTexture, roughness: 0.66, metalness: 0.02, clearcoat: 0.28, clearcoatRoughness: 0.45 });
  const wallMaterial = standard(room.wallColor, 0.86);
  const accentMaterial = standard(room.accentColor, 0.82);
  const trimMaterial = physical('#e6e5de', 0.72, 0.01, 0.18);
  const darkTrim = physical('#1b2422', 0.48, 0.26, 0.3);

  const stage = addRounded(group, [room.width + 0.65, 0.24, room.depth + 0.65], physical('#111d1b', 0.48, 0.25, 0.35), [0, -0.23, 0], 0.12);
  stage.receiveShadow = true;
  const floor = addRounded(group, [room.width, 0.12, room.depth], floorMaterial, [0, -0.07, 0], 0.04);
  floor.receiveShadow = true;

  const windowWidth = Math.min(2.3, room.width * 0.39);
  const windowHeight = Math.min(1.58, room.height * 0.56);
  const windowCenterX = room.width * 0.18;
  const windowCenterY = room.height * 0.61;
  const sillY = windowCenterY - windowHeight / 2;
  const backZ = -room.depth / 2;
  const wallThickness = 0.14;

  const leftWidth = windowCenterX - windowWidth / 2 + room.width / 2;
  const rightWidth = room.width - leftWidth - windowWidth;
  addMesh(group, new THREE.BoxGeometry(leftWidth, room.height, wallThickness), accentMaterial, [-room.width / 2 + leftWidth / 2, room.height / 2, backZ]);
  addMesh(group, new THREE.BoxGeometry(rightWidth, room.height, wallThickness), accentMaterial, [windowCenterX + windowWidth / 2 + rightWidth / 2, room.height / 2, backZ]);
  addMesh(group, new THREE.BoxGeometry(windowWidth, sillY, wallThickness), accentMaterial, [windowCenterX, sillY / 2, backZ]);
  addMesh(group, new THREE.BoxGeometry(windowWidth, room.height - (windowCenterY + windowHeight / 2), wallThickness), accentMaterial, [windowCenterX, windowCenterY + windowHeight / 2 + (room.height - (windowCenterY + windowHeight / 2)) / 2, backZ]);

  const leftWall = addMesh(group, new THREE.BoxGeometry(wallThickness, room.height, room.depth), wallMaterial, [-room.width / 2, room.height / 2, 0]);
  const rightWall = addMesh(group, new THREE.BoxGeometry(wallThickness, room.height, room.depth), wallMaterial, [room.width / 2, room.height / 2, 0]);
  leftWall.receiveShadow = true;
  rightWall.receiveShadow = true;

  addRounded(group, [room.width, 0.095, 0.09], trimMaterial, [0, 0.07, backZ + 0.11], 0.02);
  addRounded(group, [0.09, 0.095, room.depth], trimMaterial, [-room.width / 2 + 0.11, 0.07, 0], 0.02);
  addRounded(group, [0.09, 0.095, room.depth], trimMaterial, [room.width / 2 - 0.11, 0.07, 0], 0.02);
  const slatStart = -room.width / 2 + 0.36;
  for (let index = 0; index < 8; index += 1) addRounded(group, [0.055, room.height * 0.68, 0.045], darkTrim, [slatStart + index * 0.12, room.height * 0.47, backZ + 0.095], 0.012);
  addMesh(group, new THREE.TorusGeometry(0.52, 0.025, 10, 64), new THREE.MeshStandardMaterial({ color: '#d4c19c', emissive: '#ffe0a2', emissiveIntensity: 1.15, roughness: 0.35, metalness: 0.55 }), [0.2, room.height - 0.08, 0.05], [Math.PI / 2, 0, 0]);

  const outside = addMesh(group, new THREE.PlaneGeometry(windowWidth * 1.18, windowHeight * 1.15), new THREE.MeshBasicMaterial({ map: windowTexture, toneMapped: false }), [windowCenterX, windowCenterY, backZ - 0.13]);
  outside.receiveShadow = false;
  const glass = addMesh(group, new THREE.PlaneGeometry(windowWidth, windowHeight), new THREE.MeshPhysicalMaterial({ color: '#a9dce3', transmission: 0.42, transparent: true, opacity: 0.5, roughness: 0.08, metalness: 0.04, thickness: 0.08 }), [windowCenterX, windowCenterY, backZ + 0.075]);
  glass.receiveShadow = false;
  const frameDepth = 0.08;
  [[windowWidth + 0.16, 0.07, 0, windowHeight / 2 + 0.055], [windowWidth + 0.16, 0.07, 0, -windowHeight / 2 - 0.055], [0.07, windowHeight + 0.16, -windowWidth / 2 - 0.055, 0], [0.07, windowHeight + 0.16, windowWidth / 2 + 0.055, 0], [0.055, windowHeight, 0, 0]].forEach(([width, height, x, y]) => addRounded(group, [width, height, frameDepth], trimMaterial, [windowCenterX + x, windowCenterY + y, backZ + 0.11], 0.015));
  addRounded(group, [windowWidth + 0.3, 0.1, 0.28], trimMaterial, [windowCenterX, sillY - 0.03, backZ + 0.2], 0.025);

  const curtainMaterial = new THREE.MeshPhysicalMaterial({ color: '#d7ddd6', roughness: 0.9, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const curtainLeft = addMesh(group, new THREE.PlaneGeometry(0.55, windowHeight + 0.5, 8, 16), curtainMaterial, [windowCenterX - windowWidth / 2 - 0.3, windowCenterY, backZ + 0.17]);
  const curtainRight = addMesh(group, new THREE.PlaneGeometry(0.55, windowHeight + 0.5, 8, 16), curtainMaterial, [windowCenterX + windowWidth / 2 + 0.3, windowCenterY, backZ + 0.17]);
  [curtainLeft, curtainRight].forEach((curtain, side) => {
    const positions = curtain.geometry.attributes.position as THREE.BufferAttribute;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      positions.setZ(index, Math.sin((x + side) * 18) * 0.035);
    }
    positions.needsUpdate = true;
  });

  const rug = addMesh(group, new THREE.PlaneGeometry(Math.min(3.4, room.width * 0.63), Math.min(2.45, room.depth * 0.56)), new THREE.MeshStandardMaterial({ map: rugTexture, roughness: 1 }), [0, 0.012, 0.18], [-Math.PI / 2, 0, 0]);
  rug.receiveShadow = true;

  const grid = new THREE.GridHelper(Math.max(room.width, room.depth) * 2.8, 34, 0x64ffd0, 0x27443d);
  grid.position.y = -0.012;
  const gridMaterial = grid.material as THREE.Material;
  gridMaterial.transparent = true;
  gridMaterial.opacity = 0.07;
  group.add(grid);

  group.add(new THREE.HemisphereLight(0xd9fff3, 0x101615, 2.25));
  const sun = new THREE.DirectionalLight(0xfff5df, 4.4);
  sun.position.set(-4.5, 8.5, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 35;
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  group.add(sun);
  const moodLight = new THREE.PointLight(room.accentColor, 7.5, 12, 2);
  moodLight.position.set(-room.width * 0.34, 2.25, room.depth * 0.25);
  group.add(moodLight);
  const windowLight = new THREE.SpotLight(0xc8f4ff, 26, 12, Math.PI / 4.4, 0.65, 1.6);
  windowLight.position.set(windowCenterX, windowCenterY + 0.4, backZ + 0.35);
  windowLight.target.position.set(-0.25, 0, 1.5);
  windowLight.castShadow = true;
  group.add(windowLight, windowLight.target);
  const warmFill = new THREE.PointLight(0xffd49b, 5.8, 9, 2);
  warmFill.position.set(room.width * 0.35, 1.8, room.depth * 0.28);
  group.add(warmFill);

  return { group, grid, textures: [floorTexture, rugTexture, windowTexture] };
}

function syncFurniture(runtime: SceneRuntime, items: FurnitureItem[]) {
  const nextIds = new Set(items.map((item) => item.id));

  runtime.itemGroups.forEach((group, id) => {
    if (nextIds.has(id)) return;
    if (runtime.transform.object === group) runtime.transform.detach();
    disposeObject3D(group);
    runtime.itemGroups.delete(id);
    runtime.itemSignatures.delete(id);
  });

  items.forEach((item) => {
    const signature = `${item.kind}:${item.color}`;
    let group = runtime.itemGroups.get(item.id);

    if (!group || runtime.itemSignatures.get(item.id) !== signature) {
      if (group) {
        if (runtime.transform.object === group) runtime.transform.detach();
        disposeObject3D(group);
      }
      group = furnitureGroup(item);
      runtime.itemsRoot.add(group);
      runtime.itemGroups.set(item.id, group);
      runtime.itemSignatures.set(item.id, signature);
    }

    group.position.set(item.x, 0, item.z);
    group.rotation.y = item.rotation;
    group.scale.setScalar(item.scale);
  });
}

function applyCameraView(runtime: SceneRuntime, cameraView: CameraView, room: RoomConfig) {
  const { camera, controls, grid } = runtime;
  const span = Math.max(room.width, room.depth);
  controls.enableRotate = true;
  controls.minDistance = 2;
  controls.maxDistance = 24;
  controls.maxPolarAngle = Math.PI * 0.495;

  if (cameraView === 'top') {
    camera.position.set(0, Math.max(10, span * 1.75), 0.01);
    controls.target.set(0, 0, 0);
    controls.enableRotate = false;
  } else if (cameraView === 'walkthrough') {
    camera.position.set(0, 1.62, room.depth * 0.34);
    controls.target.set(0, 1.35, -room.depth * 0.44);
    controls.minDistance = 0.3;
    controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI * 0.72;
  } else {
    camera.position.set(span * 0.94, Math.max(4.25, room.height * 1.78), span * 1.08);
    controls.target.set(0, room.height * 0.42, 0);
  }

  if (grid) (grid.material as THREE.Material).opacity = cameraView === 'top' ? 0.17 : 0.07;
  controls.update();
}

function renderRuntime(runtime: SceneRuntime) {
  runtime.controls.update();
  runtime.selectionBox?.update();
  runtime.renderer.render(runtime.scene, runtime.camera);
}

function downloadSnapshot(runtime: SceneRuntime, projectName: string) {
  const { renderer, scene, camera } = runtime;
  const width = Math.max(1, renderer.domElement.width);
  const height = Math.max(1, renderer.domElement.height);
  const renderTarget = new THREE.WebGLRenderTarget(width, height, { depthBuffer: true, stencilBuffer: false });
  renderTarget.texture.colorSpace = THREE.SRGBColorSpace;
  const previousTarget = renderer.getRenderTarget();

  try {
    renderRuntime(runtime);
    renderer.setRenderTarget(renderTarget);
    renderer.render(scene, camera);
    const pixels = new Uint8Array(width * height * 4);
    renderer.readRenderTargetPixels(renderTarget, 0, 0, width, height, pixels);
    renderer.setRenderTarget(previousTarget);
    renderer.render(scene, camera);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;
    const imageData = context.createImageData(width, height);
    const rowLength = width * 4;
    for (let y = 0; y < height; y += 1) {
      const sourceStart = (height - y - 1) * rowLength;
      imageData.data.set(pixels.subarray(sourceStart, sourceStart + rowLength), y * rowLength);
    }
    context.putImageData(imageData, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const anchor = document.createElement('a');
      const url = URL.createObjectURL(blob);
      anchor.href = url;
      anchor.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-concept.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    }, 'image/png');
  } finally {
    renderer.setRenderTarget(previousTarget);
    renderTarget.dispose();
  }
}

export function StudioScene({ project, selectedId, transformMode, cameraView, snapshotToken, onSelect, onChangeItem }: StudioSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<SceneRuntime | null>(null);
  const projectRef = useRef(project);
  const selectedIdRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);
  const onChangeItemRef = useRef(onChangeItem);

  projectRef.current = project;
  selectedIdRef.current = selectedId;
  onSelectRef.current = onSelect;
  onChangeItemRef.current = onChangeItem;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b1212');
    scene.fog = new THREE.FogExp2('#0b1212', 0.018);

    const camera = new THREE.PerspectiveCamera(43, 1, 0.05, 120);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const environment = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environmentTarget = pmrem.fromScene(environment, 0.035);
    scene.environment = environmentTarget.texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.495;

    const itemsRoot = new THREE.Group();
    scene.add(itemsRoot);

    const transform = new TransformControls(camera, renderer.domElement);
    transform.setSpace('local');
    transform.setSize(0.72);
    scene.add(transform.getHelper());

    const runtime: SceneRuntime = {
      scene,
      camera,
      renderer,
      controls,
      transform,
      itemsRoot,
      itemGroups: new Map(),
      itemSignatures: new Map(),
      roomGroup: null,
      roomTextures: [],
      grid: null,
      selectionBox: null
    };
    runtimeRef.current = runtime;

    const onTransformMouseUp = () => {
      const currentSelectedId = selectedIdRef.current;
      if (!currentSelectedId) return;
      const selectedItem = projectRef.current.items.find((item) => item.id === currentSelectedId);
      const selectedGroup = runtime.itemGroups.get(currentSelectedId);
      if (!selectedItem || !selectedGroup) return;
      const room = projectRef.current.room;
      const [width, depth] = furnitureFootprints[selectedItem.kind];
      const marginX = width * selectedGroup.scale.x * 0.35;
      const marginZ = depth * selectedGroup.scale.z * 0.35;
      onChangeItemRef.current({
        ...selectedItem,
        x: Math.max(-room.width / 2 + marginX, Math.min(room.width / 2 - marginX, selectedGroup.position.x)),
        z: Math.max(-room.depth / 2 + marginZ, Math.min(room.depth / 2 - marginZ, selectedGroup.position.z)),
        rotation: selectedGroup.rotation.y,
        scale: Math.max(0.5, Math.min(1.8, selectedGroup.scale.x))
      });
    };
    const onDragging = (event: { value: unknown }) => { controls.enabled = !event.value; };
    const onObjectChange = () => runtime.selectionBox?.update();
    transform.addEventListener('mouseUp', onTransformMouseUp);
    transform.addEventListener('dragging-changed', onDragging as never);
    transform.addEventListener('objectChange', onObjectChange);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (event: PointerEvent) => {
      if ((transform as unknown as { dragging?: boolean }).dragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(Array.from(runtime.itemGroups.values()), true);
      const hitId = hits.map((hit) => hit.object.userData.itemId as string | undefined).find(Boolean);
      onSelectRef.current(hitId ?? null);
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderRuntime(runtime);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const stopAnimation = createVisibilityRafLoop(host, () => renderRuntime(runtime));

    return () => {
      stopAnimation();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      transform.removeEventListener('mouseUp', onTransformMouseUp);
      transform.removeEventListener('dragging-changed', onDragging as never);
      transform.removeEventListener('objectChange', onObjectChange);
      transform.detach();
      transform.dispose();
      controls.dispose();
      disposeSelectionBox(runtime);
      if (runtime.roomGroup) disposeObject3D(runtime.roomGroup);
      runtime.roomTextures.forEach((texture) => texture.dispose());
      runtime.itemGroups.forEach((group) => disposeObject3D(group));
      runtime.itemGroups.clear();
      environmentTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      runtimeRef.current = null;
    };
  }, []);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    if (runtime.roomGroup) disposeObject3D(runtime.roomGroup);
    runtime.roomTextures.forEach((texture) => texture.dispose());
    const roomBuild = buildRoom(project.room);
    runtime.roomGroup = roomBuild.group;
    runtime.roomTextures = roomBuild.textures;
    runtime.grid = roomBuild.grid;
    runtime.scene.add(roomBuild.group);
    applyCameraView(runtime, cameraView, project.room);
    renderRuntime(runtime);
  }, [project.room]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    syncFurniture(runtime, project.items);
    renderRuntime(runtime);
  }, [project.items]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.transform.setMode(transformMode);
    renderRuntime(runtime);
  }, [transformMode]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    applyCameraView(runtime, cameraView, project.room);
    renderRuntime(runtime);
  }, [cameraView, project.room]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.transform.detach();
    disposeSelectionBox(runtime);
    const selectedGroup = selectedId ? runtime.itemGroups.get(selectedId) : undefined;
    if (selectedGroup) {
      runtime.transform.attach(selectedGroup);
      runtime.selectionBox = new THREE.BoxHelper(selectedGroup, new THREE.Color('#6effcf'));
      runtime.scene.add(runtime.selectionBox);
    }
    renderRuntime(runtime);
  }, [project.items, selectedId]);

  useEffect(() => {
    if (snapshotToken <= 0) return;
    const runtime = runtimeRef.current;
    if (!runtime) return;
    downloadSnapshot(runtime, projectRef.current.name);
  }, [snapshotToken]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
