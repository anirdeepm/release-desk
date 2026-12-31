import { Bell, Card, Clipboard, File, Grid, Mail, Members, Refresh, Search, Sidebar, SidebarRight } from '@wonder-design/icons-react';
import type { RefObject } from 'react';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { releases, statuses } from '../releases';
import type { Release, Status } from '../releases';
import { StatusIcon } from './Labels';

export const areas = [...new Set(releases.map(item => item.area))].sort();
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
  area: string;
  priority: Release['priority'] | '';
}

export const emptyFilters: Filters = { search: '', status: '', area: '', priority: '' };

interface SidebarProps {
  filters: Filters;
  counts: Map<Status, number>;
  onFilter: (patch: Partial<Filters>) => void;
  onReset: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
  collapsed: boolean;
  onToggle: () => void;
}

export function WorkspaceSidebar({ filters, counts, onFilter, onReset, searchRef, collapsed, onToggle }: SidebarProps) {
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  return (
    <aside className="workspace-sidebar" aria-label="Release navigation">
      <div className="brand-row">
        <a className="brand" href="#/"><img width="28" height="28" src="./desk.svg" alt="" />Release Desk</a>
        <button className="sidebar-toggle" type="button" aria-label={toggleLabel} title={toggleLabel}
          aria-expanded={!collapsed} aria-controls="sidebar-filters" onClick={onToggle}>
          {collapsed ? <SidebarRight size={20} /> : <Sidebar size={20} />}
        </button>
      </div>
      <Input
        ref={searchRef}
        className="search"
        fieldClassName="field"
        type="search"
        leadingAddon={<Search size={20} />}
        aria-label="Search releases"
        placeholder="Search releases"
        value={filters.search}
        onChange={search => onFilter({ search })}
      />
      <div className="sidebar-filters" id="sidebar-filters">
        <div className="status-filters" role="group" aria-label="Filter by status">
          <p className="nav-caption">Releases</p>
          <button type="button" className="lu-row" aria-pressed={!filters.status} onClick={() => onFilter({ status: '' })}>
            <Clipboard size={20} />All releases<span className="count">{releases.length}</span>
          </button>
          {statuses.map(status => (
            <button key={status} type="button" className="lu-row" aria-pressed={filters.status === status}
              onClick={() => onFilter({ status })}>
              <StatusIcon status={status} size={20} />{status}<span className="count">{counts.get(status)}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Filter by product area">
          <p className="nav-caption">Product areas</p>
          {areas.map(area => (
            <button key={area} type="button" className="lu-row" aria-pressed={filters.area === area}
              onClick={() => onFilter({ area: filters.area === area ? '' : area })}>
              <AreaIcon area={area} size={20} />{area}
            </button>
          ))}
        </div>
      </div>
      <Button variant="secondary" className="reset" onClick={onReset}><Refresh size={20} />Reset demo data</Button>
    </aside>
  );
}
