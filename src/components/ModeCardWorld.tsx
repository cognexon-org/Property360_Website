import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createVisibilityRafLoop } from '../utils/visibilityRafLoop';

interface ModeCardWorldProps {
  mode: 'tour' | 'design';
}

function mesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0]
) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(...position);
  item.rotation.set(...rotation);
  item.castShadow = true;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function mat(color: number | string, roughness = 0.65, metalness = 0.03) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function buildTourWorld(world: THREE.Group) {
  const floorA = new THREE.MeshPhysicalMaterial({ color: 0x173a31, roughness: 0.48, metalness: 0.12, clearcoat: 0.5 });
  const floorB = new THREE.MeshPhysicalMaterial({ color: 0x332b4e, roughness: 0.48, metalness: 0.1, clearcoat: 0.45 });
  const wall = new THREE.MeshStandardMaterial({ color: 0xb8d8cf, roughness: 0.72, transparent: true, opacity: 0.82 });
  const sofa = mat(0x8ba69d, 0.88);
  const timber = mat(0xa87550, 0.72);
  const dark = mat(0x17211f, 0.55, 0.18);

  mesh(world, new RoundedBoxGeometry(4.1, 0.16, 3.4, 4, 0.09), floorA, [-1.8, 0, 0.8]);
  mesh(world, new RoundedBoxGeometry(3.15, 0.16, 2.75, 4, 0.09), floorB, [2.1, 0, 0.35]);
  mesh(world, new RoundedBoxGeometry(2.1, 0.16, 1.55, 4, 0.09), floorA, [0.7, 0, -2.05]);

  const walls: Array<[[number, number, number], [number, number, number]]> = [
    [[4.1, 1.8, 0.08], [-1.8, 0.86, -0.86]],
    [[0.08, 1.8, 3.4], [-3.82, 0.86, 0.8]],
    [[2.25, 1.8, 0.08], [-2.75, 0.86, 2.46]],
    [[0.08, 1.8, 1.15], [0.25, 0.86, -0.1]],
    [[0.08, 1.8, 1.15], [0.25, 0.86, 1.92]],
    [[3.15, 1.8, 0.08], [2.1, 0.86, -1.0]],
    [[0.08, 1.8, 2.75], [3.64, 0.86, 0.35]],
    [[1.35, 1.8, 0.08], [2.95, 0.86, 1.69]],
    [[2.1, 1.8, 0.08], [0.7, 0.86, -2.8]],
    [[0.08, 1.8, 1.55], [-0.3, 0.86, -2.05]]
  ];
  walls.forEach(([size, position]) => mesh(world, new RoundedBoxGeometry(...size, 2, 0.025), wall, position));

  const living = new THREE.Group();
  mesh(living, new RoundedBoxGeometry(1.55, 0.38, 0.68, 5, 0.12), sofa, [0, 0.32, 0]);
  mesh(living, new RoundedBoxGeometry(1.55, 0.52, 0.16, 5, 0.07), sofa, [0, 0.66, -0.28], [-0.12, 0, 0]);
  mesh(living, new RoundedBoxGeometry(0.16, 0.48, 0.68, 4, 0.06), sofa, [-0.7, 0.46, 0]);
  mesh(living, new RoundedBoxGeometry(0.16, 0.48, 0.68, 4, 0.06), sofa, [0.7, 0.46, 0]);
  living.position.set(-2.05, 0.06, 1.18);
  world.add(living);
  mesh(world, new THREE.CylinderGeometry(0.55, 0.55, 0.1, 48), timber, [-1.22, 0.32, 0.22]);
  mesh(world, new THREE.CylinderGeometry(0.06, 0.12, 0.3, 20), dark, [-1.22, 0.16, 0.22]);
  mesh(world, new RoundedBoxGeometry(2.05, 0.55, 0.54, 4, 0.08), dark, [2.0, 0.36, -0.58]);
  mesh(world, new RoundedBoxGeometry(1.55, 0.4, 1.15, 5, 0.12), mat(0x7563c7, 0.8), [2.35, 0.27, 0.72]);

  const routePoints = [
    new THREE.Vector3(-2.65, 0.15, 1.65),
    new THREE.Vector3(-1.0, 0.15, 0.75),
    new THREE.Vector3(0.55, 0.15, 0.05),
    new THREE.Vector3(2.2, 0.15, 0.45),
    new THREE.Vector3(0.75, 0.15, -2.0)
  ];
  const routeCurve = new THREE.CatmullRomCurve3(routePoints);
  const route = mesh(
    world,
    new THREE.TubeGeometry(routeCurve, 70, 0.035, 10, false),
    new THREE.MeshBasicMaterial({ color: 0x64ffd0, transparent: true, opacity: 0.9 }),
    [0, 0, 0]
  );
  route.userData.routeCurve = routeCurve;

  const nodes: THREE.Mesh[] = [];
  routePoints.forEach((point, index) => {
    const node = mesh(
      world,
      new THREE.TorusGeometry(0.16, 0.035, 12, 40),
      new THREE.MeshBasicMaterial({ color: index === 4 ? 0xa591ff : 0x72ffd7 }),
      [point.x, point.y, point.z],
      [-Math.PI / 2, 0, 0]
    );
    nodes.push(node);
  });
  const traveler = mesh(world, new THREE.SphereGeometry(0.085, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0, 0]);
  traveler.userData.routeCurve = routeCurve;
  traveler.userData.nodes = nodes;
  return traveler;
}

function buildDesignWorld(world: THREE.Group) {
  const floor = new THREE.MeshPhysicalMaterial({ color: 0x262d45, roughness: 0.38, metalness: 0.12, clearcoat: 0.7 });
  const wall = new THREE.MeshStandardMaterial({ color: 0xbac9d2, roughness: 0.75, transparent: true, opacity: 0.78 });
  const selected = new THREE.MeshPhysicalMaterial({ color: 0x8c7cf0, roughness: 0.5, metalness: 0.08, clearcoat: 0.4 });
  const mint = new THREE.MeshStandardMaterial({ color: 0x67ddbb, roughness: 0.7 });
  const wood = mat(0xb67a51, 0.68);
  const dark = mat(0x18201f, 0.55, 0.2);

  mesh(world, new RoundedBoxGeometry(5.25, 0.18, 3.65, 5, 0.08), floor, [0, 0, 0]);
  mesh(world, new RoundedBoxGeometry(5.25, 2.45, 0.08, 3, 0.025), wall, [0, 1.17, -1.78]);
  mesh(world, new RoundedBoxGeometry(0.08, 2.45, 3.65, 3, 0.025), wall, [-2.58, 1.17, 0]);

  const sofa = new THREE.Group();
  mesh(sofa, new RoundedBoxGeometry(2.0, 0.42, 0.78, 6, 0.13), selected, [0, 0.34, 0]);
  mesh(sofa, new RoundedBoxGeometry(2.0, 0.62, 0.16, 6, 0.07), selected, [0, 0.72, -0.31], [-0.12, 0, 0]);
  mesh(sofa, new RoundedBoxGeometry(0.17, 0.55, 0.78, 5, 0.07), selected, [-0.9, 0.49, 0]);
  mesh(sofa, new RoundedBoxGeometry(0.17, 0.55, 0.78, 5, 0.07), selected, [0.9, 0.49, 0]);
  sofa.position.set(-0.7, 0.07, 0.65);
  sofa.rotation.y = -0.18;
  world.add(sofa);

  mesh(world, new THREE.CylinderGeometry(0.66, 0.66, 0.11, 48), wood, [0.85, 0.38, 0.15]);
  mesh(world, new THREE.CylinderGeometry(0.08, 0.14, 0.36, 20), dark, [0.85, 0.2, 0.15]);
  mesh(world, new RoundedBoxGeometry(1.15, 0.76, 0.45, 4, 0.08), mint, [1.7, 0.46, -1.1]);

  const box = new THREE.BoxHelper(sofa, new THREE.Color(0xb7a9ff));
  world.add(box);

  const axes = new THREE.Group();
  const axisData: Array<[number, THREE.Vector3]> = [
    [0xff765f, new THREE.Vector3(1.05, 0, 0)],
    [0x73ffd3, new THREE.Vector3(0, 1.05, 0)],
    [0x7aa7ff, new THREE.Vector3(0, 0, 1.05)]
  ];
  axisData.forEach(([color, direction]) => {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), direction]),
      new THREE.LineBasicMaterial({ color })
    );
    axes.add(line);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.19, 14), new THREE.MeshBasicMaterial({ color }));
    cone.position.copy(direction);
    if (direction.x) cone.rotation.z = -Math.PI / 2;
    if (direction.z) cone.rotation.x = Math.PI / 2;
    axes.add(cone);
  });
  axes.position.set(0.15, 1.05, 0.62);
  world.add(axes);

  const measurement = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.2, 0.28, 1.5), new THREE.Vector3(2.2, 0.28, 1.5)]),
    new THREE.LineDashedMaterial({ color: 0x76ffd7, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.85 })
  );
  measurement.computeLineDistances();
  world.add(measurement);
  [-2.2, 2.2].forEach((x) => mesh(world, new THREE.BoxGeometry(0.025, 0.3, 0.025), new THREE.MeshBasicMaterial({ color: 0x76ffd7 }), [x, 0.28, 1.5]));
  return axes;
}

export function ModeCardWorld({ mode }: ModeCardWorldProps) {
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(6.5, 5.4, 7.7);
    camera.lookAt(0, 0.55, 0);

    const world = new THREE.Group();
    world.rotation.set(-0.08, mode === 'tour' ? -0.62 : -0.52, 0);
    scene.add(world);
    const animated = mode === 'tour' ? buildTourWorld(world) : buildDesignWorld(world);

    const pedestal = mesh(
      world,
      new THREE.CylinderGeometry(4.3, 4.7, 0.38, 8),
      new THREE.MeshPhysicalMaterial({ color: 0x0c1716, roughness: 0.44, metalness: 0.4 }),
      [0, -0.38, 0],
      [0, Math.PI / 8, 0]
    );
    pedestal.receiveShadow = true;

    scene.add(new THREE.HemisphereLight(0xd8fff3, 0x080d12, 2.35));
    const key = new THREE.DirectionalLight(0xffffff, 4.6);
    key.position.set(-4, 8, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const accent = new THREE.PointLight(mode === 'tour' ? 0x5effc5 : 0x927cff, 15, 12, 2);
    accent.position.set(3.5, 3.1, 2.2);
    scene.add(accent);
    const fill = new THREE.PointLight(mode === 'tour' ? 0x7e71ff : 0x61ffd0, 11, 10, 2);
    fill.position.set(-3.3, 2.5, -2.2);
    scene.add(fill);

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
      world.rotation.y += ((mode === 'tour' ? -0.62 : -0.52) + Math.sin(time * 0.36) * 0.07 - world.rotation.y) * 0.04;
      world.position.y = Math.sin(time * 0.75) * 0.035;
      if (mode === 'tour') {
        const curve = animated.userData.routeCurve as THREE.CatmullRomCurve3;
        const position = curve.getPoint((time * 0.09) % 1);
        animated.position.copy(position);
        animated.position.y = 0.24;
        (animated.userData.nodes as THREE.Mesh[]).forEach((node, index) => node.scale.setScalar(1 + Math.sin(time * 2.5 + index) * 0.14));
      } else {
        animated.rotation.y = time * 0.42;
      }
      renderer.render(scene, camera);
    });

    return () => {
      stopAnimation();
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((entry) => entry.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mode]);

  return (
    <div ref={hostRef} className="mode-card-world">
      {failed && <div className="mode-card-world-fallback">Spatial preview</div>}
      <div className="mode-card-world-chip">{mode === 'tour' ? 'LIVE ROOM GRAPH' : 'EDITABLE MODEL'}</div>
    </div>
  );
}
