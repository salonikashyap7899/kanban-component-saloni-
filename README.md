# KanbanBoard Component — Saloni Kashyap

This repository contains a reusable KanbanBoard React + TypeScript component with Storybook demos, accessibility, keyboard support, simple DnD wiring, and local persistence.

## Live Assignment PDF (reference)
`/mnt/data/ASSIGNMENT - Kanban View.pdf`

## Features implemented
- Reusable Kanban components: `KanbanBoard`, `KanbanColumn`, `KanbanCard`, `TaskModal`
- TypeScript (strict)
- Tailwind CSS ready
- Storybook with required stories:
  - Default, Empty, LargeDataset, Mobile, Interactive
- Local state hook: `useKanbanBoard` (localStorage persistence)
- Drag and drop wires using `@dnd-kit/core` and keyboard move helpers
- Keyboard accessibility (pick with Space, move with arrows, Enter to drop/open)
- Lazy-loaded TaskModal
- Simple performance optimizations (memoization possible to add)

## Install & run
```bash
npm install
# if you haven't installed dnd-kit etc:
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/modifiers uuid
npm run storybook
# kanban-component-saloni-
