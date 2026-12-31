import { Search, ChevronRight } from '@wonder-design/icons-react';
import { useRef } from 'react';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { statuses } from '../releases';
import type { Release, Status } from '../releases';
import { DateLabel, Initials, PriorityLabel, StatusLabel } from './Labels';

export type StatusFilter = Status | '';

export interface QueueItem {
  release: Release;
  status: Status;
}

interface ReleaseQueueProps {
  items: QueueItem[];
  search: string;
  filter: StatusFilter;
  onSearch: (search: string) => void;
  onFilter: (filter: StatusFilter) => void;
}

function matchesSearch({ title, id, owner, area, description }: Release, query: string) {
  return [title, id, owner, area, description].join(' ').toLowerCase().includes(query);
}

export function ReleaseQueue({ items, search, filter, onSearch, onFilter }: ReleaseQueueProps) {
  const searchInput = useRef<HTMLInputElement>(null);
  const query = search.trim().toLowerCase();
  const visible = items.filter(({ release, status }) => (
    (filter === '' || status === filter) && matchesSearch(release, query)
  ));
  const filters = [
    { value: '' as const, label: 'All', count: items.length },
    ...statuses.map((status) => ({
      value: status,
      label: status,
      count: items.filter((item) => item.status === status).length,
    })),
  ];

  function clearFilters() {
    onSearch('');
    onFilter('');
    searchInput.current?.focus();
  }

  return (
    <section className="queue lu-card" aria-labelledby="queue-title">
      <div className="queue-heading">
        <h1 id="queue-title" tabIndex={-1}>Release queue</h1>
        <p className="result-count" role="status">
          <span className="sr-only">Showing </span>
          {filter || query ? `${visible.length} of ${items.length} releases` : `${items.length} releases`}
        </p>
      </div>
      <div className="queue-filters">
        <Input
          ref={searchInput}
          className="search"
          fieldClassName="field"
          type="search"
          leadingAddon={<Search size={20} />}
          aria-label="Search releases"
          placeholder="Search title, owner or ID"
          value={search}
          onChange={onSearch}
        />
        <div className="status-filters lu-seg" role="group" aria-label="Filter by status">
          {filters.map(({ value, label, count }) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === value}
              onClick={() => onFilter(value)}
            >
              {label} <span className="count">{count}</span>
            </button>
          ))}
        </div>
        <label className="status-select">
          <span>Status</span>
          <select value={filter} onChange={(event) => onFilter(event.target.value as StatusFilter)}>
            {filters.map(({ value, label, count }) => (
              <option key={label} value={value}>{`${label} (${count})`}</option>
            ))}
          </select>
        </label>
      </div>

      {visible.length > 0 ? (
        <>
          <div className="release-columns lu-meta" aria-hidden="true">
            <span>Release</span>
            <span>Owner &amp; area</span>
            <span>Review date</span>
            <span className="priority-column">Priority</span>
            <span>Status</span>
          </div>
          <ul className="release-list" aria-label="Releases">
            {visible.map(({ release, status }) => (
              <li className="release-row" key={release.id}>
                <div className="release-title">
                  <a href={`#/releases/${release.id}`}>{release.title}</a>{' '}
                  <span className="release-id">{release.id}</span>
                </div>
                <div className="release-status"><StatusLabel status={status} /></div>
                <div className="release-priority"><PriorityLabel priority={release.priority} /></div>
                <p className="release-description">{release.description}</p>
                <div className="release-owner">
                  <Initials name={release.owner} />
                  <span className="sr-only">Owner: </span>{release.owner}
                </div>
                <div className="release-area">
                  <span className="sr-only">Area: </span>{release.area}
                </div>
                <div className="release-date">
                  <span className="release-date-label">Review </span><DateLabel date={release.reviewDate} />
                </div>
                <ChevronRight className="row-arrow" size={16} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="empty">
          <div className="empty-mark" aria-hidden="true"><Search size={24} /></div>
          <h2>No matching releases</h2>
          <p>{describeFilters(search.trim(), filter)}</p>
          <Button variant="secondary" className="button" onClick={clearFilters}>Clear filters</Button>
        </div>
      )}
    </section>
  );
}

function describeFilters(query: string, filter: StatusFilter) {
  if (query && filter) return `No release with the status “${filter}” matches “${query}”.`;
  if (query) return `No release matches “${query}”.`;
  return `No release has the status “${filter}”.`;
}
