import { Bell, Card, Clipboard, File, Grid, Mail, Members, Refresh, Search } from '@wonder-design/icons-react';
import { useCountMotion } from '../motion';
import { releases, statuses } from '../releases';
import type { Release, Status } from '../releases';
import { Avatar, StatusDot } from './Labels';

export const areas = [...new Set(releases.map(item => item.area))].sort();
export const owners = [...new Set(releases.map(item => item.owner))].sort();
const areaIcons: Record<string, typeof File> = {
  Billing: Card,
  Inbox: Mail,
  Notifications: Bell,
  Reporting: File,
  Workspace: Members,
};

export function AreaIcon({ area, size = 16 }: { area: string; size?: 16 | 20 }) {
  const Icon = areaIcons[area] ?? Grid;
  return <Icon size={size} />;
}

export interface Filters {
  search: string;
  status: Status | '';
  owner: string;
  area: string;
  priority: Release['priority'] | '';
}

export const emptyFilters: Filters = { search: '', status: '', owner: '', area: '', priority: '' };

interface SidebarProps {
  filters: Filters;
  counts: Map<Status, number>;
  recent: string[];
  activeId: string | undefined;
  onFilter: (patch: Partial<Filters>) => void;
  onSearch: () => void;
  onReset: () => void;
}

function Count({ value, of }: { value: number; of?: number }) {
  return <span className="count"><span ref={useCountMotion(value)}>{value}</span>{of !== undefined && ` of ${of}`}</span>;
}

export function WorkspaceSidebar({ filters, counts, recent, activeId, onFilter, onSearch, onReset }: SidebarProps) {
  // Drafts are not up for review yet, so they sit outside the progress total.
  const reviewed = counts.get('Approved')! + counts.get('Changes requested')!;
  const reviewable = releases.length - counts.get('Draft')!;

  return (
    <aside className="workspace-sidebar" aria-label="Release navigation">
      <div className="brand-row">
        <a className="brand" href="#/"><img width="24" height="24" src="./desk.svg" alt="" />Release Desk</a>
        <button className="icon-button" type="button" aria-label="Search releases" title="Search releases" onClick={onSearch}>
          <Search size={20} />
        </button>
      </div>
      <div className="sidebar-filters">
        <div className="status-filters" role="group" aria-label="Filter by status">
          <button type="button" className="lu-row" aria-pressed={!filters.status} onClick={() => onFilter({ status: '' })}>
            <Clipboard size={16} />All releases<span className="count">{releases.length}</span>
          </button>
          {statuses.map(status => (
            <button key={status} type="button" className="lu-row" data-status={status}
              aria-pressed={filters.status === status} onClick={() => onFilter({ status })}>
              <StatusDot status={status} />{status}<Count value={counts.get(status)!} />
            </button>
          ))}
        </div>
        <div role="group" aria-label="Filter by owner">
          <p className="nav-caption">Owners</p>
          {owners.map(owner => (
            <button key={owner} type="button" className="lu-row" aria-pressed={filters.owner === owner}
              onClick={() => onFilter({ owner: filters.owner === owner ? '' : owner })}>
              <Avatar name={owner} />{owner}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Filter by product area">
          <p className="nav-caption">Product areas</p>
          {areas.map(area => (
            <button key={area} type="button" className="lu-row" aria-pressed={filters.area === area}
              onClick={() => onFilter({ area: filters.area === area ? '' : area })}>
              <AreaIcon area={area} />{area}
            </button>
          ))}
        </div>
        {recent.length > 0 && (
          <nav aria-label="Recently viewed">
            <p className="nav-caption">Recently viewed</p>
            {recent.map(id => (
              <a key={id} className="lu-row recent" href={`#/releases/${id}`} aria-current={id === activeId ? 'page' : undefined}>
                <span>{releases.find(item => item.id === id)!.title}</span>
              </a>
            ))}
          </nav>
        )}
      </div>
      <div className="sidebar-foot">
        <button type="button" className="lu-row reset" onClick={onReset}><Refresh size={16} />Reset demo data</button>
        <button type="button" className="progress" title={reviewed === reviewable ? 'Show all releases' : 'Show all pending releases'}
          onClick={() => onFilter({ ...emptyFilters, status: reviewed === reviewable ? '' : 'Pending review' })}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6" />
            <circle cx="8" cy="8" r="6" pathLength="100" strokeDasharray={`${(reviewed / reviewable) * 100} 100`} />
          </svg>
          {reviewed === reviewable ? 'All caught up' : 'Reviewed'}<Count value={reviewed} of={reviewable} />
        </button>
      </div>
    </aside>
  );
}
