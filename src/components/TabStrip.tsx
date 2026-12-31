import { Clipboard, Close, GridLayout, List, Refresh, Sidebar, SidebarRight } from '@wonder-design/icons-react';
import { useTabMotion, useThumbMotion } from '../motion';
import { releases } from '../releases';
import type { Status } from '../releases';
import { StatusDot } from './Labels';
import type { View } from './ReleaseQueue';

interface TabStripProps {
  tabs: string[];
  activeId: string | undefined;
  isQueue: boolean;
  statusOf: (id: string) => Status;
  onClose: (id: string) => void;
  view: View;
  onView: (view: View) => void;
  narrow: boolean;
  collapsed: boolean;
  onToggle: () => void;
  onReset: () => void;
}

export function TabStrip(props: TabStripProps) {
  const { tabs, activeId, isQueue, narrow, collapsed, view, onView } = props;
  // Without the sidebar, the strip carries the brand and the reset action.
  const bare = narrow || collapsed;
  const strip = useTabMotion(tabs);
  const switcher = useThumbMotion(isQueue ? view : '');
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <header className="tabbar">
      {!narrow && (
        <button className="icon-button sidebar-toggle" type="button" aria-label={toggleLabel} title={toggleLabel}
          aria-expanded={!collapsed} onClick={props.onToggle}>
          {collapsed ? <SidebarRight size={20} /> : <Sidebar size={20} />}
        </button>
      )}
      {bare && (
        <a className="brand" href="#/"><img width="24" height="24" src="./desk.svg" alt="" /><span>Release Desk</span></a>
      )}
      <nav className="tabs" aria-label="Open tabs">
        <ul ref={strip}>
          <li className="tab" data-key="queue" data-active={isQueue}>
            <a href="#/" aria-current={isQueue ? 'page' : undefined}><Clipboard size={16} /><span>Releases</span></a>
          </li>
          {tabs.map(id => {
            const release = releases.find(item => item.id === id)!;
            return (
              <li className="tab" key={id} data-key={id} data-active={id === activeId}>
                <a href={`#/releases/${id}`} aria-current={id === activeId ? 'page' : undefined} title={`${release.title} · ${props.statusOf(id)}`}>
                  <StatusDot status={props.statusOf(id)} /><span>{release.title}</span>
                </a>
                <button type="button" aria-label={`Close ${release.title}`} onClick={() => props.onClose(id)}>
                  <Close size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      {isQueue && (
        <div ref={switcher} className="view-switch lu-seg" role="group" aria-label="Queue layout">
          <button type="button" aria-pressed={view === 'Board'} onClick={() => onView('Board')}>
            {view === 'Board' && <i className="thumb" />}
            <GridLayout size={20} /><span>Board</span>
          </button>
          <button type="button" aria-pressed={view === 'List'} onClick={() => onView('List')}>
            {view === 'List' && <i className="thumb" />}
            <List size={20} /><span>List</span>
          </button>
        </div>
      )}
      {bare && (
        <button className="icon-button reset" type="button" aria-label="Reset demo data" title="Reset demo data"
          onClick={props.onReset}>
          <Refresh size={20} />
        </button>
      )}
    </header>
  );
}
