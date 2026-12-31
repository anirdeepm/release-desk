import { useState } from 'react';
import type { Release, Status } from '../releases';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>;
}

const tints: Record<Status, string> = {
  'Pending review': 'yellow',
  Approved: 'green',
  Draft: 'violet',
  'Changes requested': 'red',
};

// Always shown beside the status name, or beside a title that carries it.
export function StatusDot({ status }: { status: Status }) {
  return <i className="status-dot" data-status={status} aria-hidden="true" />;
}

export function StatusLabel({ status }: { status: Status }) {
  return <span className={`status lu-tag ${tints[status]}`}><StatusDot status={status} />{status}</span>;
}

// Memoji-style faces come from the Tapback API (https://github.com/Wimell/Tapback-Memojis).
// The artwork is Apple's, so it is loaded at runtime and never copied into this repository.
// Each seed was picked for the face it returns; `color` sets the backdrop.
const faces: Record<string, string> = {
  'Ellis Reed': 'ellis-reed-10.webp?color=7',
  'Jonah Park': 'jonah-park-27.webp?color=4',
  'Mara Voss': 'mara-voss-15.webp?color=10',
  'Noah Finch': 'noah-finch-36.webp?color=2',
  'Priya Hale': 'priya-hale-30.webp?color=3',
  'Tess Lin': 'tess-lin-9.webp?color=1',
};

export function Avatar({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);
  if (faces[name] && !failed) {
    return (
      <span className="avatar">
        <img src={`https://tapback.co/api/avatar/${faces[name]}`} alt=""
          referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      </span>
    );
  }
  return (
    <span className="avatar initials" data-self={name === 'You' || undefined} aria-hidden="true">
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
