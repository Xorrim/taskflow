import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { BacklogTable } from '../components/backlog/BacklogTable';
import { TaskForm } from '../components/tasks/TaskForm';
import { useTaskContext } from '../context/TaskContext';

export function BacklogPage() {
  const { createTask } = useTaskContext();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <Layout
      title="Беклог"
      actions={
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreate(true)}
        >
          <Plus size={16} /> Нова задача
        </button>
      }
    >
      <BacklogTable />

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Нова задача</h2>
            <TaskForm
              onSubmit={(input) => {
                createTask(input);
                setShowCreate(false);
              }}
              onCancel={() => setShowCreate(false)}
            />
          </div>
        </div>
      )}
    </Layout>
  );
}
