// src/components/KanbanBoard/KanbanBoard.tsx
import React, { Suspense, useCallback, useMemo } from "react";
import type { KanbanViewProps } from "./KanbanBoard.types.js";
import { KanbanColumn } from "./KanbanColumn.js";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { useKanbanDnd } from "../hooks/useDragAndDrop.js";
import { useKanbanBoard } from "../hooks/useKanbanBoards.js";

// lazy TaskModal to keep bundle small
const TaskModal = React.lazy(() => import("./TaskModal.js").then(m => ({ default: m.TaskModal })));

export const KanbanBoard: React.FC<KanbanViewProps> = (props) => {
  // Use internal hook (persisted). If parent passed columns/tasks, initialize from them.
  const initial = props.columns && props.tasks ? { columns: props.columns, tasks: props.tasks } : undefined;
  const { columns, tasks, addTask, updateTask, deleteTask, moveTask } = useKanbanBoard(initial);

  // helper: find column & index for a task id
  const findTaskPosition = useCallback((id: string) => {
    for (const col of columns) {
      const idx = col.taskIds.indexOf(id);
      if (idx >= 0) return { columnId: col.id, index: idx };
    }
    return null;
  }, [columns]);

  const handleDndEnd = useCallback(({ id, from, to, toIndex }: { id: string; from: string; to: string; toIndex: number | undefined }) => {
    // `to` will be droppable id like "col::<colId>" or if you encode index differently then parse accordingly
    // For simplicity we treat `to` as `col::<colId>`
    let toColumn = String(to).replace(/^col::/, "");
    const pos = findTaskPosition(id);
    const fromColumn = pos?.columnId ?? "";
    const destIndex = typeof toIndex === "number" && toIndex >= 0 ? toIndex : 0;
    if (fromColumn && toColumn) {
      moveTask(id, fromColumn, toColumn, destIndex);
    }
  }, [findTaskPosition, moveTask]);

  // DnD hook wiring
  const { sensors, onDragStart, onDragEnd, activeId } = useKanbanDnd(handleDndEnd as any);

  const handleAdd = (colId: string) => addTask(colId, { title: "New Task" });

  const handleKeyboardMove = (taskId: string, dir: string) => {
    // simple keyboard move: up/down reorder in same column; left/right move to prev/next column top
    const pos = findTaskPosition(taskId);
    if (!pos) return;
    const colIdx = columns.findIndex((c: any) => c.id === pos.columnId);
    if (dir === "up") {
      const newIndex = Math.max(0, pos.index - 1);
      moveTask(taskId, pos.columnId, pos.columnId, newIndex);
    } else if (dir === "down") {
      const newIndex = pos.index + 1;
      moveTask(taskId, pos.columnId, pos.columnId, newIndex);
    } else if (dir === "left" && colIdx > 0) {
      const target = columns[colIdx - 1]?.id;
      if (target) moveTask(taskId, pos.columnId, target, 0);
    } else if (dir === "right" && colIdx < columns.length - 1) {
      const target = columns[colIdx + 1]?.id;
      if (target) moveTask(taskId, pos.columnId, target, 0);
    }
  };

  return (
    <div className="p-4">
      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto">
          {columns.map((col: any) => {
            const colTasks = col.taskIds.map((id: any) => tasks[id]).filter(Boolean);
            return (
              <KanbanColumn
                key={col.id}
                column={col}
                tasks={colTasks}
                onAddTask={() => handleAdd(col.id)}
                onTaskClick={(t) => {
                  // open modal - for simplicity we call updateTask title (you can hook modal state)
                  updateTask?.(t.id, { title: t.title });
                }}
                onKeyboardMove={(taskId, dir) => handleKeyboardMove(taskId, dir)}
              />
            );
          })}
        </div>

        {/* optional drag overlay (simple) */}
        <DragOverlay>
          {activeId ? (
            <div className="p-3 bg-white rounded shadow">Dragging</div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Lazy modal placeholder (demo). You can wire modal state and pass selected task */}
      <Suspense fallback={null}>
        {/* <TaskModal open={open} onClose={() => setOpen(false)}>...</TaskModal> */}
      </Suspense>
    </div>
  );
};
