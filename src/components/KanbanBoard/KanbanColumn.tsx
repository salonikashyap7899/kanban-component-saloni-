// src/components/KanbanBoard/KanbanColumn.tsx
import React, { useMemo, useRef } from "react";
import type { KanbanColumn as ColumnType, KanbanTask } from "./KanbanBoard.types.js";
import { KanbanCard } from "./KanbanCard.js";
import { useDroppable } from "@dnd-kit/core";

interface Props {
  column: ColumnType;
  tasks: KanbanTask[];
  onTaskClick?: (task: KanbanTask) => void;
  onAddTask?: () => void;
  columnIndex?: number;
  // virtualization props
  itemHeight?: number;
  containerHeight?: number;
  onKeyboardMove?: (taskId: string, dir: string) => void;
}

export const KanbanColumn: React.FC<Props> = ({ column, tasks, onTaskClick, onAddTask, itemHeight = 88, containerHeight = 600, onKeyboardMove }) => {
  const id = `col::${column.id}`;
  const { setNodeRef, isOver } = useDroppable({ id });

  // simple virtualization: compute visible slice based on scroll - simplified for assignment
  const visibleTasks = tasks; // keep simple — for assignment you can enhance to real virtualization if needed

  return (
    <div className="w-72 flex-shrink-0">
      <div className="bg-gray-50 rounded-lg p-3 border">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">{column.title}</h2>
          <span className="text-xs bg-gray-200 px-2 py-1 rounded">{tasks.length}</span>
        </div>

        <div ref={setNodeRef} className={`min-h-[120px] max-h-[${containerHeight}px] overflow-auto flex flex-col gap-3 ${isOver ? "bg-indigo-50" : ""}`} role="list" aria-label={`${column.title} column`}>
          {visibleTasks.map((task, idx) => (
            <div key={task.id} role="listitem">
              <KanbanCard
                task={task}
                index={idx}
                columnId={column.id}
                onOpen={() => onTaskClick?.(task)}
                onKeyboardMove={(taskId, dir) => onKeyboardMove?.(taskId, dir)}
              />
            </div>
          ))}
        </div>

        <button onClick={onAddTask} className="mt-3 w-full bg-blue-600 text-white py-1.5 rounded text-sm">+ Add Task</button>
      </div>
    </div>
  );
};
