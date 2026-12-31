import { CircleCheckFilled, ClockBadge, Comment, Pencil } from '@wonder-design/icons-react';
import type { Release, Status } from '../releases';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>;
}

const states = {
  'Pending review': { icon: ClockBadge, tint: 'yellow' },
  Approved: { icon: CircleCheckFilled, tint: 'green' },
  Draft: { icon: Pencil, tint: 'violet' },
  'Changes requested': { icon: Comment, tint: 'red' },
} satisfies Record<Status, { icon: typeof CircleCheckFilled; tint: string }>;

export function StatusIcon({ status, size = 16 }: { status: Status; size?: 16 | 20 }) {
  const Icon = states[status].icon;
  return <Icon className="status-icon" data-status={status} size={size} />;
}

export function StatusLabel({ status }: { status: Status }) {
  const { icon: Icon, tint } = states[status];
  return <span className={`status lu-tag ${tint}`}><Icon size={16} />{status}</span>;
}

// Stable across filtering, sorting and the review history.
const avatarTones = ['violet', 'sky', 'yellow', 'pink', 'green', 'orange', 'blue'];

export function Initials({ name }: { name: string }) {
  let index = 0;
  for (const char of name) index = (index * 5 + char.charCodeAt(0)) % avatarTones.length;
  return (
    <span className="initials" data-tone={name === 'You' ? 'self' : avatarTones[index]} aria-hidden="true">
      {name.split(' ').map(part => part[0]).join('')}
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: Release['priority'] }) {
  return (
    <span className="priority" data-priority={priority}>
      <span aria-hidden="true" className="priority-meter"><i /><i /><i /></span>
      {priority}<span className="priority-suffix"> priority</span>
    </span>
  );
}
