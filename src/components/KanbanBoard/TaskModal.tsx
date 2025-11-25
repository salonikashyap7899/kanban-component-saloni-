// src/components/KanbanBoard/TaskModal.tsx
import React, { useState, useEffect } from "react";
import type { KanbanTask } from "./KanbanBoard.types.js";

interface Props {
  open: boolean;
  task?: KanbanTask | null;
  columns?: { id: string; title: string }[];
  onClose: () => void;
  onSave: (task: KanbanTask | Partial<KanbanTask> & { id?: string }) => void;
  onDelete?: (id: string) => void;
}

export const TaskModal: React.FC<Props> = ({ open, task, columns = [], onClose, onSave, onDelete }) => {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<KanbanTask["priority"]>(task?.priority ?? "medium");
  const [assignee, setAssignee] = useState(task?.assignee ?? "");
  const [status, setStatus] = useState(task?.status ?? (columns[0]?.id ?? "todo"));
  const [dueDate, setDueDate] = useState(task?.dueDate ? task.dueDate.substring(0,10) : "");

  useEffect(() => {
    setTitle(task?.title ?? "");
    setDescription(task?.description ?? "");
    setPriority(task?.priority ?? "medium");
    setAssignee(task?.assignee ?? "");
    setStatus(task?.status ?? (columns[0]?.id ?? "todo"));
    setDueDate(task?.dueDate ? task.dueDate.substring(0,10) : "");
  }, [task, columns]);

  if (!open) return null;

  const handleSave = () => {
    const payload: any = {
      title,
      description,
      priority: priority || undefined,
      assignee,
      status,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
    };
    if (task?.id) onSave({ ...payload, id: task.id });
    else onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" aria-modal="true" role="dialog">
      <div className="bg-white rounded-lg p-4 w-96 max-w-full">
        <h3 className="text-lg font-semibold mb-2">{task ? "Edit Task" : "Create Task"}</h3>

        <label className="block text-xs text-gray-700">Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border rounded mb-2" />

        <label className="block text-xs text-gray-700">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border rounded mb-2" rows={3} />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-700">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as any)} className="w-full p-2 border rounded">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-700">Assignee</label>
            <input value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full p-2 border rounded" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
          <div>
            <label className="block text-xs text-gray-700">Status (Column)</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full p-2 border rounded">
              {columns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-700">Due Date</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full p-2 border rounded" />
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button onClick={handleSave} className="flex-1 bg-blue-600 text-white py-2 rounded">Save</button>
          <button onClick={onClose} className="flex-1 border py-2 rounded">Cancel</button>
          {task?.id && onDelete && <button onClick={() => { onDelete(task.id); onClose(); }} className="text-red-600 px-3">Delete</button>}
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
