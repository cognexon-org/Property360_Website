import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function addBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  rotationY = 0
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.rotation.y = rotationY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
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
    renderer.toneMappingExposure = 1.35;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'hero-world-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06100f, 0.035);
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(9.4, 8.3, 11.8);
    camera.lookAt(0.2, 0.8, 0);

    const world = new THREE.Group();
    world.rotation.y = -0.34;
    world.rotation.x = -0.04;
    scene.add(world);

    const floorMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x17352f,
      roughness: 0.46,
      metalness: 0.08,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28
    });
    const floorAccent = new THREE.MeshPhysicalMaterial({
      color: 0x4f3d73,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.5
    });
    const wallMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xb8efe0,
      roughness: 0.3,
      metalness: 0.03,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      clearcoat: 0.3
    });
    const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x172320, roughness: 0.58, metalness: 0.25 });
    const woodMaterial = new THREE.MeshStandardMaterial({ color: 0xb87952, roughness: 0.58 });
    const clothMaterial = new THREE.MeshStandardMaterial({ color: 0x8da9a1, roughness: 0.82 });
    const violetMaterial = new THREE.MeshStandardMaterial({ color: 0x8067d8, roughness: 0.62 });
    const plantMaterial = new THREE.MeshStandardMaterial({ color: 0x3da982, roughness: 0.75 });

    // A clear three-room architectural cutaway.
    addBox(world, [7.2, 0.22, 5.3], [-1.0, -0.15, 0.7], floorMaterial);
    addBox(world, [4.3, 0.22, 3.8], [4.75, -0.15, -0.05], floorAccent);
    addBox(world, [2.4, 0.22, 2.5], [2.4, -0.14, 3.1], floorMaterial);

    const walls: Array<[[number, number, number], [number, number, number]]> = [
      [[7.2, 3.4, 0.1], [-1.0, 1.6, -1.9]],
      [[0.1, 3.4, 5.3], [-4.55, 1.6, 0.7]],
      [[4.0, 3.4, 0.1], [-2.6, 1.6, 3.3]],
      [[0.1, 3.4, 2.1], [2.55, 1.6, -0.85]],
      [[0.1, 3.4, 1.35], [2.55, 1.6, 2.65]],
      [[4.3, 3.4, 0.1], [4.75, 1.6, -1.95]],
      [[0.1, 3.4, 3.8], [6.85, 1.6, -0.05]],
      [[2.0, 3.4, 0.1], [5.85, 1.6, 1.8]],
      [[0.1, 3.4, 2.5], [3.55, 1.6, 3.1]],
      [[2.4, 3.4, 0.1], [2.4, 1.6, 4.3]]
    ];
    walls.forEach(([size, position]) => {
      const wall = addBox(world, size, position, wallMaterial);
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(wall.geometry),
        new THREE.LineBasicMaterial({ color: 0x9dffe0, transparent: true, opacity: 0.42 })
      );
      edge.position.copy(wall.position);
      world.add(edge);
    });

    // Living room furniture.
    const sofa = new THREE.Group();
    addBox(sofa, [2.8, 0.55, 1.05], [0, 0.45, 0], clothMaterial);
    addBox(sofa, [2.8, 0.82, 0.18], [0, 0.92, -0.44], clothMaterial);
    addBox(sofa, [0.2, 0.72, 1.05], [-1.32, 0.62, 0], clothMaterial);
    addBox(sofa, [0.2, 0.72, 1.05], [1.32, 0.62, 0], clothMaterial);
    sofa.position.set(-1.4, 0, 1.65);
    world.add(sofa);

    addBox(world, [1.65, 0.14, 0.95], [-1.15, 0.5, 0], woodMaterial);
    addBox(world, [0.14, 0.45, 0.14], [-1.75, 0.23, -0.3], darkMaterial);
    addBox(world, [0.14, 0.45, 0.14], [-0.55, 0.23, -0.3], darkMaterial);

    // Kitchen and bedroom cues.
    addBox(world, [3.45, 0.88, 0.72], [4.65, 0.44, -1.45], darkMaterial);
    addBox(world, [0.76, 0.06, 0.58], [4.7, 0.92, -1.43], new THREE.MeshStandardMaterial({ color: 0x7edac0, emissive: 0x143c31, emissiveIntensity: 0.8 }));
    addBox(world, [2.35, 0.56, 1.7], [4.85, 0.36, 0.62], violetMaterial);
    addBox(world, [2.35, 0.7, 0.18], [4.85, 0.6, 1.38], violetMaterial);

    const plant = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.5, 24), woodMaterial);
    pot.position.y = 0.25;
    plant.add(pot);
    for (let i = 0; i < 9; i += 1) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), plantMaterial);
      const angle = (i / 9) * Math.PI * 2;
      leaf.scale.set(0.55, 1.65, 0.35);
      leaf.position.set(Math.cos(angle) * 0.23, 0.72 + (i % 3) * 0.16, Math.sin(angle) * 0.23);
      leaf.rotation.z = Math.cos(angle) * 0.5;
      plant.add(leaf);
    }
    plant.position.set(1.5, 0, -1.2);
    world.add(plant);

    // Animated Mode A route through the house.
    const routePoints = [
      new THREE.Vector3(-2.5, 0.08, 2.3),
      new THREE.Vector3(-0.9, 0.08, 0.8),
      new THREE.Vector3(1.6, 0.08, 0.2),
      new THREE.Vector3(3.2, 0.08, 0.25),
      new THREE.Vector3(5.0, 0.08, 0.3)
    ];
    const routeCurve = new THREE.CatmullRomCurve3(routePoints);
    const route = new THREE.Mesh(
      new THREE.TubeGeometry(routeCurve, 80, 0.035, 10, false),
      new THREE.MeshBasicMaterial({ color: 0x68ffd0, transparent: true, opacity: 0.86 })
    );
    world.add(route);

    const traveler = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 22, 22),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    world.add(traveler);
    const travelerHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.17, 0.25, 40),
      new THREE.MeshBasicMaterial({ color: 0x68ffd0, transparent: true, opacity: 0.56, side: THREE.DoubleSide })
    );
    travelerHalo.rotation.x = -Math.PI / 2;
    world.add(travelerHalo);

    const scanRings: THREE.Mesh[] = [];
    routePoints.slice(0, 4).forEach((point, index) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.29, 48),
        new THREE.MeshBasicMaterial({ color: index % 2 ? 0x8e79ff : 0x68ffd0, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
      );
      ring.position.copy(point);
      ring.position.y = 0.09;
      ring.rotation.x = -Math.PI / 2;
      world.add(ring);
      scanRings.push(ring);
    });

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(6.9, 7.5, 0.5, 8),
      new THREE.MeshPhysicalMaterial({ color: 0x0b1a17, roughness: 0.42, metalness: 0.36 })
    );
    base.position.set(0.7, -0.53, 0.75);
    base.rotation.y = Math.PI / 8;
    base.receiveShadow = true;
    world.add(base);

    const grid = new THREE.GridHelper(24, 24, 0x4affe1, 0x173a32);
    grid.position.y = -0.82;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.2;
    scene.add(grid);

    scene.add(new THREE.HemisphereLight(0xcaffed, 0x07100f, 2.65));
    const key = new THREE.DirectionalLight(0xd5fff2, 5.2);
    key.position.set(4, 11, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const mint = new THREE.PointLight(0x55ffc4, 22, 18, 2);
    mint.position.set(-4, 4, 4);
    scene.add(mint);
    const violet = new THREE.PointLight(0x7962ff, 25, 20, 2);
    violet.position.set(6, 4, -2);
    scene.add(violet);

    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(280 * 3);
    for (let i = 0; i < particlePositions.length; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 18;
      particlePositions[i + 1] = Math.random() * 9 - 1.5;
      particlePositions[i + 2] = (Math.random() - 0.5) * 16;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x9fffe2, size: 0.032, transparent: true, opacity: 0.55 })
    );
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
    let frame = 0;
    const animate = () => {
      const time = clock.getElapsedTime();
      world.rotation.y += (-0.34 + pointer.x * 0.075 - world.rotation.y) * 0.035;
      world.rotation.x += (-0.04 + pointer.y * 0.035 - world.rotation.x) * 0.035;
      world.position.y = Math.sin(time * 0.62) * 0.07;
      particles.rotation.y = time * 0.011;

      const routePosition = routeCurve.getPoint((time * 0.055) % 1);
      traveler.position.copy(routePosition);
      traveler.position.y = 0.2;
      travelerHalo.position.copy(routePosition);
      travelerHalo.position.y = 0.1;
      travelerHalo.scale.setScalar(1 + Math.sin(time * 4) * 0.22);
      scanRings.forEach((ring, index) => {
        const scale = 1 + ((time * 0.55 + index * 0.28) % 1) * 1.5;
        ring.scale.setScalar(scale);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.48 * (2 - scale) / 1.5;
      });

      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className="hero-world" aria-label="Animated three-dimensional house model">
      {failed && (
        <div className="hero-world-fallback">
          <div className="hero-fallback-house">
            <span /><span /><span /><span />
          </div>
          <p>Interactive spatial model</p>
        </div>
      )}
    </div>
  );
}
