// src/hooks/useDragAndDrop.ts
import { useState, useMemo, useCallback } from "react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCenter,
  MeasuringStrategy,
} from "@dnd-kit/core";
import type { UniqueIdentifier, DragStartEvent, DragEndEvent } from "@dnd-kit/core";

export function useKanbanDnd(onDragEndCallback: (args: { id: UniqueIdentifier; from: string; to: string; toIndex: number }) => void) {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {})
  );

  const onDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id);
  }, []);

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveId(null);
      const active = event.active;
      const over = event.over;
      if (!over || !active) return;
      const activeId = active.id as string;
      // We’ll encode column info in droppable ids like `${columnId}::${index}` or `${columnId}`
      // Expect caller to parse and handle move.
      const overId = over.id as string;
      // parse
      // format from: "col:{colId}:id:{taskId}" or over: "col:{colId}:index:{idx}"
      // caller will implement robust parsing; here we pass both strings back
      onDragEndCallback({ id: activeId, from: String(active.data?.current?.from ?? ""), to: overId, toIndex: -1 });
    },
    [onDragEndCallback]
  );

  return {
    sensors,
    activeId,
    onDragStart,
    onDragEnd,
  };
}
