// src/components/KanbanBoard/KanbanCard.tsx
import React, { useRef, useState, useEffect } from "react";
import type { KanbanTask } from "./KanbanBoard.types.js";
import clsx from "clsx";

interface Props {
  task: KanbanTask;
  index: number;
  columnId: string;
  onOpen?: (t: KanbanTask) => void;
  // optional DnD props
  draggable?: boolean;
  onKeyboardMove?: (taskId: string, direction: "left"|"right"|"up"|"down") => void;
}

export const KanbanCard: React.FC<Props> = ({ task, onOpen, index, columnId, draggable = true, onKeyboardMove }) => {
  const [isPicked, setPicked] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPicked && ref.current) ref.current.focus();
  }, [isPicked]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      setPicked((p) => !p); // toggle pick up
    } else if (isPicked && (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      const dir = e.key === "ArrowUp" ? "up" : e.key === "ArrowDown" ? "down" : e.key === "ArrowLeft" ? "left" : "right";
      onKeyboardMove?.(task.id, dir);
    } else if (e.key === "Enter") {
      // drop OR open
      if (isPicked) {
        setPicked(false);
      } else {
        onOpen?.(task);
      }
    }
  };

  const overdue = task.dueDate ? new Date(task.dueDate) < new Date() : false;
  const priorityColor = {
    low: "bg-green-500",
    medium: "bg-yellow-500",
    high: "bg-orange-500",
    urgent: "bg-red-600",
  }[task.priority ?? "medium"] as string;

  return (
    <div
      ref={ref}
      role="button"
      aria-roledescription="kanban card"
      aria-label={`${task.title}. Priority ${task.priority ?? "medium"}. Press space to pick up.`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={clsx(
        "bg-white p-3 rounded-lg shadow-sm border cursor-grab transition",
        isPicked && "ring-2 ring-indigo-400 scale-105"
      )}
    >
      <div className="flex justify-between">
        <h4 className="font-medium text-sm line-clamp-2">{task.title}</h4>
        {task.priority && <span className={`text-[10px] px-2 py-0.5 text-white rounded ${priorityColor}`}>{task.priority}</span>}
      </div>

      {task.description && <p className="text-xs text-gray-600 mt-1 line-clamp-2">{task.description}</p>}

      <div className="flex justify-between items-center mt-2">
        <div className="flex gap-1 items-center">
          {task.tags?.slice(0,3).map((t: string) => (<span key={t} className="text-xs bg-neutral-100 px-2 py-0.5 rounded">{t}</span>))}
        </div>
        {task.dueDate && <div className={`text-xs ${overdue ? "text-red-600" : "text-gray-500"}`}>Due {new Date(task.dueDate).toLocaleDateString()}</div>}
      </div>
    </div>
  );
};
