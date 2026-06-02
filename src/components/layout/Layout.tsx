import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

interface Props {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Layout({ title, actions, children }: Props) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="page-header">
          <h1>{title}</h1>
          {actions && <div className="page-actions">{actions}</div>}
        </header>
        <div className="page-body">{children}</div>
      </main>
    </div>
  );
}
