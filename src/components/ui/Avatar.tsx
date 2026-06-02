import { getUserById } from '../../data/users';

interface Props {
  userId: string | null;
  size?: 'sm' | 'md';
}

export function Avatar({ userId, size = 'sm' }: Props) {
  const user = getUserById(userId);
  if (!user) {
    return <span className={`avatar avatar-${size} avatar-unassigned`}>?</span>;
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ backgroundColor: user.avatarColor }}
      title={user.name}
    >
      {initials}
    </span>
  );
}
