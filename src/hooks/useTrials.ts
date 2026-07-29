import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { makeProject } from '../data';
import type { StudioProject, TrialState } from '../types';

const STORAGE_KEY = 'propertytour360-local-trials-v1';
const emptyState: TrialState = { used: 0, activeProjectId: null, projects: [] };

function readState(): TrialState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw) as TrialState;
    return {
      used: Math.max(0, Math.min(2, Number(parsed.used) || 0)),
      activeProjectId: parsed.activeProjectId || null,
      projects: Array.isArray(parsed.projects) ? parsed.projects : []
    };
  } catch {
    return emptyState;
  }
}

export function useTrials() {
  const [state, setState] = useState<TrialState>(() => readState());
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const startNewTrial = useCallback((): StudioProject | null => {
    const current = stateRef.current;
    if (current.used >= 2) return null;
    const created = makeProject(current.used + 1);
    const next = {
      used: current.used + 1,
      activeProjectId: created.id,
      projects: [...current.projects, created]
    };
    stateRef.current = next;
    setState(next);
    return created;
  }, []);

  const updateProject = useCallback((project: StudioProject) => {
    setState((current) => ({
      ...current,
      activeProjectId: project.id,
      projects: current.projects.map((entry) => entry.id === project.id ? { ...project, updatedAt: new Date().toISOString() } : entry)
    }));
  }, []);

  const selectProject = useCallback((projectId: string) => {
    setState((current) => ({ ...current, activeProjectId: projectId }));
  }, []);

  const activeProject = useMemo(
    () => state.projects.find((project) => project.id === state.activeProjectId) ?? state.projects.at(-1) ?? null,
    [state.activeProjectId, state.projects]
  );

  return {
    state,
    activeProject,
    trialsRemaining: Math.max(0, 2 - state.used),
    startNewTrial,
    updateProject,
    selectProject
  };
}
