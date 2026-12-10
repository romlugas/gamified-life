"use client";

import { useCallback, useMemo, useState } from "react";
import { runAction } from "@/client/run-action";
import { t } from "@/i18n/fr";
import { formatNumber } from "@/lib/format";
import type { TaskStage } from "@/lib/task-ui";
import { completeTaskAction, reopenTaskAction, setTaskStageAction } from "@/server/actions/tasks";
import type { TaskDto } from "@/server/services/tasks";
import { ConfirmDialog } from "../ui/ConfirmDialog";

/**
 * Complete / move / reopen of tasks, shared by the Tasks page and the quest and skill details.
 * Leaving "Terminée" always asks first (it takes the reward back): render `reopenDialog` once.
 */
export function useTaskActions(areaNames: Readonly<Record<string, string>>) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reopening, setReopening] = useState<{ task: TaskDto; stage: Exclude<TaskStage, "COMPLETED"> } | null>(null);
  const context = useMemo(() => ({ areaNames }), [areaNames]);

  const complete = useCallback(
    async (task: TaskDto) => {
      setBusyId(task.id);
      try {
        await runAction(completeTaskAction, task.id, { context });
      } finally {
        setBusyId(null);
      }
    },
    [context],
  );

  const move = useCallback(
    async (task: TaskDto, stage: TaskStage) => {
      if (stage === task.stage) return;
      if (stage === "COMPLETED") return complete(task);
      if (task.stage === "COMPLETED") {
        setReopening({ task, stage });
        return;
      }
      setBusyId(task.id);
      try {
        await runAction(setTaskStageAction, { id: task.id, stage }, { context });
      } finally {
        setBusyId(null);
      }
    },
    [complete, context],
  );

  /** The checkbox: completes an open task, asks before reopening a completed one. */
  const toggle = useCallback(
    (task: TaskDto) => (task.stage === "COMPLETED" ? move(task, "ADVANCING") : complete(task)),
    [complete, move],
  );

  async function confirmReopen() {
    if (!reopening) return;
    const { task, stage } = reopening;
    setBusyId(task.id);
    try {
      await runAction(reopenTaskAction, { id: task.id, stage }, { context });
    } finally {
      setBusyId(null);
      setReopening(null);
    }
  }

  const reopenDialog = (
    <ConfirmDialog
      open={reopening !== null}
      title={t("task.reopen.title")}
      message={
        reopening
          ? t("task.reopen.message", {
              exp: formatNumber(reopening.task.reward.exp),
              gold: formatNumber(reopening.task.reward.gold),
            })
          : ""
      }
      confirmLabel={t("task.reopen.confirm")}
      busy={busyId !== null}
      onConfirm={() => void confirmReopen()}
      onCancel={() => setReopening(null)}
    />
  );

  return { busyId, complete, move, toggle, reopenDialog };
}
