// src/hooks/useKanbanBoard.ts
import { useEffect, useState, useCallback } from "react";
import type { KanbanTask, KanbanColumn } from "../KanbanBoard/KanbanBoard.types.js";
import { v4 as uuidv4 } from "uuid";

const LS_KEY = "kanban_board_v1";

export interface KanbanState {
  columns: KanbanColumn[];
  tasks: Record<string, KanbanTask>;
}

export function useKanbanBoard(initial?: KanbanState) {
  const [state, setState] = useState<KanbanState>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw) as KanbanState;
    } catch (e) {}
    return (
      initial ?? {
        columns: [
          { id: "todo", title: "To Do", color: "blue", taskIds: [] },
          { id: "in-progress", title: "In Progress", color: "yellow", taskIds: [] },
          { id: "done", title: "Done", color: "green", taskIds: [] },
        ],
        tasks: {},
      }
    );
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore
    }
  }, [state]);

  const addTask = useCallback((columnId: string, partial?: Partial<KanbanTask>) => {
    const id = uuidv4();
    const task: KanbanTask = {
      id,
      title: partial?.title ?? "New task",
      description: partial?.description ?? "",
      status: columnId,
      priority: partial?.priority ?? "medium",
      assignee: partial?.assignee,
      tags: partial?.tags ?? [],
      createdAt: new Date().toISOString(),
      dueDate: partial?.dueDate,
    };
    setState((s) => {
      const tasks = { ...s.tasks, [id]: task };
      const columns = s.columns.map((c) => (c.id === columnId ? { ...c, taskIds: [id, ...c.taskIds] } : c));
      return { tasks, columns };
    });
    return id;
  }, []);

  const updateTask = useCallback((taskId: string, updates: Partial<KanbanTask>) => {
    setState((s) => {
      const task = s.tasks[taskId];
      if (!task) return s;
      const newTask = { ...task, ...updates };
      // if status changed, move id between columns
      let columns = s.columns;
      if (updates.status && updates.status !== task.status) {
        columns = s.columns.map((c) => {
          if (c.id === task.status) return { ...c, taskIds: c.taskIds.filter((id) => id !== taskId) };
          if (c.id === updates.status) return { ...c, taskIds: [taskId, ...c.taskIds] };
          return c;
        });
      }
      return { ...s, tasks: { ...s.tasks, [taskId]: newTask }, columns };
    });
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((s) => {
      const { [taskId]: removed, ...rest } = s.tasks;
      const columns = s.columns.map((c) => ({ ...c, taskIds: c.taskIds.filter((id) => id !== taskId) }));
      return { tasks: rest, columns };
    });
  }, []);

  const moveTask = useCallback((taskId: string, fromColumn: string, toColumn: string, toIndex: number) => {
    setState((s) => {
      if (!s.tasks[taskId]) return s;
      const columns = s.columns.map((c) => {
        if (c.id === fromColumn) return { ...c, taskIds: c.taskIds.filter((id) => id !== taskId) };
        if (c.id === toColumn) {
          const copy = [...c.taskIds];
          const idx = Math.max(0, Math.min(copy.length, toIndex));
          copy.splice(idx, 0, taskId);
          return { ...c, taskIds: copy };
        }
        return c;
      });
      const tasks = { ...s.tasks, [taskId]: { ...s.tasks[taskId], status: toColumn } };
      return { tasks, columns };
    });
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(LS_KEY);
    window.location.reload();
  }, []);

  return {
    ...state,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    reset,
    setRawState: setState,
  };
}
