import type { PriorityLabel } from '../../types/task';
import { PRIORITY_LABELS } from '../../utils/labels';

const STYLES: Record<PriorityLabel, string> = {
  low: 'badge-priority badge-low',
  medium: 'badge-priority badge-medium',
  high: 'badge-priority badge-high',
  critical: 'badge-priority badge-critical',
};

interface Props {
  label: PriorityLabel;
  score?: number;
}

export function PriorityBadge({ label, score }: Props) {
  return (
    <span className={STYLES[label]}>
      {PRIORITY_LABELS[label]}
      {score !== undefined && <span className="badge-score">{score}</span>}
    </span>
  );
}
