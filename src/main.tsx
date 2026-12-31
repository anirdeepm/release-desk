import { createRoot } from 'react-dom/client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { emptyFilters, WorkspaceSidebar } from './components/WorkspaceSidebar';
import type { Filters } from './components/WorkspaceSidebar';
import { TabStrip } from './components/TabStrip';
import { ReleaseDetail } from './components/ReleaseDetail';
import { filterQueue, ReleaseQueue } from './components/ReleaseQueue';
import type { Sort } from './components/ReleaseQueue';
import type { View } from './components/ViewSwitch';
import { releases, statuses } from './releases';
import { currentStatus, resetReviews, useReviews } from './reviews';
import { markReviewed, useViewTransition } from './motion';
import { useVisited } from './visited';
import './styles.css';

function useRoute() {
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return route;
}

const compactLayout = window.matchMedia('(max-width: 1100px)');

function App() {
  const route = useRoute();
  const reviews = useReviews();
  const [filters, setFilters] = useState(emptyFilters);
  const [view, setView] = useState<View>('Board');
  const [sort, setSort] = useState<Sort>('Review date');
  const [collapsed, setCollapsed] = useState(false);
  const [narrow, setNarrow] = useState(compactLayout.matches);
  useEffect(() => {
    const onResize = () => setNarrow(compactLayout.matches);
    compactLayout.addEventListener('change', onResize);
    return () => compactLayout.removeEventListener('change', onResize);
  }, []);
  // Unsent comments stay in this window only, even when switching release tabs.
  const drafts = useRef(new Map<string, string>());
  const searchRef = useRef<HTMLInputElement>(null);
  const [resetNotice, setResetNotice] = useState('');
  const main = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const searchRequested = useRef(false);
  const resetRedirect = useRef(false);

  const release = releases.find(({ id }) => route === `#/releases/${id}`);
  const isQueue = route === '' || route === '#/';
  const previousRelease = useRef<string | undefined>(undefined);
  const { tabs, recent, closeTab } = useVisited(release?.id);
  const items = releases.map((item) => ({ release: item, status: currentStatus(item, reviews) }));

  const counts = new Map(statuses.map(status =>
    [status, items.filter(item => item.status === status).length] as const
  ));

  const nextPending = release && filterQueue(items, filters, sort)
    .find(item => item.status === 'Pending review' && item.release.id !== release.id)?.release;

  function updateFilters(patch: Partial<Filters>) {
    setFilters(current => ({ ...current, ...patch }));
    setResetNotice('');
    if (!isQueue) {
      previousRelease.current = undefined;
      window.location.hash = '#/';
    }
  }

  useLayoutEffect(() => {
    if (release) document.title = `${release.title} | Release Desk`;
    else document.title = isQueue ? 'Release Desk' : 'Release unavailable | Release Desk';
    // Follow a release even if a decision moved it to a different lane.
    const id = previousRelease.current;
    previousRelease.current = release?.id;
    const item = isQueue && id && !searchRequested.current && !resetRedirect.current
      ? scroller.current?.querySelector<HTMLElement>(`[data-key="${id}"]`)
      : null;
    window.scrollTo(0, 0);
    scroller.current?.scrollTo(0, 0);
    if (item) {
      item.querySelector('a')?.focus({ preventScroll: true });
      item.scrollIntoView({ block: 'nearest' });
    } else if (searchRequested.current && isQueue) {
      searchRef.current?.focus();
    } else if (route || id) {
      main.current?.querySelector('h1')?.focus({ preventScroll: true });
    }
    searchRequested.current = false;

    // A reset can send the reviewer back to the queue. Keep its notice through
    // that one navigation and drop it on any other.
    if (resetRedirect.current) resetRedirect.current = false;
    else setResetNotice('');
  }, [route, release, isQueue]);

  useViewTransition(main, isQueue ? view : route);

  function resetDemo() {
    if (!window.confirm('Reset all demo decisions, comments and unsent drafts?')) return;
    drafts.current.clear();
    resetReviews();
    markReviewed('');
    setFilters(emptyFilters);
    setSort('Review date');
    setResetNotice('Demo data reset.');
    if (!isQueue) {
      resetRedirect.current = true;
      window.location.hash = '#/';
    }
  }

  function openSearch() {
    if (isQueue) return searchRef.current?.focus();
    searchRequested.current = true;
    window.location.hash = '#/';
  }

  function close(id: string) {
    const index = tabs.indexOf(id);
    const neighbor = tabs[index + 1] ?? tabs[index - 1];
    flushSync(() => closeTab(id));
    const target = neighbor ? `#/releases/${neighbor}` : '#/';
    if (id === release?.id) window.location.hash = target;
    else main.current?.querySelector<HTMLAnchorElement>(`.tab a[href="${target}"]`)?.focus();
  }

  const framed = !narrow && !collapsed;

  return (
    <div className="workspace" data-framed={framed}>
      <button type="button" className="skip-link" onClick={() => main.current?.querySelector('h1')?.focus()}>
        Skip to content
      </button>
      {framed && (
        <WorkspaceSidebar
          filters={filters}
          counts={counts}
          recent={recent}
          activeId={release?.id}
          onFilter={updateFilters}
          onSearch={openSearch}
          onReset={resetDemo}
        />
      )}
      <main ref={main} className="workspace-main">
        <TabStrip
          tabs={tabs}
          activeId={release?.id}
          isQueue={isQueue}
          statusOf={id => items.find(item => item.release.id === id)!.status}
          onClose={close}
          view={view}
          onView={setView}
          narrow={narrow}
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          onReset={resetDemo}
        />
        <div ref={scroller} className="panel-body">
          <p className="notice reset-notice" role="status">{resetNotice}</p>
          {isQueue && (
            <ReleaseQueue
              onView={setView}
              narrow={narrow}
              items={items}
              counts={counts}
              filters={filters}
              onFilter={updateFilters}
              onClear={() => {
                updateFilters(emptyFilters);
                searchRef.current?.focus();
              }}
              view={view}
              searchRef={searchRef}
              sort={sort}
              onSort={setSort}
            />
          )}
          {release && (
            <ReleaseDetail
              key={release.id}
              release={release}
              nextPending={nextPending}
              initialComment={drafts.current.get(release.id) ?? ''}
              onDraftChange={text => {
                if (text) drafts.current.set(release.id, text);
                else drafts.current.delete(release.id);
              }}
            />
          )}
          {!isQueue && !release && (
            <div className="unavailable">
              <h1 tabIndex={-1}>Release unavailable</h1>
              <p>No release matches this link.</p>
              <p><a href="#/">Back to releases</a></p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
