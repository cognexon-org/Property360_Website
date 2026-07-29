import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  DoorOpen,
  Footprints,
  Keyboard,
  Map,
  Maximize2,
  Radio,
  RotateCcw
} from 'lucide-react';
import * as THREE from 'three';

type MoveCommand = 'forward' | 'backward' | 'left' | 'right';

type RoomName = 'Living room' | 'Passage' | 'Kitchen' | 'Bedroom';

const roomStops: Record<RoomName, { x: number; z: number; yaw: number }> = {
  'Living room': { x: 0, z: 4, yaw: Math.PI },
  Passage: { x: 0, z: -1.2, yaw: Math.PI },
  Kitchen: { x: -2.8, z: -5.3, yaw: Math.PI * 0.78 },
  Bedroom: { x: 2.8, z: -5.25, yaw: -Math.PI * 0.78 }
};

function makeBox(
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

function roomFromPosition(x: number, z: number): RoomName {
  if (z > 0) return 'Living room';
  if (z > -3.1) return 'Passage';
  return x < 0 ? 'Kitchen' : 'Bedroom';
}

function isWalkable(x: number, z: number) {
  const margin = 0.45;
  const living = x > -4.3 + margin && x < 4.3 - margin && z > 0.05 && z < 5.45 - margin;
  const passage = x > -1.35 + margin && x < 1.35 - margin && z > -3.25 && z <= 0.25;
  const rearRooms = x > -4.3 + margin && x < 4.3 - margin && z > -7.1 + margin && z <= -2.85;
  return living || passage || rearRooms;
}

export function ModeATour() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const yawRef = useRef(Math.PI);
  const targetRef = useRef<{ x: number; z: number; yaw: number } | null>(null);
  const keysRef = useRef(new Set<string>());
  const [room, setRoom] = useState<RoomName>('Living room');
  const [running, setRunning] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const nudge = useCallback((command: MoveCommand) => {
    const camera = cameraRef.current;
    if (!camera) return;
    targetRef.current = null;
    if (command === 'left') yawRef.current += 0.17;
    if (command === 'right') yawRef.current -= 0.17;
    if (command === 'forward' || command === 'backward') {
      const direction = command === 'forward' ? 1 : -1;
      const nx = camera.position.x - Math.sin(yawRef.current) * 0.38 * direction;
      const nz = camera.position.z - Math.cos(yawRef.current) * 0.38 * direction;
      if (isWalkable(nx, nz)) {
        camera.position.x = nx;
        camera.position.z = nz;
        setRoom(roomFromPosition(nx, nz));
      }
    }
  }, []);

  const jumpToRoom = useCallback((name: RoomName) => {
    targetRef.current = roomStops[name];
    setRunning(true);
  }, []);

  const resetTour = useCallback(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    camera.position.set(0, 1.58, 4.25);
    yawRef.current = Math.PI;
    targetRef.current = null;
    setRoom('Living room');
    setRunning(true);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'mode-a-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111918);
    scene.fog = new THREE.Fog(0x101716, 8, 19);

    const camera = new THREE.PerspectiveCamera(67, 1, 0.08, 60);
    camera.position.set(0, 1.58, 4.25);
    cameraRef.current = camera;

    const house = new THREE.Group();
    scene.add(house);

    const wall = new THREE.MeshStandardMaterial({ color: 0xdce8e3, roughness: 0.88 });
    const wallAccent = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.8 });
    const floorLiving = new THREE.MeshStandardMaterial({ color: 0xa77450, roughness: 0.74 });
    const floorStone = new THREE.MeshStandardMaterial({ color: 0x7c8580, roughness: 0.84 });
    const floorBedroom = new THREE.MeshStandardMaterial({ color: 0x6c5a7f, roughness: 0.82 });
    const black = new THREE.MeshStandardMaterial({ color: 0x202a28, roughness: 0.48, metalness: 0.18 });
    const fabric = new THREE.MeshStandardMaterial({ color: 0x8ba79e, roughness: 0.88 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xd6c8ac, roughness: 0.86 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x9c6442, roughness: 0.7 });
    const green = new THREE.MeshStandardMaterial({ color: 0x3b9878, roughness: 0.77 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x9ddfcf, transmission: 0.72, transparent: true, opacity: 0.48, roughness: 0.12, thickness: 0.2 });

    // Floors.
    makeBox(house, [8.6, 0.16, 5.5], [0, -0.1, 2.75], floorLiving);
    makeBox(house, [2.7, 0.16, 3.25], [0, -0.1, -1.55], floorStone);
    makeBox(house, [4.3, 0.16, 4.05], [-2.15, -0.1, -5.05], floorStone);
    makeBox(house, [4.3, 0.16, 4.05], [2.15, -0.1, -5.05], floorBedroom);

    // Living room perimeter and doorway split.
    makeBox(house, [8.8, 3.25, 0.14], [0, 1.55, 5.55], wall);
    makeBox(house, [0.14, 3.25, 5.6], [-4.38, 1.55, 2.75], wall);
    makeBox(house, [0.14, 3.25, 5.6], [4.38, 1.55, 2.75], wall);
    makeBox(house, [3.05, 3.25, 0.14], [-2.84, 1.55, 0], wall);
    makeBox(house, [3.05, 3.25, 0.14], [2.84, 1.55, 0], wall);

    // Passage, rear rooms and exterior.
    makeBox(house, [0.14, 3.25, 3.2], [-1.38, 1.55, -1.55], wall);
    makeBox(house, [0.14, 3.25, 3.2], [1.38, 1.55, -1.55], wall);
    makeBox(house, [8.8, 3.25, 0.14], [0, 1.55, -7.14], wall);
    makeBox(house, [0.14, 3.25, 4.2], [-4.38, 1.55, -5.05], wall);
    makeBox(house, [0.14, 3.25, 4.2], [4.38, 1.55, -5.05], wall);
    makeBox(house, [2.7, 3.25, 0.14], [-3.02, 1.55, -3.05], wall);
    makeBox(house, [2.7, 3.25, 0.14], [3.02, 1.55, -3.05], wall);
    makeBox(house, [0.14, 3.25, 2.9], [0, 1.55, -5.67], wallAccent);

    // Door portal glow and windows.
    makeBox(house, [2.55, 0.09, 0.09], [0, 2.92, -0.02], new THREE.MeshBasicMaterial({ color: 0x66ffd0 }));
    makeBox(house, [0.09, 2.85, 0.09], [-1.26, 1.48, -0.02], new THREE.MeshBasicMaterial({ color: 0x66ffd0 }));
    makeBox(house, [0.09, 2.85, 0.09], [1.26, 1.48, -0.02], new THREE.MeshBasicMaterial({ color: 0x66ffd0 }));
    makeBox(house, [0.08, 1.35, 2.1], [-4.29, 1.75, 3.1], glass);
    makeBox(house, [2.15, 1.35, 0.08], [-2.1, 1.7, -7.03], glass);
    makeBox(house, [2.15, 1.35, 0.08], [2.1, 1.7, -7.03], glass);

    // Living room furniture.
    makeBox(house, [2.75, 0.46, 0.95], [-1.6, 0.36, 3.78], fabric);
    makeBox(house, [2.75, 0.82, 0.16], [-1.6, 0.78, 4.18], fabric);
    makeBox(house, [1.45, 0.12, 0.84], [-0.2, 0.48, 2.35], wood);
    makeBox(house, [0.1, 0.46, 0.1], [-0.75, 0.22, 2.05], black);
    makeBox(house, [0.1, 0.46, 0.1], [0.35, 0.22, 2.05], black);
    makeBox(house, [2.25, 1.28, 0.16], [2.28, 1.15, 5.39], black);
    const tv = makeBox(house, [1.85, 1.02, 0.08], [2.28, 1.44, 5.29], new THREE.MeshBasicMaterial({ color: 0x101719 }));
    tv.material = new THREE.MeshBasicMaterial({ color: 0x111a1c });

    // Kitchen furniture.
    makeBox(house, [3.55, 0.88, 0.68], [-2.25, 0.44, -6.68], black);
    makeBox(house, [0.75, 0.05, 0.53], [-2.65, 0.91, -6.34], glass);
    makeBox(house, [1.55, 0.88, 0.68], [-3.92, 0.44, -4.12], black, Math.PI / 2);
    makeBox(house, [1.55, 0.14, 0.9], [-2.0, 0.78, -4.55], wood);

    // Bedroom furniture.
    makeBox(house, [2.45, 0.48, 1.85], [2.3, 0.3, -5.35], cream);
    makeBox(house, [2.45, 0.8, 0.17], [2.3, 0.7, -6.18], cream);
    makeBox(house, [1.25, 2.3, 0.58], [3.62, 1.15, -4.1], wood);
    makeBox(house, [0.45, 0.62, 0.45], [0.72, 0.31, -6.1], black);

    // Plants and small details.
    const addPlant = (x: number, z: number, scale = 1) => {
      const group = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.4, 20), wood);
      pot.position.y = 0.2;
      group.add(pot);
      for (let i = 0; i < 7; i += 1) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 7), green);
        const angle = (i / 7) * Math.PI * 2;
        leaf.scale.set(0.55, 1.5, 0.36);
        leaf.position.set(Math.cos(angle) * 0.2, 0.58 + (i % 2) * 0.18, Math.sin(angle) * 0.2);
        group.add(leaf);
      }
      group.position.set(x, 0, z);
      group.scale.setScalar(scale);
      house.add(group);
    };
    addPlant(3.65, 4.75, 1.15);
    addPlant(-3.65, -3.7, 0.9);

    // Tour nodes and connecting trail.
    const stopPoints = Object.values(roomStops).map((stop) => new THREE.Vector3(stop.x, 0.03, stop.z));
    const curve = new THREE.CatmullRomCurve3(stopPoints);
    const routeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 80, 0.025, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x66ffd0, transparent: true, opacity: 0.4 })
    );
    house.add(routeMesh);
    const nodeRings: THREE.Mesh[] = [];
    stopPoints.forEach((point, index) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.34, 40),
        new THREE.MeshBasicMaterial({ color: index === 3 ? 0x8c76ff : 0x66ffd0, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      ring.position.copy(point);
      ring.rotation.x = -Math.PI / 2;
      house.add(ring);
      nodeRings.push(ring);
    });

    scene.add(new THREE.HemisphereLight(0xe8fff7, 0x17201e, 2.15));
    const sun = new THREE.DirectionalLight(0xfff6e8, 3.4);
    sun.position.set(-5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const livingLight = new THREE.PointLight(0x6effcf, 12, 10, 2);
    livingLight.position.set(0, 2.4, 2.7);
    scene.add(livingLight);
    const rearLight = new THREE.PointLight(0x826dff, 11, 9, 2);
    rearLight.position.set(2.6, 2.2, -4.9);
    scene.add(rearLight);
    const warmLight = new THREE.PointLight(0xffc47e, 9, 8, 2);
    warmLight.position.set(-2.8, 2.1, -5.2);
    scene.add(warmLight);

    const onKeyDown = (event: KeyboardEvent) => {
      const supported = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
      if (!supported.includes(event.key)) return;
      event.preventDefault();
      keysRef.current.add(event.key.toLowerCase());
      setRunning(true);
      targetRef.current = null;
    };
    const onKeyUp = (event: KeyboardEvent) => keysRef.current.delete(event.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);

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

    let frame = 0;
    let last = performance.now();
    const animate = (now: number) => {
      const delta = Math.min(0.035, (now - last) / 1000);
      last = now;
      const keys = keysRef.current;
      const turning = 1.42 * delta;
      const moving = 2.15 * delta;
      if (keys.has('arrowleft') || keys.has('a')) yawRef.current += turning;
      if (keys.has('arrowright') || keys.has('d')) yawRef.current -= turning;

      let move = 0;
      if (keys.has('arrowup') || keys.has('w')) move += moving;
      if (keys.has('arrowdown') || keys.has('s')) move -= moving;
      if (move) {
        const nx = camera.position.x - Math.sin(yawRef.current) * move;
        const nz = camera.position.z - Math.cos(yawRef.current) * move;
        if (isWalkable(nx, nz)) {
          camera.position.x = nx;
          camera.position.z = nz;
          setRoom(roomFromPosition(nx, nz));
        }
      }

      const target = targetRef.current;
      if (target) {
        camera.position.x += (target.x - camera.position.x) * Math.min(1, delta * 3.2);
        camera.position.z += (target.z - camera.position.z) * Math.min(1, delta * 3.2);
        let yawDifference = target.yaw - yawRef.current;
        while (yawDifference > Math.PI) yawDifference -= Math.PI * 2;
        while (yawDifference < -Math.PI) yawDifference += Math.PI * 2;
        yawRef.current += yawDifference * Math.min(1, delta * 3.2);
        setRoom(roomFromPosition(camera.position.x, camera.position.z));
        if (Math.hypot(target.x - camera.position.x, target.z - camera.position.z) < 0.05) targetRef.current = null;
      }

      camera.position.y = 1.58 + Math.sin(now * 0.006) * (move ? 0.018 : 0.006);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yawRef.current;
      camera.rotation.x = -0.025;
      nodeRings.forEach((ring, index) => {
        const pulse = 1 + Math.sin(now * 0.0022 + index) * 0.18;
        ring.scale.setScalar(pulse);
      });
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      cameraRef.current = null;
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Points) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  function toggleFullscreen() {
    const host = hostRef.current?.parentElement;
    if (!host) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else host.requestFullscreen?.();
  }

  const buttonProps = (command: MoveCommand) => ({
    onClick: () => nudge(command),
    onPointerDown: () => setRunning(true),
    'aria-label': command
  });

  return (
    <div className="mode-a-tour-shell">
      <div ref={hostRef} className="mode-a-tour-host">
        {webglFailed && (
          <div className="mode-a-fallback">
            <DoorOpen className="size-10" />
            <strong>3D walkthrough unavailable</strong>
            <span>This browser could not start WebGL. The published product also provides a gallery fallback.</span>
          </div>
        )}
      </div>

      <div className="mode-a-top-overlay">
        <div className="mode-a-live-pill"><Radio className="size-3.5" /> Mode A demo · live walkthrough</div>
        <div className="mode-a-room-pill"><Map className="size-3.5" /> {room}</div>
      </div>

      <div className="mode-a-room-rail" aria-label="Tour room shortcuts">
        {(Object.keys(roomStops) as RoomName[]).map((name, index) => (
          <button key={name} className={name === room ? 'active' : ''} onClick={() => jumpToRoom(name)}>
            <span>0{index + 1}</span>{name}
          </button>
        ))}
      </div>

      <div className="mode-a-guide">
        <Footprints className="size-4 text-emerald-200" />
        <span><b>Walk through:</b> arrow keys or W A S D</span>
      </div>

      <div className="mode-a-controls" aria-label="Walkthrough controls">
        <div />
        <button {...buttonProps('forward')}><ArrowUp className="size-5" /></button>
        <div />
        <button {...buttonProps('left')}><ArrowLeft className="size-5" /></button>
        <button className="mode-a-keyboard" title="Keyboard controls"><Keyboard className="size-4" /></button>
        <button {...buttonProps('right')}><ArrowRight className="size-5" /></button>
        <div />
        <button {...buttonProps('backward')}><ArrowDown className="size-5" /></button>
        <div />
      </div>

      <div className="mode-a-utility-controls">
        <button onClick={resetTour} title="Reset tour"><RotateCcw className="size-4" /></button>
        <button onClick={toggleFullscreen} title="Fullscreen"><Maximize2 className="size-4" /></button>
      </div>

      {!running && <button className="mode-a-resume" onClick={() => setRunning(true)}>Resume walkthrough</button>}
    </div>
  );
}
