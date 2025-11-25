// src/components/KanbanBoard/KanbanBoard.stories.tsx
import type { Meta, StoryObj } from "@storybook/react";
import { KanbanBoard } from "./KanbanBoard.js";
import type { KanbanColumn, KanbanTask } from "./KanbanBoard.types.js";

const meta: Meta<typeof KanbanBoard> = {
  title: "Components/KanbanBoard",
  component: KanbanBoard,
};
export default meta;
type Story = StoryObj<typeof KanbanBoard>;

const sampleTasks: Record<string, KanbanTask> = {};
for (let i = 1; i <= 8; i++) {
  sampleTasks[`t${i}`] = {
    id: `t${i}`,
    title: `Task ${i}`,
    description: `Description for task ${i}`,
    status: i <= 3 ? "todo" : i <= 6 ? "in-progress" : "done",
    priority: i % 3 === 0 ? "high" : "medium",
    createdAt: new Date().toISOString(),
  };
}

const sampleColumns: KanbanColumn[] = [
  { id: "todo", title: "To Do", color: "blue", taskIds: ["t1", "t2", "t3"] },
  { id: "in-progress", title: "In Progress", color: "yellow", taskIds: ["t4", "t5", "t6"] },
  { id: "done", title: "Done", color: "green", taskIds: ["t7", "t8"] },
];

export const Default: Story = { args: { columns: sampleColumns, tasks: sampleTasks } };

export const Empty: Story = { args: { columns: sampleColumns.map(c => ({ ...c, taskIds: [] })), tasks: {} } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "iphone12" } },
  args: { columns: sampleColumns, tasks: sampleTasks },
};

export const LargeDataset: Story = {
  args: (() => {
    const tasks: Record<string, KanbanTask> = {};
    const columns: KanbanColumn[] = [
      { id: "todo", title: "To Do", color: "blue", taskIds: [] },
      { id: "in-progress", title: "In Progress", color: "yellow", taskIds: [] },
      { id: "done", title: "Done", color: "green", taskIds: [] },
    ];
    for (let i = 1; i <= 120; i++) {
      const id = `big-${i}`;
      const col = i % 3 === 0 ? "done" : i % 3 === 1 ? "todo" : "in-progress";
      tasks[id] = { id, title: `Big Task ${i}`, status: col, createdAt: new Date().toISOString() };
      const colItem = columns.find(c => c.id === col)!;
      colItem.taskIds.push(id);
    }
    return { columns, tasks };
  })(),
};

export const Interactive: Story = {
  args: { columns: sampleColumns, tasks: sampleTasks },
  parameters: { controls: { expanded: true } },
};
