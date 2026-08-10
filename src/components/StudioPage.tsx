import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Camera,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Download,
  Eye,
  Grid2X2,
  ImageDown,
  Layers3,
  Maximize2,
  MonitorUp,
  MoonStar,
  MousePointer2,
  Move3D,
  Plus,
  Redo2,
  Rotate3D,
  Save,
  Scaling,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
  WandSparkles,
  X
} from 'lucide-react';
import { accentSwatches, floorPresets, furnitureCatalog, makeFurniture, moodPresets, wallSwatches } from '../data';
import type { CameraView, FurnitureItem, FurnitureKind, StudioProject, StudioView, TransformMode } from '../types';
import { Brand } from './Brand';
import { PlanView } from './PlanView';

const StudioScene = lazy(() => import('./StudioScene').then((module) => ({ default: module.StudioScene })));

interface StudioPageProps {
  project: StudioProject;
  projects: StudioProject[];
  trialsRemaining: number;
  onPersist: (project: StudioProject) => void;
  onSelectProject: (projectId: string) => void;
  onNewTrial: () => boolean;
  onExit: () => void;
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'application/json' });
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(blob);
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

function SliderField({ label, value, min, max, step, suffix = '', onChange }: { label: string; value: number; min: number; max: number; step: number; suffix?: string; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-[11px] text-white/44"><span>{label}</span><span className="rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[10px] text-white/65">{value.toFixed(step < 0.1 ? 2 : 1)}{suffix}</span></span>
      <input className="studio-range" type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function Swatches({ values, active, onSelect }: { values: string[]; active: string; onSelect: (value: string) => void }) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {values.map((color) => (
        <button key={color} type="button" className={`relative aspect-square rounded-xl border transition hover:scale-105 ${active === color ? 'border-emerald-200 shadow-[0_0_0_2px_rgba(91,255,205,.18)]' : 'border-white/10'}`} style={{ backgroundColor: color }} onClick={() => onSelect(color)} aria-label={`Select ${color}`}>
          {active === color && <Check className="absolute left-1/2 top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow" strokeWidth={3} />}
        </button>
      ))}
    </div>
  );
}

export function StudioPage({ project, projects, trialsRemaining, onPersist, onSelectProject, onNewTrial, onExit }: StudioPageProps) {
  const [working, setWorking] = useState(project);
  const [past, setPast] = useState<StudioProject[]>([]);
  const [future, setFuture] = useState<StudioProject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [studioView, setStudioView] = useState<StudioView>('3d');
  const [cameraView, setCameraView] = useState<CameraView>('orbit');
  const [transformMode, setTransformMode] = useState<TransformMode>('translate');
  const [snapshotToken, setSnapshotToken] = useState(0);
  const [showProjects, setShowProjects] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [toast, setToast] = useState<string | null>('Welcome to your browser-only design studio.');

  useEffect(() => {
    setWorking(project);
    setPast([]);
    setFuture([]);
    setSelectedId(null);
  }, [project.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => onPersist(working), 350);
    return () => window.clearTimeout(timer);
  }, [onPersist, working]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedItem = useMemo(() => working.items.find((item) => item.id === selectedId) ?? null, [selectedId, working.items]);

  const commit = useCallback((updater: (current: StudioProject) => StudioProject) => {
    setWorking((current) => {
      const next = { ...updater(current), updatedAt: new Date().toISOString() };
      setPast((history) => [...history.slice(-39), current]);
      setFuture([]);
      return next;
    });
  }, []);

  const updateItem = useCallback((item: FurnitureItem) => {
    commit((current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? item : entry) }));
  }, [commit]);

  function undo() {
    const previous = past.at(-1);
    if (!previous) return;
    setFuture((history) => [working, ...history].slice(0, 40));
    setPast((history) => history.slice(0, -1));
    setWorking(previous);
  }

  function redo() {
    const next = future[0];
    if (!next) return;
    setPast((history) => [...history, working].slice(-40));
    setFuture((history) => history.slice(1));
    setWorking(next);
  }

  function addFurniture(kind: FurnitureKind) {
    const added = makeFurniture(kind, working.items.length);
    commit((current) => ({ ...current, items: [...current.items, added] }));
    setSelectedId(added.id);
    setToast(`${added.name} added. Use the gizmo or plan view to position it.`);
  }

  function deleteSelected() {
    if (!selectedItem) return;
    commit((current) => ({ ...current, items: current.items.filter((entry) => entry.id !== selectedItem.id) }));
    setSelectedId(null);
    setToast(`${selectedItem.name} removed.`);
  }

  function duplicateSelected() {
    if (!selectedItem) return;
    const copy = { ...selectedItem, id: `${selectedItem.kind}-${Date.now()}`, name: `${selectedItem.name} copy`, x: selectedItem.x + 0.35, z: selectedItem.z + 0.35 };
    commit((current) => ({ ...current, items: [...current.items, copy] }));
    setSelectedId(copy.id);
  }

  function applyMood(index?: number) {
    const mood = moodPresets[index ?? Math.floor(Math.random() * moodPresets.length)];
    commit((current) => ({ ...current, room: { ...current.room, mood: mood.name, wallColor: mood.wall, accentColor: mood.accent, floorColor: mood.floor, floorPreset: floorPresets.find((floor) => floor.color === mood.floor)?.name ?? current.room.floorPreset } }));
    setToast(`${mood.name} mood applied locally—no AI request was sent.`);
  }

  function saveNow() {
    onPersist(working);
    setToast('Saved to this browser.');
  }

  function exportProject() {
    downloadText(`${working.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`, JSON.stringify({ product: 'ProgressionAi', module: 'Design Studio', platformLineage: 'KalpAI spatial architecture retained', modelStatus: 'CONCEPT_RENDER_SUBJECT_TO_VERIFICATION', ...working }, null, 2));
    setToast('Project JSON exported.');
  }

  function startTrial() {
    if (onNewTrial()) setToast('A new local trial was created.');
    else setToast('Both free local trials are already in use. You can continue editing saved projects.');
  }

  return (
    <div className="studio-app min-h-screen bg-[#07100f] text-white">
      <header className="studio-topbar">
        <div className="flex min-w-0 items-center gap-3">
          <button className="studio-icon-button" onClick={onExit} title="Back to website"><ArrowLeft className="size-4" /></button>
          <Brand compact />
          <div className="relative min-w-0">
            <button className="flex max-w-[260px] items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/[0.04]" onClick={() => setShowProjects((open) => !open)}>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold">{working.name}</span><span className="block truncate text-[10px] text-white/32">Local concept · saved in browser</span></span>
              <ChevronDown className="size-3.5 shrink-0 text-white/35" />
            </button>
            {showProjects && (
              <div className="absolute left-0 top-14 z-50 w-[300px] rounded-2xl border border-white/10 bg-[#101a19]/95 p-2 shadow-panel backdrop-blur-2xl">
                <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/28">Your local spaces</div>
                {projects.map((entry) => (
                  <button key={entry.id} onClick={() => { onSelectProject(entry.id); setShowProjects(false); }} className={`mt-1 flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${entry.id === working.id ? 'bg-emerald-300/10' : 'hover:bg-white/[0.05]'}`}>
                    <span className="grid size-9 place-items-center rounded-xl bg-white/[0.05]"><Box className="size-4 text-emerald-200" /></span>
                    <span className="min-w-0"><span className="block truncate text-xs font-semibold">{entry.name}</span><span className="mt-0.5 block text-[9px] text-white/30">Updated {new Date(entry.updatedAt).toLocaleDateString()}</span></span>
                  </button>
                ))}
                <button onClick={startTrial} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/12 px-3 py-3 text-xs text-white/48 transition hover:border-emerald-200/25 hover:text-emerald-200"><Plus className="size-4" />New local trial · {trialsRemaining} left</button>
              </div>
            )}
          </div>
        </div>
        <div className="hidden items-center gap-1 md:flex">
          <button className="studio-top-action" disabled={!past.length} onClick={undo} title="Undo"><Undo2 className="size-4" /><span className="hidden xl:inline">Undo</span></button>
          <button className="studio-top-action" disabled={!future.length} onClick={redo} title="Redo"><Redo2 className="size-4" /></button>
          <span className="mx-2 h-5 w-px bg-white/10" />
          <button className="studio-top-action" onClick={() => setShowHelp(true)}><CircleHelp className="size-4" /><span className="hidden xl:inline">Guide</span></button>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-emerald-200/15 bg-emerald-300/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-200 lg:inline-flex">Local only</span>
          <button className="studio-top-action hidden sm:flex" onClick={exportProject}><Download className="size-4" />Export</button>
          <button className="studio-save-button" onClick={saveNow}><Save className="size-4" />Save</button>
        </div>
      </header>

      <div className="studio-layout">
        <aside className="studio-library custom-scrollbar">
          <div className="flex items-center justify-between px-1">
            <div><div className="studio-panel-kicker">Object library</div><div className="mt-1 text-[10px] text-white/28">Click to add to room</div></div>
            <button className="studio-icon-button" onClick={startTrial} title="New trial"><Plus className="size-4" /></button>
          </div>
          <div className="mt-5 space-y-2">
            {furnitureCatalog.map((entry) => (
              <button key={entry.kind} className="catalog-item group" onClick={() => addFurniture(entry.kind)}>
                <span className="catalog-thumbnail" style={{ '--item-color': entry.color } as React.CSSProperties}><span className={`catalog-shape catalog-${entry.kind}`} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-white/75 group-hover:text-white">{entry.name}</span><span className="mt-1 block text-[9px] uppercase tracking-[0.12em] text-white/25">{entry.category}</span></span>
                <Plus className="size-4 text-white/18 transition group-hover:text-emerald-200" />
              </button>
            ))}
          </div>
          <div className="mt-7 rounded-2xl border border-violet-300/10 bg-violet-400/[0.055] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-100"><WandSparkles className="size-4" />Mood remix</div>
            <p className="mt-2 text-[10px] leading-5 text-white/32">Instantly restyle the room with a local preset. No model or data leaves your browser.</p>
            <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-300/10 px-3 py-2.5 text-[11px] font-semibold text-violet-100 transition hover:bg-violet-300/15" onClick={() => applyMood()}><Sparkles className="size-3.5" />Remix space</button>
          </div>
        </aside>

        <main className="studio-canvas-wrap">
          <div className="studio-canvas-toolbar">
            <div className="studio-segmented">
              <button className={studioView === '3d' ? 'active' : ''} onClick={() => setStudioView('3d')}><Box className="size-3.5" />3D</button>
              <button className={studioView === 'plan' ? 'active' : ''} onClick={() => setStudioView('plan')}><Grid2X2 className="size-3.5" />Plan</button>
            </div>
            <div className="hidden items-center gap-1 rounded-xl border border-white/[0.08] bg-black/25 p-1 sm:flex">
              <button className={`canvas-tool ${transformMode === 'translate' ? 'active' : ''}`} onClick={() => setTransformMode('translate')} title="Move"><Move3D className="size-4" /></button>
              <button className={`canvas-tool ${transformMode === 'rotate' ? 'active' : ''}`} onClick={() => setTransformMode('rotate')} title="Rotate"><Rotate3D className="size-4" /></button>
              <button className={`canvas-tool ${transformMode === 'scale' ? 'active' : ''}`} onClick={() => setTransformMode('scale')} title="Scale"><Scaling className="size-4" /></button>
            </div>
            <div className="studio-segmented hidden lg:flex">
              <button className={cameraView === 'orbit' ? 'active' : ''} onClick={() => setCameraView('orbit')}><Eye className="size-3.5" />Orbit</button>
              <button className={cameraView === 'top' ? 'active' : ''} onClick={() => setCameraView('top')}><Layers3 className="size-3.5" />Top</button>
              <button className={cameraView === 'walkthrough' ? 'active' : ''} onClick={() => setCameraView('walkthrough')}><MonitorUp className="size-3.5" />Walk</button>
            </div>
            <button className="canvas-tool" onClick={() => setSnapshotToken((token) => token + 1)} title="Download snapshot"><Camera className="size-4" /></button>
          </div>

          <div className="studio-canvas" onKeyDown={(event) => { if ((event.key === 'Delete' || event.key === 'Backspace') && selectedItem) deleteSelected(); }} tabIndex={0}>
            {studioView === '3d' ? (
              <Suspense fallback={<div className="absolute inset-0 bg-[#0b1212]" aria-label="Loading 3D studio" />}>
                <StudioScene project={working} selectedId={selectedId} transformMode={transformMode} cameraView={cameraView} snapshotToken={snapshotToken} onSelect={setSelectedId} onChangeItem={updateItem} />
              </Suspense>
            ) : (
              <PlanView project={working} selectedId={selectedId} onSelect={setSelectedId} onChangeItem={updateItem} />
            )}
            <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-full border border-white/10 bg-black/35 px-3 py-2 text-[10px] text-white/42 backdrop-blur-xl"><MousePointer2 className="size-3.5 text-emerald-200" />{studioView === '3d' ? 'Select an object · drag gizmo · scroll to zoom' : 'Drag objects directly on the plan'}</div>
            <div className="absolute bottom-4 right-4 z-10 hidden items-center gap-2 rounded-full border border-white/10 bg-black/35 px-3 py-2 text-[10px] text-white/42 backdrop-blur-xl sm:flex"><Sun className="size-3.5 text-amber-200" />{working.room.mood} mood</div>
          </div>
        </main>

        <aside className="studio-inspector custom-scrollbar">
          <div className="flex items-center justify-between">
            <div><div className="studio-panel-kicker">Inspector</div><div className="mt-1 text-[10px] text-white/28">{selectedItem ? selectedItem.name : 'Room settings'}</div></div>
            {selectedItem && <button className="studio-icon-button" onClick={() => setSelectedId(null)}><X className="size-4" /></button>}
          </div>

          {selectedItem ? (
            <div className="mt-6">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl" style={{ backgroundColor: `${selectedItem.color}28` }}><Box className="size-5" style={{ color: selectedItem.color }} /></span><div><div className="text-sm font-semibold">{selectedItem.name}</div><div className="mt-1 text-[9px] uppercase tracking-[0.14em] text-white/28">{selectedItem.kind}</div></div></div>
                <div className="mt-4 grid grid-cols-2 gap-2"><button className="inspector-button" onClick={duplicateSelected}><Copy className="size-3.5" />Duplicate</button><button className="inspector-button inspector-button-danger" onClick={deleteSelected}><Trash2 className="size-3.5" />Delete</button></div>
              </div>
              <div className="studio-divider" />
              <div className="space-y-5">
                <SliderField label="Position X" value={selectedItem.x} min={-working.room.width / 2} max={working.room.width / 2} step={0.05} suffix="m" onChange={(value) => updateItem({ ...selectedItem, x: value })} />
                <SliderField label="Position Z" value={selectedItem.z} min={-working.room.depth / 2} max={working.room.depth / 2} step={0.05} suffix="m" onChange={(value) => updateItem({ ...selectedItem, z: value })} />
                <SliderField label="Rotation" value={selectedItem.rotation * 180 / Math.PI} min={-180} max={180} step={1} suffix="°" onChange={(value) => updateItem({ ...selectedItem, rotation: value * Math.PI / 180 })} />
                <SliderField label="Scale" value={selectedItem.scale} min={0.5} max={1.8} step={0.05} suffix="×" onChange={(value) => updateItem({ ...selectedItem, scale: value })} />
              </div>
              <div className="studio-divider" />
              <label className="studio-panel-kicker">Finish color</label>
              <input className="mt-3 h-11 w-full cursor-pointer rounded-xl border border-white/10 bg-transparent p-1" type="color" value={selectedItem.color} onChange={(event) => updateItem({ ...selectedItem, color: event.target.value })} />
            </div>
          ) : (
            <div className="mt-6">
              <label className="studio-panel-kicker">Project name</label>
              <input className="studio-input mt-3" value={working.name} onChange={(event) => commit((current) => ({ ...current, name: event.target.value }))} />
              <div className="studio-divider" />
              <div className="space-y-5">
                <SliderField label="Room width" value={working.room.width} min={3} max={9} step={0.1} suffix="m" onChange={(value) => commit((current) => ({ ...current, room: { ...current.room, width: value } }))} />
                <SliderField label="Room depth" value={working.room.depth} min={3} max={8} step={0.1} suffix="m" onChange={(value) => commit((current) => ({ ...current, room: { ...current.room, depth: value } }))} />
                <SliderField label="Ceiling height" value={working.room.height} min={2.2} max={4.5} step={0.05} suffix="m" onChange={(value) => commit((current) => ({ ...current, room: { ...current.room, height: value } }))} />
              </div>
              <div className="studio-divider" />
              <div className="studio-panel-kicker">Wall finish</div>
              <div className="mt-3"><Swatches values={wallSwatches} active={working.room.wallColor} onSelect={(value) => commit((current) => ({ ...current, room: { ...current.room, wallColor: value } }))} /></div>
              <div className="mt-5 studio-panel-kicker">Accent wall</div>
              <div className="mt-3"><Swatches values={accentSwatches} active={working.room.accentColor} onSelect={(value) => commit((current) => ({ ...current, room: { ...current.room, accentColor: value } }))} /></div>
              <div className="studio-divider" />
              <div className="studio-panel-kicker">Floor material</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {floorPresets.map((floor) => <button key={floor.name} className={`rounded-xl border p-2 text-left transition ${working.room.floorPreset === floor.name ? 'border-emerald-200/45 bg-emerald-300/[0.06]' : 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04]'}`} onClick={() => commit((current) => ({ ...current, room: { ...current.room, floorPreset: floor.name, floorColor: floor.color } }))}><span className="block h-8 rounded-lg" style={{ backgroundColor: floor.color }} /><span className="mt-2 block text-[9px] text-white/48">{floor.name}</span></button>)}
              </div>
              <div className="studio-divider" />
              <div className="studio-panel-kicker">Mood presets</div>
              <div className="mt-3 space-y-2">{moodPresets.map((mood, index) => <button key={mood.name} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${working.room.mood === mood.name ? 'border-violet-200/30 bg-violet-300/[0.08]' : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]'}`} onClick={() => applyMood(index)}><span className="flex -space-x-1">{[mood.wall, mood.accent, mood.floor].map((color) => <span key={color} className="size-5 rounded-full border-2 border-[#111b1a]" style={{ backgroundColor: color }} />)}</span><span className="text-[11px] font-medium text-white/60">{mood.name}</span>{working.room.mood === mood.name && <Check className="ml-auto size-3.5 text-violet-200" />}</button>)}</div>
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-amber-200/10 bg-amber-200/[0.035] p-4 text-[10px] leading-5 text-amber-50/42">
            <div className="flex items-center gap-2 font-semibold text-amber-100/65"><MoonStar className="size-3.5" />Concept model</div>
            <p className="mt-2">This visual design is not a construction, structural or fabrication approval. Verify critical dimensions on site.</p>
          </div>
        </aside>
      </div>

      {toast && <div className="studio-toast"><Check className="size-4 text-emerald-200" />{toast}</div>}

      {showHelp && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/65 p-5 backdrop-blur-md" onClick={() => setShowHelp(false)}>
          <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-[#111c1b] p-7 shadow-panel" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between"><div><div className="section-kicker">Studio guide</div><h2 className="mt-3 font-display text-2xl font-medium">Build a space in minutes.</h2></div><button className="studio-icon-button" onClick={() => setShowHelp(false)}><X className="size-4" /></button></div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[[MousePointer2, 'Select & move', 'Click furniture, then use the 3D gizmo or drag it in plan view.'], [Rotate3D, 'Rotate & scale', 'Switch transform tools above the canvas or use the inspector sliders.'], [WandSparkles, 'Restyle locally', 'Mood presets change walls and floors without calling an AI service.'], [ImageDown, 'Take it with you', 'Download a PNG snapshot or the complete project JSON.']].map(([Icon, title, body]) => { const GuideIcon = Icon as typeof MousePointer2; return <div key={title as string} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><GuideIcon className="size-5 text-emerald-200" /><div className="mt-4 text-xs font-semibold">{title as string}</div><p className="mt-2 text-[10px] leading-5 text-white/35">{body as string}</p></div>; })}
            </div>
            <button className="button-lime mt-7 w-full justify-center" onClick={() => setShowHelp(false)}>Start designing <Maximize2 className="size-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
