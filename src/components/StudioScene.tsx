import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import type { CameraView, FurnitureItem, FurnitureKind, StudioProject, TransformMode } from '../types';

interface StudioSceneProps {
  project: StudioProject;
  selectedId: string | null;
  transformMode: TransformMode;
  cameraView: CameraView;
  snapshotToken: number;
  onSelect: (id: string | null) => void;
  onChangeItem: (item: FurnitureItem) => void;
}

export const furnitureFootprints: Record<FurnitureKind, [number, number, number]> = {
  sofa: [2.2, 0.88, 0.82],
  chair: [0.78, 0.78, 0.92],
  table: [1.18, 0.76, 0.46],
  bed: [2.05, 1.65, 0.58],
  cabinet: [1.45, 0.48, 1.85],
  plant: [0.72, 0.72, 1.45],
  lamp: [0.65, 0.65, 1.75]
};

function material(color: string, roughness = 0.65, metalness = 0.02) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness, metalness });
}

function addMesh(group: THREE.Group, geometry: THREE.BufferGeometry, mat: THREE.Material, position: [number, number, number], rotation?: [number, number, number]) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function furnitureGroup(item: FurnitureItem) {
  const group = new THREE.Group();
  group.name = item.name;
  group.userData.itemId = item.id;
  const [w, d, h] = furnitureFootprints[item.kind];
  const main = material(item.color);
  const dark = material('#1e2927', 0.5, 0.15);
  const light = material('#e9e3d7', 0.8);

  switch (item.kind) {
    case 'sofa': {
      addMesh(group, new THREE.BoxGeometry(w, h * 0.38, d), main, [0, h * 0.25, 0]);
      addMesh(group, new THREE.BoxGeometry(w, h * 0.7, d * 0.18), main, [0, h * 0.67, -d * 0.4]);
      addMesh(group, new THREE.BoxGeometry(d * 0.18, h * 0.55, d), main, [-w * 0.46, h * 0.48, 0]);
      addMesh(group, new THREE.BoxGeometry(d * 0.18, h * 0.55, d), main, [w * 0.46, h * 0.48, 0]);
      [-0.53, 0, 0.53].forEach((x) => addMesh(group, new THREE.BoxGeometry(w / 3.35, h * 0.14, d * 0.72), light, [x * w / 1.6, h * 0.48, d * 0.03]));
      break;
    }
    case 'chair': {
      addMesh(group, new THREE.BoxGeometry(w * 0.88, h * 0.13, d * 0.88), main, [0, h * 0.48, 0]);
      addMesh(group, new THREE.BoxGeometry(w * 0.88, h * 0.62, d * 0.16), main, [0, h * 0.69, -d * 0.36], [-0.12, 0, 0]);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => addMesh(group, new THREE.CylinderGeometry(0.025, 0.035, h * 0.48, 10), dark, [x * w * 0.34, h * 0.24, z * d * 0.34]));
      break;
    }
    case 'table': {
      addMesh(group, new THREE.CylinderGeometry(w * 0.46, w * 0.46, h * 0.12, 48), main, [0, h * 0.88, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.08, 0.18, h * 0.82, 24), dark, [0, h * 0.42, 0]);
      break;
    }
    case 'bed': {
      addMesh(group, new THREE.BoxGeometry(w, h * 0.3, d), dark, [0, h * 0.18, 0]);
      addMesh(group, new THREE.BoxGeometry(w * 0.94, h * 0.28, d * 0.93), main, [0, h * 0.42, 0]);
      addMesh(group, new THREE.BoxGeometry(w, h * 1.2, d * 0.12), main, [0, h * 0.62, -d * 0.46]);
      [-0.5, 0.5].forEach((x) => addMesh(group, new THREE.BoxGeometry(w * 0.38, h * 0.16, d * 0.27), light, [x * w * 0.42, h * 0.64, -d * 0.26]));
      break;
    }
    case 'cabinet': {
      addMesh(group, new THREE.BoxGeometry(w, h, d), main, [0, h * 0.5, 0]);
      addMesh(group, new THREE.BoxGeometry(0.015, h * 0.94, d * 1.02), dark, [0, h * 0.5, d * 0.015]);
      [-0.16, 0.16].forEach((x) => addMesh(group, new THREE.SphereGeometry(0.035, 12, 12), light, [x, h * 0.52, d * 0.52]));
      break;
    }
    case 'plant': {
      addMesh(group, new THREE.CylinderGeometry(w * 0.24, w * 0.3, h * 0.32, 24), material('#80634e', 0.85), [0, h * 0.16, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.025, 0.04, h * 0.72, 12), material('#41694d'), [0, h * 0.62, 0]);
      for (let i = 0; i < 7; i += 1) {
        const angle = (i / 7) * Math.PI * 2;
        const leaf = addMesh(group, new THREE.SphereGeometry(w * 0.24, 16, 12), material(item.color, 0.78), [Math.cos(angle) * w * 0.22, h * (0.68 + (i % 3) * 0.09), Math.sin(angle) * d * 0.22]);
        leaf.scale.set(1.1, 0.42, 0.64);
        leaf.rotation.y = angle;
      }
      break;
    }
    case 'lamp': {
      addMesh(group, new THREE.CylinderGeometry(w * 0.27, w * 0.31, h * 0.06, 32), dark, [0, h * 0.03, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, h * 0.72, 12), dark, [0, h * 0.39, 0]);
      addMesh(group, new THREE.TorusGeometry(w * 0.28, 0.035, 10, 40, Math.PI), dark, [w * 0.25, h * 0.82, 0], [0, 0, Math.PI / 2]);
      const shade = addMesh(group, new THREE.ConeGeometry(w * 0.25, h * 0.22, 32, 1, true), material(item.color, 0.45, 0.08), [w * 0.5, h * 0.95, 0], [0, 0, Math.PI]);
      shade.material.side = THREE.DoubleSide;
      const bulb = addMesh(group, new THREE.SphereGeometry(0.07, 18, 18), new THREE.MeshStandardMaterial({ color: 0xfff4c8, emissive: 0xffd878, emissiveIntensity: 2.5 }), [w * 0.5, h * 0.86, 0]);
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
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d')!;
  context.fillStyle = color;
  context.fillRect(0, 0, 256, 256);
  context.globalAlpha = 0.13;
  for (let y = 0; y < 256; y += 32) {
    context.fillStyle = y % 64 === 0 ? '#ffffff' : '#000000';
    context.fillRect(0, y, 256, 2);
    for (let x = 0; x < 256; x += 96) context.fillRect(x + ((y / 32) % 2) * 40, y, 1, 32);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function StudioScene({ project, selectedId, transformMode, cameraView, snapshotToken, onSelect, onChangeItem }: StudioSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b1313');
    scene.fog = new THREE.FogExp2('#0b1313', 0.025);

    const camera = new THREE.PerspectiveCamera(44, 1, 0.05, 120);
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.495;

    const room = project.room;
    const floorTexture = makeWoodTexture(room.floorColor);
    const floorMaterial = new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.78, metalness: 0.02 });
    const wallMaterial = material(room.wallColor, 0.83);
    const accentMaterial = material(room.accentColor, 0.82);
    const trimMaterial = material('#d7d8d0', 0.7);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(room.width, 0.12, room.depth), floorMaterial);
    floor.position.y = -0.07;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(room.width, room.height, 0.13), accentMaterial);
    backWall.position.set(0, room.height / 2, -room.depth / 2);
    backWall.receiveShadow = true;
    scene.add(backWall);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.13, room.height, room.depth), wallMaterial);
    leftWall.position.set(-room.width / 2, room.height / 2, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.13, room.height, room.depth), wallMaterial);
    rightWall.position.set(room.width / 2, room.height / 2, 0);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    const windowWidth = Math.min(2.2, room.width * 0.38);
    const windowHeight = Math.min(1.55, room.height * 0.55);
    const windowPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(windowWidth, windowHeight),
      new THREE.MeshPhysicalMaterial({ color: '#7db1bd', emissive: '#214b58', emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.78 })
    );
    windowPanel.position.set(room.width * 0.17, room.height * 0.58, -room.depth / 2 + 0.071);
    scene.add(windowPanel);
    const frameDepth = 0.06;
    [[windowWidth + 0.16, 0.065, 0, windowHeight / 2 + 0.05], [windowWidth + 0.16, 0.065, 0, -windowHeight / 2 - 0.05], [0.065, windowHeight + 0.16, -windowWidth / 2 - 0.05, 0], [0.065, windowHeight + 0.16, windowWidth / 2 + 0.05, 0]].forEach(([w, h, x, y]) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, frameDepth), trimMaterial);
      frame.position.set(room.width * 0.17 + x, room.height * 0.58 + y, -room.depth / 2 + 0.1);
      scene.add(frame);
    });

    const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(3.2, room.width * 0.62), Math.min(2.4, room.depth * 0.55)), material('#9e8b76', 1));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.005, 0.15);
    rug.receiveShadow = true;
    scene.add(rug);

    const itemGroups = new Map<string, THREE.Group>();
    project.items.forEach((item) => {
      const group = furnitureGroup(item);
      scene.add(group);
      itemGroups.set(item.id, group);
    });

    const grid = new THREE.GridHelper(Math.max(room.width, room.depth) * 2.7, 30, 0x64ffd0, 0x27443d);
    grid.position.y = -0.005;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.12;
    scene.add(grid);

    scene.add(new THREE.HemisphereLight(0xc8fff0, 0x151b1a, 2.65));
    const sun = new THREE.DirectionalLight(0xffffff, 4.2);
    sun.position.set(-4, 8, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 30;
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    scene.add(sun);
    const moodLight = new THREE.PointLight(room.accentColor, 10, 12, 2);
    moodLight.position.set(room.width * 0.35, 2.1, room.depth * 0.28);
    scene.add(moodLight);
    const windowLight = new THREE.PointLight(0xb7eaff, 8, 10, 2);
    windowLight.position.set(room.width * 0.17, room.height * 0.58, -room.depth / 2 + 0.45);
    scene.add(windowLight);

    const transform = new TransformControls(camera, renderer.domElement);
    transform.setMode(transformMode);
    transform.setSpace('local');
    transform.setSize(0.72);
    scene.add(transform.getHelper());
    const selectedGroup = selectedId ? itemGroups.get(selectedId) : undefined;
    if (selectedGroup) transform.attach(selectedGroup);

    const selectionBox = selectedGroup ? new THREE.BoxHelper(selectedGroup, new THREE.Color('#6effcf')) : null;
    if (selectionBox) scene.add(selectionBox);

    const selectedItem = selectedId ? project.items.find((entry) => entry.id === selectedId) : undefined;
    const onTransformMouseUp = () => {
      if (!selectedItem || !selectedGroup) return;
      const [width, depth] = furnitureFootprints[selectedItem.kind];
      const marginX = width * selectedGroup.scale.x * 0.35;
      const marginZ = depth * selectedGroup.scale.z * 0.35;
      onChangeItem({
        ...selectedItem,
        x: Math.max(-room.width / 2 + marginX, Math.min(room.width / 2 - marginX, selectedGroup.position.x)),
        z: Math.max(-room.depth / 2 + marginZ, Math.min(room.depth / 2 - marginZ, selectedGroup.position.z)),
        rotation: selectedGroup.rotation.y,
        scale: Math.max(0.5, Math.min(1.8, selectedGroup.scale.x))
      });
    };
    const onDragging = (event: { value: unknown }) => { controls.enabled = !event.value; };
    transform.addEventListener('mouseUp', onTransformMouseUp);
    transform.addEventListener('dragging-changed', onDragging as never);
    transform.addEventListener('objectChange', () => selectionBox?.update());

    const span = Math.max(room.width, room.depth);
    if (cameraView === 'top') {
      camera.position.set(0, Math.max(10, span * 1.75), 0.01);
      controls.target.set(0, 0, 0);
      controls.enableRotate = false;
    } else if (cameraView === 'walkthrough') {
      camera.position.set(0, 1.62, room.depth * 0.34);
      controls.target.set(0, 1.4, -room.depth * 0.45);
      controls.minDistance = 0.3;
      controls.maxDistance = 6;
      controls.maxPolarAngle = Math.PI * 0.72;
    } else {
      camera.position.set(span * 0.92, Math.max(4.1, room.height * 1.75), span * 1.05);
      controls.target.set(0, room.height * 0.42, 0);
    }
    controls.update();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (event: PointerEvent) => {
      if ((transform as unknown as { dragging?: boolean }).dragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(Array.from(itemGroups.values()), true);
      const hitId = hits.map((hit) => hit.object.userData.itemId as string | undefined).find(Boolean);
      onSelect(hitId ?? null);
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    if (snapshotToken > 0) {
      requestAnimationFrame(() => {
        renderer.render(scene, camera);
        renderer.domElement.toBlob((blob) => {
          if (!blob) return;
          const anchor = document.createElement('a');
          anchor.href = URL.createObjectURL(blob);
          anchor.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-concept.png`;
          anchor.click();
          URL.revokeObjectURL(anchor.href);
        }, 'image/png');
      });
    }

    let frame = 0;
    const animate = () => {
      controls.update();
      selectionBox?.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      transform.removeEventListener('mouseUp', onTransformMouseUp);
      transform.removeEventListener('dragging-changed', onDragging as never);
      transform.detach();
      transform.dispose();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((entry) => entry.dispose());
          else object.material.dispose();
        }
      });
      floorTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [cameraView, onChangeItem, onSelect, project, selectedId, snapshotToken, transformMode]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
