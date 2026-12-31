import type { Release, Status } from '../releases';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>;
}

export function StatusLabel({ status }: { status: Status }) {
  return <span className="status" data-status={status}>{status}</span>;
}

export function Initials({ name }: { name: string }) {
  return <span className="initials" data-self={name === 'You' || undefined} aria-hidden="true">{name.split(' ').map(part => part[0]).join('')}</span>;
}

export function PriorityLabel({ priority }: { priority: Release['priority'] }) {
  return <span className="priority" data-priority={priority}>{priority} priority</span>;
}
