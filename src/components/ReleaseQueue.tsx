import { useState } from 'react';
import type { RefObject } from 'react';
import { Adjust, ArrowUp, ChevronDown, ChevronRight, CircleCheckFilled, Search } from '@wonder-design/icons-react';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { useQueueMotion } from '../motion';
import { statuses } from '../releases';
import type { Release, Status } from '../releases';
import { Avatar, DateLabel, PriorityLabel, StatusDot, StatusLabel } from './Labels';
import { areas, owners, AreaIcon } from './WorkspaceSidebar';
import type { Filters } from './WorkspaceSidebar';
import { ViewSwitch } from './ViewSwitch';
import type { View } from './ViewSwitch';

export type Sort = 'Review date' | 'Priority' | 'Title';

interface QueueItem {
  release: Release;
  status: Status;
}

interface ReleaseQueueProps {
  items: QueueItem[];
  counts: Map<Status, number>;
  filters: Filters;
  onFilter: (patch: Partial<Filters>) => void;
  onClear: () => void;
  view: View;
  onView: (view: View) => void;
  /** Small screens keep the layout switch in the top bar and put search first. */
  narrow: boolean;
  searchRef: RefObject<HTMLInputElement | null>;
  sort: Sort;
  onSort: (sort: Sort) => void;
}

const priorities = ['High', 'Medium', 'Low'] as const;

function compare(a: Release, b: Release, sort: Sort) {
  if (sort === 'Priority') return priorities.indexOf(a.priority) - priorities.indexOf(b.priority);
  if (sort === 'Title') return a.title.localeCompare(b.title);
  return a.reviewDate.localeCompare(b.reviewDate);
}

export function filterQueue(items: QueueItem[], filters: Filters, sort: Sort) {
  const { status, owner, area, priority } = filters;
  const query = filters.search.trim().toLowerCase();
  return items.filter(item => {
    const release = item.release;
    if (status && item.status !== status) return false;
    if (owner && release.owner !== owner) return false;
    if (area && release.area !== area) return false;
    if (priority && release.priority !== priority) return false;
    const text = [release.title, release.id, release.owner, release.area, release.description];
    return text.join(' ').toLowerCase().includes(query);
  }).sort((a, b) => compare(a.release, b.release, sort));
}

export function ReleaseQueue({ items, counts, filters, onFilter, onClear, view, onView, narrow, searchRef, sort, onSort }: ReleaseQueueProps) {
  const [showOptions, setShowOptions] = useState(false);
  const { status, owner, area, priority } = filters;
  const optionCount = [owner, area, priority].filter(Boolean).length;
  const query = filters.search.trim().toLowerCase();
  const narrowed = Boolean(owner || area || query || priority);
  const visible = filterQueue(items, filters, sort);
  const queue = useQueueMotion(visible.map(item => item.release.id + item.status).join(), view, query);
  const caughtUp = status === 'Pending review' && counts.get(status) === 0 && !narrowed;

  const searchField = (
    <Input
      key="search"
      ref={searchRef}
      className="search"
      fieldClassName="field"
      type="search"
      leadingAddon={<Search size={20} />}
      aria-label="Search releases"
      placeholder="Search by title, ID, owner…"
      value={filters.search}
      onChange={search => onFilter({ search })}
    />
  );
  const filterMenus = (
    <div key="filters" className="queue-filters" data-expanded={showOptions}>
      <label className="picker compact-filter" data-label={status ? `${status} (${counts.get(status)})` : `All releases (${items.length})`}>
        <select aria-label="Status" value={status} onChange={e => onFilter({ status: e.target.value as Filters['status'] })}>
          <option value="">All releases ({items.length})</option>
          {statuses.map(value => <option key={value} value={value}>{value} ({counts.get(value)})</option>)}
        </select>
        <ChevronDown size={16} />
      </label>
      <button type="button" className="options-toggle" aria-expanded={showOptions}
        title="Filters and sorting" aria-controls="queue-options" onClick={() => setShowOptions(!showOptions)}>
        <Adjust size={20} />Filters{optionCount > 0 && <span className="count">{optionCount}</span>}
      </button>
      <div id="queue-options" className="queue-options">
        <label className="picker compact-filter" data-label={owner || 'All owners'}>
          <select aria-label="Owner" value={owner} onChange={e => onFilter({ owner: e.target.value })}>
            <option value="">All owners</option>
            {owners.map(value => <option key={value}>{value}</option>)}
          </select>
          <ChevronDown size={16} />
        </label>
        <label className="picker compact-filter" data-label={area || 'All areas'}>
          <select aria-label="Product area" value={area} onChange={e => onFilter({ area: e.target.value })}>
            <option value="">All areas</option>
            {areas.map(value => <option key={value}>{value}</option>)}
          </select>
          <ChevronDown size={16} />
        </label>
        <label className="picker" data-label={priority ? `${priority} priority` : 'All priorities'}>
          <Adjust size={20} />
          <select aria-label="Filter by priority" value={priority}
            onChange={e => onFilter({ priority: e.target.value as Filters['priority'] })}>
            <option value="">All priorities</option>
            {priorities.map(value => <option key={value} value={value}>{value} priority</option>)}
          </select>
          <ChevronDown size={16} />
        </label>
        <label className="picker sort-picker" data-label={sort}>
          <ArrowUp size={20} />
          <select aria-label="Sort releases by" title="Sort releases by" value={sort} onChange={e => onSort(e.target.value as Sort)}>
            <option>Review date</option>
            <option>Priority</option>
            <option>Title</option>
          </select>
          <ChevronDown size={16} />
        </label>
      </div>
    </div>
  );

  return (
    <section ref={queue} className="queue" aria-labelledby="queue-title">
      <div className="queue-toolbar">
        {narrow ? [searchField, filterMenus] : [filterMenus, searchField]}
        {!narrow && <ViewSwitch view={view} onView={onView} />}
      </div>

      <div className="queue-heading">
        <h1 id="queue-title" tabIndex={-1}>Review queue</h1>
        <p className="result-count" role="status">
          <span className="sr-only">Showing </span>
          {narrowed || status ? visible.length + ' of ' + items.length : items.length}
          <span className="sr-only"> releases</span>
        </p>
        {(narrowed || status) && visible.length > 0 && (
          <button className="clear-filters" type="button" aria-label="Clear filters" onClick={onClear}>Clear</button>
        )}
      </div>

      {!visible.length ? (
        <div className="empty">
          <div className="empty-mark" aria-hidden="true">{caughtUp ? <CircleCheckFilled size={24} /> : <Search size={24} />}</div>
          <h2>{caughtUp ? 'All caught up' : 'No matching releases'}</h2>
          <p>{caughtUp ? 'No releases are waiting for review.' : query ? 'No releases match “' + filters.search.trim() + '”.' : 'No releases match these filters.'}</p>
          <Button variant="secondary" className="button" onClick={onClear}>{caughtUp ? 'Show all releases' : 'Clear filters'}</Button>
        </div>
      ) : view === 'Board' ? (
        <ReleaseBoard items={visible} status={status} narrowed={narrowed} onFilter={onFilter} />
      ) : (
        <ReleaseList items={visible} />
      )}
    </section>
  );
}

interface BoardProps {
  items: QueueItem[];
  status: Filters['status'];
  narrowed: boolean;
  onFilter: ReleaseQueueProps['onFilter'];
}

function ReleaseBoard({ items, status, narrowed, onFilter }: BoardProps) {
  const columns = statuses.map(value => ({
    value,
    entries: items.filter(item => item.status === value),
  })).filter(({ entries }) => (!narrowed && !status) || entries.length);

  return (
    <div className="board">
      {columns.map(({ value, entries }) => (
        <section className="lane" data-pending={value === 'Pending review' && entries.length > 0} key={value} aria-label={value}>
          <h2>
            <button type="button" aria-pressed={status === value} data-status={value}
              onClick={() => onFilter({ status: status === value ? '' : value })}>
              <StatusDot status={value} />
              {value}
              <span className="count">{entries.length}</span>
            </button>
          </h2>
          {entries.length ? (
            <ul className="cards">
              {entries.map(({ release }) => (
                <li className="release-card" key={release.id} data-key={release.id} data-status={value}>
                  <div className="card-line">
                    <span className="release-id">{release.id}</span>
                    <PriorityLabel priority={release.priority} />
                  </div>
                  <div className="release-title">
                    <a href={`#/releases/${release.id}`}>{release.title}</a>
                  </div>
                  <p className="release-description">{release.description}</p>
                  <div className="card-owner">
                    <Avatar name={release.owner} />
                    <span className="sr-only">Owner: </span>{release.owner}
                  </div>
                  <div className="card-line card-foot">
                    <span><AreaIcon area={release.area} />{release.area}</span>
                    <span><span className="sr-only">Review date: </span><DateLabel date={release.reviewDate} /></span>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="no-cards">{value === 'Pending review' ? 'All caught up' : 'No releases'}</p>}
        </section>
      ))}
    </div>
  );
}

function ReleaseList({ items }: { items: QueueItem[] }) {
  return (
    <>
      <div className="release-columns lu-meta" aria-hidden="true">
        <span>Release</span>
        <span>Owner &amp; area</span>
        <span>Review date</span>
        <span className="priority-column">Priority</span>
        <span>Status</span>
      </div>
      <ul className="release-list" aria-label="Releases">
        {items.map(({ release, status }) => (
          <li className="release-row" key={release.id} data-key={release.id} data-status={status}>
            <div className="release-title">
              <a href={`#/releases/${release.id}`}>{release.title}</a>{' '}
              <span className="release-id">{release.id}</span>
            </div>
            <div className="release-status"><StatusLabel status={status} /></div>
            <div className="release-priority"><PriorityLabel priority={release.priority} /></div>
            <p className="release-description">{release.description}</p>
            <div className="release-person">
              <div className="release-owner">
                <Avatar name={release.owner} />
                <span className="sr-only">Owner: </span>{release.owner}
              </div>
              <div className="release-area">
                <span className="sr-only">Area: </span>{release.area}
              </div>
            </div>
            <div className="release-date">
              <span className="release-date-label">Review </span><DateLabel date={release.reviewDate} />
            </div>
            <ChevronRight className="row-arrow" size={16} />
          </li>
        ))}
      </ul>
    </>
  );
}
