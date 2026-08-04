import { useMemo, useRef, useState } from 'react';
import { furnitureFootprints } from './furnitureFootprints';
import type { FurnitureItem, StudioProject } from '../types';

interface PlanViewProps {
  project: StudioProject;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChangeItem: (item: FurnitureItem) => void;
}

export function PlanView({ project, selectedId, onSelect, onChangeItem }: PlanViewProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const padding = 0.75;
  const viewBox = useMemo(() => `${-project.room.width / 2 - padding} ${-project.room.depth / 2 - padding} ${project.room.width + padding * 2} ${project.room.depth + padding * 2}`, [project.room.depth, project.room.width]);

  function pointerToRoom(event: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current!;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const transformed = point.matrixTransform(svg.getScreenCTM()?.inverse());
    return { x: transformed.x, z: transformed.y };
  }

  function handleMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!dragId) return;
    const item = project.items.find((entry) => entry.id === dragId);
    if (!item) return;
    const point = pointerToRoom(event);
    const [w, d] = furnitureFootprints[item.kind];
    const halfW = (w * item.scale) / 2;
    const halfD = (d * item.scale) / 2;
    onChangeItem({
      ...item,
      x: Math.max(-project.room.width / 2 + halfW, Math.min(project.room.width / 2 - halfW, point.x)),
      z: Math.max(-project.room.depth / 2 + halfD, Math.min(project.room.depth / 2 - halfD, point.z))
    });
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b1313] p-6 md:p-10">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(108,255,210,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(108,255,210,.035)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <svg
        ref={svgRef}
        viewBox={viewBox}
        className="relative size-full touch-none overflow-visible drop-shadow-[0_30px_80px_rgba(0,0,0,.55)]"
        onPointerMove={handleMove}
        onPointerUp={() => setDragId(null)}
        onPointerLeave={() => setDragId(null)}
        onPointerDown={(event) => { if (event.target === event.currentTarget) onSelect(null); }}
      >
        <defs>
          <pattern id="minorGrid" width="0.25" height="0.25" patternUnits="userSpaceOnUse">
            <path d="M .25 0 L 0 0 0 .25" fill="none" stroke="#6effcf" strokeOpacity=".06" strokeWidth=".012" />
          </pattern>
          <pattern id="majorGrid" width="1" height="1" patternUnits="userSpaceOnUse">
            <rect width="1" height="1" fill="url(#minorGrid)" />
            <path d="M 1 0 L 0 0 0 1" fill="none" stroke="#6effcf" strokeOpacity=".14" strokeWidth=".018" />
          </pattern>
          <filter id="selectedGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation=".07" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect x={-project.room.width / 2 - padding} y={-project.room.depth / 2 - padding} width={project.room.width + padding * 2} height={project.room.depth + padding * 2} fill="url(#majorGrid)" />
        <rect x={-project.room.width / 2} y={-project.room.depth / 2} width={project.room.width} height={project.room.depth} rx=".04" fill={project.room.floorColor} fillOpacity=".5" stroke="#e5fff7" strokeOpacity=".8" strokeWidth=".08" />
        <line x1={-project.room.width / 2} y1={-project.room.depth / 2} x2={project.room.width / 2} y2={-project.room.depth / 2} stroke={project.room.accentColor} strokeWidth=".13" />
        {project.items.map((item) => {
          const [w, d] = furnitureFootprints[item.kind];
          const selected = selectedId === item.id;
          return (
            <g
              key={item.id}
              transform={`translate(${item.x} ${item.z}) rotate(${item.rotation * 180 / Math.PI}) scale(${item.scale})`}
              className="cursor-grab active:cursor-grabbing"
              filter={selected ? 'url(#selectedGlow)' : undefined}
              onPointerDown={(event) => {
                event.stopPropagation();
                (event.currentTarget as SVGElement).setPointerCapture(event.pointerId);
                setDragId(item.id);
                onSelect(item.id);
              }}
            >
              {item.kind === 'plant' || item.kind === 'lamp' || item.kind === 'table' ? (
                <circle r={Math.max(w, d) / 2} fill={item.color} fillOpacity=".9" stroke={selected ? '#77ffd4' : '#ffffff'} strokeOpacity={selected ? 1 : 0.35} strokeWidth={selected ? '.07' : '.025'} />
              ) : (
                <rect x={-w / 2} y={-d / 2} width={w} height={d} rx=".08" fill={item.color} fillOpacity=".9" stroke={selected ? '#77ffd4' : '#ffffff'} strokeOpacity={selected ? 1 : 0.35} strokeWidth={selected ? '.07' : '.025'} />
              )}
              <line x1="0" y1="0" x2="0" y2={-d * 0.42} stroke="#081210" strokeOpacity=".48" strokeWidth=".035" />
              <circle cy={-d * 0.42} r=".055" fill="#081210" fillOpacity=".7" />
            </g>
          );
        })}
        <g fill="#caffeb" fillOpacity=".62" fontSize=".17" fontFamily="ui-monospace, monospace">
          <text x="0" y={-project.room.depth / 2 - 0.27} textAnchor="middle">{project.room.width.toFixed(2)} m</text>
          <text x={project.room.width / 2 + 0.32} y="0" textAnchor="middle" transform={`rotate(90 ${project.room.width / 2 + 0.32} 0)`}>{project.room.depth.toFixed(2)} m</text>
        </g>
      </svg>
      <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/35 px-4 py-2 text-[11px] text-white/45 backdrop-blur-xl">Drag objects to reposition · Accent wall shown at top</div>
    </div>
  );
}
