"use client";

import { useCallback, useMemo, useState } from "react";
import { runAction } from "@/client/run-action";
import { executeHabitAction, undoHabitAction } from "@/server/actions/habits";

/** Execute/undo of a habit with one busy id, shared by the dashboard and the Habits page. */
export function useHabitActions(areaNames: Readonly<Record<string, string>>, habitNames: Readonly<Record<string, string>>) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const context = useMemo(() => ({ areaNames, habitNames }), [areaNames, habitNames]);

  const undo = useCallback(
    async (id: string) => {
      setBusyId(id);
      try {
        await runAction(undoHabitAction, id, { context });
      } finally {
        setBusyId(null);
      }
    },
    [context],
  );

  const execute = useCallback(
    async (id: string) => {
      setBusyId(id);
      try {
        await runAction(executeHabitAction, id, { context: { ...context, onUndo: () => void undo(id) } });
      } finally {
        setBusyId(null);
      }
    },
    [context, undo],
  );

  return { busyId, execute, undo };
}
