import { useMemo } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { computeAnalytics } from '../utils/analytics';

export function useAnalytics() {
  const { tasks } = useTaskContext();
  const { allUsers } = useAuth();

  return useMemo(
    () => computeAnalytics(tasks, allUsers),
    [tasks, allUsers],
  );
}
