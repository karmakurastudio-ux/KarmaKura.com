type Listener = (active: boolean) => void;

const activePortals = new Set<string>();
const listeners = new Set<Listener>();

function emit() {
  const isActive = activePortals.size > 0;
  listeners.forEach((fn) => fn(isActive));
}

export function setReadingStageActive(portalId: string, active: boolean): void {
  const had = activePortals.has(portalId);
  if (active && !had) {
    activePortals.add(portalId);
    emit();
  } else if (!active && had) {
    activePortals.delete(portalId);
    emit();
  }
}

export function clearAllReadingStages(): void {
  if (activePortals.size === 0) return;
  activePortals.clear();
  emit();
}

export function getReadingStageActive(): boolean {
  return activePortals.size > 0;
}

export function subscribeReadingStage(listener: Listener): () => void {
  listeners.add(listener);
  listener(getReadingStageActive());
  return () => {
    listeners.delete(listener);
  };
}
