import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import type { Task, TaskStatus } from '../../types/task';
import { useTasks } from '../../hooks/useTasks';
import { STATUS_ORDER } from '../../utils/taskHelpers';
import { TaskCard } from './TaskCard';
import { KanbanColumn } from './KanbanColumn';
import { TaskModal } from '../tasks/TaskModal';

export function KanbanBoard() {
  const { tasksByStatus, moveTask, tasksWithPriority } = useTasks();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const activeItem = tasksWithPriority.find((i) => i.task.id === activeId);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = String(active.id);
    const newStatus = over.id as TaskStatus;
    const task = tasksWithPriority.find((i) => i.task.id === taskId)?.task;
    if (task && task.status !== newStatus) {
      moveTask(taskId, newStatus);
    }
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {STATUS_ORDER.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              items={tasksByStatus[status]}
              onTaskClick={setSelectedTask}
            />
          ))}
        </div>
        <DragOverlay>
          {activeItem ? (
            <TaskCard
              task={activeItem.task}
              priority={activeItem.priority}
              blocked={activeItem.blocked}
              onClick={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </>
  );
}
