function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysAgo(n) {
  return daysFromNow(-n);
}

export function createInitialTasks() {
  return [
    {
      id: 't1',
      title: 'Редизайн onboarding flow',
      description: 'Оновити кроки реєстрації та welcome tour.',
      status: 'inprogress',
      impact: 'critical',
      effort: 'L',
      deadline: daysFromNow(2),
      assigneeId: null,
      blockedBy: [],
      blocks: ['t4'],
      comments: [],
      createdAt: daysAgo(14),
      updatedAt: daysAgo(1),
    },
    {
      id: 't2',
      title: 'API rate limiting',
      description: 'Додати throttling для публічного API.',
      status: 'todo',
      impact: 'high',
      effort: 'M',
      deadline: daysFromNow(7),
      assigneeId: null,
      blockedBy: [],
      blocks: [],
      comments: [],
      createdAt: daysAgo(10),
      updatedAt: daysAgo(5),
    },
  ];
}

export function createEmptyDb() {
  return {
    users: [],
    tasks: createInitialTasks(),
  };
}
