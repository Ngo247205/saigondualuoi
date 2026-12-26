import type { VideoProject } from "./schema";

export interface HistoryState {
  past: VideoProject[];
  present: VideoProject;
  future: VideoProject[];
  /** Non-null while an interactive drag/trim transaction is open (so the whole drag = 1 undo step). */
  transactionBase: VideoProject | null;
}

const MAX_HISTORY_STEPS = 100;

function cloneProject(project: VideoProject): VideoProject {
  return structuredClone(project);
}

export function createHistory(initial: VideoProject): HistoryState {
  return {
    past: [],
    present: cloneProject(initial),
    future: [],
    transactionBase: null,
  };
}

export function canUndo(history: HistoryState): boolean {
  return history.past.length > 0;
}

export function canRedo(history: HistoryState): boolean {
  return history.future.length > 0;
}

/**
 * Commits a discrete user action as one undoable step.
 */
export function commitEdit(
  history: HistoryState,
  next: VideoProject,
): HistoryState {
  const past = [...history.past, cloneProject(history.present)];
  if (past.length > MAX_HISTORY_STEPS) {
    past.splice(0, past.length - MAX_HISTORY_STEPS);
  }
  return {
    past,
    present: cloneProject(next),
    future: [],
    transactionBase: null,
  };
}

/**
 * Starts a continuous gesture (e.g. dragging a clip or trimming handles).
 * Intermediate updates do not pollute undo history.
 */
export function beginTransaction(history: HistoryState): HistoryState {
  if (history.transactionBase) return history;
  return {
    ...history,
    transactionBase: cloneProject(history.present),
  };
}

export function updateTransaction(
  history: HistoryState,
  next: VideoProject,
): HistoryState {
  const base = history.transactionBase ?? cloneProject(history.present);
  return {
    ...history,
    present: cloneProject(next),
    transactionBase: base,
  };
}

export function endTransaction(history: HistoryState): HistoryState {
  if (!history.transactionBase) return history;
  const past = [...history.past, history.transactionBase];
  if (past.length > MAX_HISTORY_STEPS) {
    past.splice(0, past.length - MAX_HISTORY_STEPS);
  }
  return {
    past,
    present: history.present,
    future: [],
    transactionBase: null,
  };
}

export function cancelTransaction(history: HistoryState): HistoryState {
  if (!history.transactionBase) return history;
  return {
    ...history,
    present: history.transactionBase,
    transactionBase: null,
  };
}

export function undoEdit(history: HistoryState): HistoryState {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: cloneProject(previous),
    future: [cloneProject(history.present), ...history.future].slice(
      0,
      MAX_HISTORY_STEPS,
    ),
    transactionBase: null,
  };
}

export function redoEdit(history: HistoryState): HistoryState {
  if (history.future.length === 0) return history;
  const next = history.future[0];
  return {
    past: [...history.past, cloneProject(history.present)].slice(
      -MAX_HISTORY_STEPS,
    ),
    present: cloneProject(next),
    future: history.future.slice(1),
    transactionBase: null,
  };
}
