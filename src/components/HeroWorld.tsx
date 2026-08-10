import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createVisibilityRafLoop } from '../utils/visibilityRafLoop';

function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0]
) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position);
  object.rotation.set(...rotation);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function roundedBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  radius = 0.06,
  rotation: [number, number, number] = [0, 0, 0]
) {
  return addMesh(parent, new RoundedBoxGeometry(...size, 5, radius), material, position, rotation);
}

function makeMaterial(color: number | string, roughness = 0.7, metalness = 0.03) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addSofa(parent: THREE.Object3D, x: number, z: number, rotation: number, color: number) {
  const group = new THREE.Group();
  const fabric = new THREE.MeshPhysicalMaterial({ color, roughness: 0.78, metalness: 0, sheen: 0.48, sheenColor: new THREE.Color(0xffffff) });
  const cushion = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).offsetHSL(0, -0.03, 0.08), roughness: 0.9 });
  const leg = makeMaterial(0x15201e, 0.5, 0.35);
  roundedBox(group, [2.45, 0.42, 0.92], [0, 0.36, 0], fabric, 0.14);
  roundedBox(group, [2.45, 0.68, 0.18], [0, 0.78, -0.36], fabric, 0.08, [-0.12, 0, 0]);
  roundedBox(group, [0.2, 0.59, 0.92], [-1.09, 0.53, 0], fabric, 0.08);
  roundedBox(group, [0.2, 0.59, 0.92], [1.09, 0.53, 0], fabric, 0.08);
  [-0.72, 0, 0.72].forEach((px) => roundedBox(group, [0.68, 0.14, 0.67], [px, 0.61, 0.03], cushion, 0.07));
  [-0.9, 0.9].forEach((px) => {
    roundedBox(group, [0.1, 0.18, 0.1], [px, 0.09, -0.3], leg, 0.025);
    roundedBox(group, [0.1, 0.18, 0.1], [px, 0.09, 0.3], leg, 0.025);
  });
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  parent.add(group);
  return group;
}

function addBed(parent: THREE.Object3D, x: number, z: number, rotation: number) {
  const group = new THREE.Group();
  const frame = makeMaterial(0x342d3e, 0.62, 0.08);
  const duvet = new THREE.MeshPhysicalMaterial({ color: 0x8f80df, roughness: 0.82, sheen: 0.6, sheenColor: new THREE.Color(0xc9c2ff) });
  const linen = makeMaterial(0xe8e3dc, 0.9);
  roundedBox(group, [2.25, 0.28, 1.72], [0, 0.2, 0], frame, 0.08);
  roundedBox(group, [2.12, 0.3, 1.58], [0, 0.42, 0.02], duvet, 0.1);
  roundedBox(group, [2.25, 0.92, 0.16], [0, 0.56, -0.78], frame, 0.08);
  [-0.48, 0.48].forEach((px) => roundedBox(group, [0.72, 0.16, 0.42], [px, 0.67, -0.48], linen, 0.08));
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  parent.add(group);
}

function addDining(parent: THREE.Object3D, x: number, z: number) {
  const wood = makeMaterial(0xb77a52, 0.62);
  const dark = makeMaterial(0x17211f, 0.48, 0.25);
  const table = new THREE.Group();
  roundedBox(table, [1.85, 0.12, 0.9], [0, 0.75, 0], wood, 0.08);
  [-0.68, 0.68].forEach((px) => [-0.29, 0.29].forEach((pz) => roundedBox(table, [0.08, 0.72, 0.08], [px, 0.36, pz], dark, 0.02)));
  table.position.set(x, 0, z);
  parent.add(table);
  [[-1.1, 0], [1.1, 0], [0, -0.85], [0, 0.85]].forEach(([cx, cz], index) => {
    const chair = new THREE.Group();
    roundedBox(chair, [0.55, 0.1, 0.55], [0, 0.48, 0], makeMaterial(index % 2 ? 0x446a5d : 0x6b5a87, 0.8), 0.06);
    roundedBox(chair, [0.55, 0.58, 0.1], [0, 0.7, -0.22], makeMaterial(index % 2 ? 0x446a5d : 0x6b5a87, 0.8), 0.05, [-0.08, 0, 0]);
    [-0.2, 0.2].forEach((px) => [-0.2, 0.2].forEach((pz) => roundedBox(chair, [0.04, 0.47, 0.04], [px, 0.235, pz], dark, 0.01)));
    chair.position.set(x + cx, 0, z + cz);
    chair.rotation.y = index === 0 ? Math.PI / 2 : index === 1 ? -Math.PI / 2 : index === 2 ? 0 : Math.PI;
    parent.add(chair);
  });
}

function addPlant(parent: THREE.Object3D, x: number, z: number, scale = 1) {
  const group = new THREE.Group();
  const pot = new THREE.MeshPhysicalMaterial({ color: 0x9a674a, roughness: 0.6, clearcoat: 0.25 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x48a77d, roughness: 0.78, side: THREE.DoubleSide });
  addMesh(group, new THREE.CylinderGeometry(0.3, 0.25, 0.48, 28), pot, [0, 0.24, 0]);
  for (let index = 0; index < 11; index += 1) {
    const angle = index / 11 * Math.PI * 2;
    const leaf = addMesh(group, new THREE.SphereGeometry(0.25, 16, 10), leafMaterial, [Math.cos(angle) * 0.23, 0.7 + (index % 3) * 0.18, Math.sin(angle) * 0.23]);
    leaf.scale.set(0.45, 1.5, 0.32);
    leaf.rotation.z = Math.cos(angle) * 0.55;
    leaf.rotation.x = Math.sin(angle) * 0.3;
  }
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  parent.add(group);
}

function addKitchen(parent: THREE.Object3D, x: number, z: number) {
  const cabinet = makeMaterial(0x26322f, 0.52, 0.13);
  const counter = new THREE.MeshPhysicalMaterial({ color: 0xd6d7cf, roughness: 0.28, metalness: 0.05, clearcoat: 0.6 });
  const mint = new THREE.MeshStandardMaterial({ color: 0x6be0be, emissive: 0x183a31, emissiveIntensity: 0.8, roughness: 0.45 });
  roundedBox(parent, [3.15, 0.82, 0.66], [x, 0.43, z], cabinet, 0.07);
  roundedBox(parent, [3.24, 0.09, 0.72], [x, 0.89, z], counter, 0.045);
  [-1.05, 0, 1.05].forEach((offset) => roundedBox(parent, [0.02, 0.66, 0.68], [x + offset, 0.45, z + 0.01], makeMaterial(0x0f1716, 0.6, 0.25), 0.006));
  roundedBox(parent, [0.75, 0.045, 0.48], [x + 0.55, 0.955, z], mint, 0.02);
  roundedBox(parent, [1.45, 0.76, 0.75], [x - 0.15, 0.44, z + 1.0], makeMaterial(0x394541, 0.55, 0.08), 0.08);
  roundedBox(parent, [1.54, 0.08, 0.83], [x - 0.15, 0.87, z + 1.0], counter, 0.04);
}

export function HeroWorld() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'hero-world-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06100f, 0.026);
    const environment = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(environment, 0.035).texture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(10.4, 8.6, 12.4);
    camera.lookAt(0.5, 0.8, 0.3);

    const world = new THREE.Group();
    world.rotation.set(-0.05, -0.43, 0);
    world.position.set(0.3, -0.2, 0.4);
    scene.add(world);

    const livingFloor = new THREE.MeshPhysicalMaterial({ color: 0x24483f, roughness: 0.44, metalness: 0.08, clearcoat: 0.55, clearcoatRoughness: 0.28 });
    const kitchenFloor = new THREE.MeshPhysicalMaterial({ color: 0x263047, roughness: 0.4, metalness: 0.1, clearcoat: 0.6 });
    const bedroomFloor = new THREE.MeshPhysicalMaterial({ color: 0x4d3c60, roughness: 0.48, metalness: 0.06, clearcoat: 0.45 });
    const corridorFloor = new THREE.MeshPhysicalMaterial({ color: 0x31423d, roughness: 0.5, metalness: 0.08, clearcoat: 0.4 });
    const wallWarm = new THREE.MeshStandardMaterial({ color: 0xcad9d3, roughness: 0.78 });
    const wallCool = new THREE.MeshStandardMaterial({ color: 0xaebfd0, roughness: 0.76 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x9ad7e7, transmission: 0.38, transparent: true, opacity: 0.6, roughness: 0.12, metalness: 0.02, thickness: 0.08 });
    const dark = makeMaterial(0x16201e, 0.52, 0.26);
    const trim = makeMaterial(0xe4e6df, 0.68);

    roundedBox(world, [7.1, 0.24, 5.15], [-1.05, -0.1, 0.75], livingFloor, 0.09);
    roundedBox(world, [4.15, 0.24, 3.75], [4.6, -0.1, -0.05], kitchenFloor, 0.09);
    roundedBox(world, [2.45, 0.24, 2.5], [2.25, -0.09, 3.0], corridorFloor, 0.08);
    roundedBox(world, [3.8, 0.24, 2.8], [-1.95, -0.09, -3.25], bedroomFloor, 0.08);

    const walls: Array<[[number, number, number], [number, number, number], THREE.Material]> = [
      [[7.1, 3.25, 0.12], [-1.05, 1.52, -1.82], wallWarm],
      [[0.12, 3.25, 5.15], [-4.54, 1.52, 0.75], wallWarm],
      [[3.05, 3.25, 0.12], [-3.08, 1.52, 3.27], wallWarm],
      [[1.75, 3.25, 0.12], [1.62, 1.52, 3.27], wallWarm],
      [[0.12, 3.25, 1.8], [2.5, 1.52, -0.92], wallWarm],
      [[0.12, 3.25, 1.42], [2.5, 1.52, 2.56], wallWarm],
      [[4.15, 3.25, 0.12], [4.6, 1.52, -1.87], wallCool],
      [[0.12, 3.25, 3.75], [6.62, 1.52, -0.05], wallCool],
      [[1.55, 3.25, 0.12], [5.84, 1.52, 1.78], wallCool],
      [[2.45, 3.25, 0.12], [2.25, 1.52, 4.2], wallWarm],
      [[0.12, 3.25, 2.5], [3.42, 1.52, 3.0], wallWarm],
      [[3.8, 3.25, 0.12], [-1.95, 1.52, -4.6], wallCool],
      [[0.12, 3.25, 2.8], [-3.79, 1.52, -3.25], wallCool],
      [[1.42, 3.25, 0.12], [-3.08, 1.52, -1.88], wallCool],
      [[1.32, 3.25, 0.12], [-0.58, 1.52, -1.88], wallCool]
    ];
    walls.forEach(([size, position, material]) => roundedBox(world, size, position, material, 0.025));

    // Architectural trims make the model read as a finished interior instead of a translucent scan.
    const trimSegments: Array<[[number, number, number], [number, number, number]]> = [
      [[7.0, 0.08, 0.08], [-1.05, 0.1, -1.73]],
      [[0.08, 0.08, 5.0], [-4.45, 0.1, 0.75]],
      [[4.0, 0.08, 0.08], [4.6, 0.1, -1.78]],
      [[0.08, 0.08, 3.6], [6.53, 0.1, -0.05]],
      [[3.65, 0.08, 0.08], [-1.95, 0.1, -4.51]],
      [[0.08, 0.08, 2.65], [-3.7, 0.1, -3.25]]
    ];
    trimSegments.forEach(([size, position]) => roundedBox(world, size, position, trim, 0.015));

    // Windows and a luminous outside layer.
    roundedBox(world, [2.15, 1.45, 0.045], [-1.5, 1.93, -1.745], glass, 0.02);
    roundedBox(world, [2.35, 1.35, 0.045], [4.5, 1.86, -1.795], glass, 0.02);
    roundedBox(world, [1.75, 1.25, 0.045], [-1.9, 1.85, -4.525], glass, 0.02);
    [[-2.62, -1.73], [-0.38, -1.73], [3.28, -1.78], [5.72, -1.78], [-2.82, -4.51], [-0.98, -4.51]].forEach(([x, z]) => roundedBox(world, [0.06, 1.56, 0.07], [x, 1.93, z], trim, 0.015));

    addSofa(world, -1.6, 1.55, 0, 0x829f96);
    roundedBox(world, [1.55, 0.12, 0.9], [-1.25, 0.51, -0.05], makeMaterial(0xb6784e, 0.62), 0.08);
    [-0.55, 0.55].forEach((x) => [-0.28, 0.28].forEach((z) => roundedBox(world, [0.08, 0.46, 0.08], [-1.25 + x, 0.24, -0.05 + z], dark, 0.02)));
    roundedBox(world, [2.25, 0.72, 0.42], [1.15, 0.39, -1.22], dark, 0.07);
    roundedBox(world, [1.28, 0.64, 0.05], [1.15, 1.42, -1.73], new THREE.MeshStandardMaterial({ color: 0x0a1212, emissive: 0x16362f, emissiveIntensity: 0.55, roughness: 0.2 }), 0.02);
    addPlant(world, 1.65, 2.45, 1.0);

    addKitchen(world, 4.45, -1.35);
    addDining(world, 4.45, 0.45);
    addBed(world, -1.88, -3.32, 0);
    roundedBox(world, [1.45, 1.75, 0.48], [-3.0, 0.9, -4.1], makeMaterial(0x35413d, 0.62), 0.07);
    addPlant(world, 2.45, 3.2, 0.72);

    // A premium architectural pedestal and scan halo.
    const base = addMesh(world, new THREE.CylinderGeometry(7.0, 7.45, 0.48, 8), new THREE.MeshPhysicalMaterial({ color: 0x0a1513, roughness: 0.4, metalness: 0.42, clearcoat: 0.35 }), [0.55, -0.53, -0.2], [0, Math.PI / 8, 0]);
    base.receiveShadow = true;
    const halo = addMesh(world, new THREE.TorusGeometry(6.85, 0.025, 10, 160), new THREE.MeshBasicMaterial({ color: 0x6effcf, transparent: true, opacity: 0.28 }), [0.55, -0.3, -0.2], [-Math.PI / 2, 0, 0]);

    // Mode A route through the complete miniature house.
    const routePoints = [
      new THREE.Vector3(-2.7, 0.12, 2.15),
      new THREE.Vector3(-1.0, 0.12, 0.8),
      new THREE.Vector3(1.25, 0.12, 0.25),
      new THREE.Vector3(3.25, 0.12, 0.25),
      new THREE.Vector3(4.75, 0.12, 0.4),
      new THREE.Vector3(2.2, 0.12, 3.05),
      new THREE.Vector3(-0.6, 0.12, -2.4),
      new THREE.Vector3(-1.9, 0.12, -3.3)
    ];
    const routeCurve = new THREE.CatmullRomCurve3(routePoints);
    addMesh(world, new THREE.TubeGeometry(routeCurve, 120, 0.038, 10, false), new THREE.MeshBasicMaterial({ color: 0x5dffca, transparent: true, opacity: 0.92 }), [0, 0, 0]);
    const traveler = addMesh(world, new THREE.SphereGeometry(0.12, 24, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0, 0]);
    const travelerHalo = addMesh(world, new THREE.TorusGeometry(0.22, 0.03, 12, 48), new THREE.MeshBasicMaterial({ color: 0x6effcf, transparent: true, opacity: 0.75 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
    const scanRings: THREE.Mesh[] = [];
    routePoints.filter((_, index) => index % 2 === 0).forEach((point, index) => {
      const ring = addMesh(world, new THREE.RingGeometry(0.23, 0.29, 48), new THREE.MeshBasicMaterial({ color: index % 2 ? 0xa38cff : 0x6effcf, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), [point.x, 0.14, point.z], [-Math.PI / 2, 0, 0]);
      scanRings.push(ring);
    });

    // Mode B scan volume and edit gizmo around the bedroom.
    const scanVolume = roundedBox(world, [3.95, 3.35, 2.95], [-1.95, 1.55, -3.25], new THREE.MeshPhysicalMaterial({ color: 0x8a76ff, transparent: true, opacity: 0.07, roughness: 0.1, wireframe: false, side: THREE.DoubleSide }), 0.08);
    const scanEdges = new THREE.LineSegments(new THREE.EdgesGeometry(scanVolume.geometry), new THREE.LineBasicMaterial({ color: 0xa995ff, transparent: true, opacity: 0.52 }));
    scanEdges.position.copy(scanVolume.position);
    world.add(scanEdges);

    const axisOrigin = new THREE.Vector3(-0.45, 1.2, -2.15);
    const axes = [
      [0xff765f, new THREE.Vector3(1.15, 0, 0)],
      [0x6effcf, new THREE.Vector3(0, 1.15, 0)],
      [0x76a8ff, new THREE.Vector3(0, 0, 1.15)]
    ] as const;
    axes.forEach(([color, direction]) => {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([axisOrigin, axisOrigin.clone().add(direction)]), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }));
      world.add(line);
      const tip = addMesh(world, new THREE.ConeGeometry(0.08, 0.22, 14), new THREE.MeshBasicMaterial({ color }), [axisOrigin.x + direction.x, axisOrigin.y + direction.y, axisOrigin.z + direction.z]);
      if (direction.x) tip.rotation.z = -Math.PI / 2;
      if (direction.z) tip.rotation.x = Math.PI / 2;
    });

    const grid = new THREE.GridHelper(25, 25, 0x4affe1, 0x173a32);
    grid.position.y = -0.83;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.14;
    scene.add(grid);

    scene.add(new THREE.HemisphereLight(0xd7fff3, 0x07100f, 2.2));
    const key = new THREE.DirectionalLight(0xfff8e9, 5.4);
    key.position.set(-4, 12, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -12;
    scene.add(key);
    const mint = new THREE.PointLight(0x55ffc4, 20, 18, 2);
    mint.position.set(-4, 4.6, 5.5);
    scene.add(mint);
    const violet = new THREE.PointLight(0x7962ff, 22, 19, 2);
    violet.position.set(6.5, 4.5, -3.2);
    scene.add(violet);
    const warm = new THREE.PointLight(0xffb876, 12, 13, 2);
    warm.position.set(-2.2, 3.5, -5.5);
    scene.add(warm);

    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(220 * 3);
    for (let index = 0; index < particlePositions.length; index += 3) {
      particlePositions[index] = (Math.random() - 0.5) * 19;
      particlePositions[index + 1] = Math.random() * 8 - 1;
      particlePositions[index + 2] = (Math.random() - 0.5) * 17;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xa8ffe7, size: 0.026, transparent: true, opacity: 0.48 }));
    scene.add(particles);

    const pointer = new THREE.Vector2();
    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    host.addEventListener('pointermove', onPointerMove);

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

    const clock = new THREE.Clock();
    const stopAnimation = createVisibilityRafLoop(host, () => {
      const time = clock.getElapsedTime();
      world.rotation.y += (-0.43 + pointer.x * 0.085 + Math.sin(time * 0.18) * 0.025 - world.rotation.y) * 0.035;
      world.rotation.x += (-0.05 + pointer.y * 0.035 - world.rotation.x) * 0.035;
      world.position.y = -0.2 + Math.sin(time * 0.62) * 0.055;
      particles.rotation.y = time * 0.012;
      halo.rotation.z = time * 0.08;
      scanVolume.material.opacity = 0.055 + Math.sin(time * 1.4) * 0.018;
      scanEdges.material.opacity = 0.4 + Math.sin(time * 1.5) * 0.12;

      const routePosition = routeCurve.getPoint((time * 0.045) % 1);
      traveler.position.copy(routePosition);
      traveler.position.y = 0.26;
      travelerHalo.position.copy(routePosition);
      travelerHalo.position.y = 0.15;
      travelerHalo.scale.setScalar(1 + Math.sin(time * 4.4) * 0.22);
      scanRings.forEach((ring, index) => {
        const pulse = 1 + ((time * 0.45 + index * 0.21) % 1) * 1.25;
        ring.scale.setScalar(pulse);
        (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0.06, 0.58 - (pulse - 1) * 0.45);
      });

      renderer.render(scene, camera);
    });

    return () => {
      stopAnimation();
      observer.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className="hero-world" aria-label="Animated spatial property model representing the ProgressionAi project reality layer">
      {failed && (
        <div className="hero-world-fallback">
          <div className="hero-fallback-house"><span /><span /><span /><span /></div>
          <p>Project reality layer</p>
        </div>
      )}
    </div>
  );
}
