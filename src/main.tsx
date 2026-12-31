import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { emptyFilters, WorkspaceSidebar } from './components/WorkspaceSidebar';
import type { Filters } from './components/WorkspaceSidebar';
import { ReleaseDetail } from './components/ReleaseDetail';
import { ReleaseQueue } from './components/ReleaseQueue';
import type { View, Sort } from './components/ReleaseQueue';
import { releases, statuses } from './releases';
import { currentStatus, resetReviews, useReviews } from './reviews';
import { useViewTransition } from './motion';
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
  const searchRef = useRef<HTMLInputElement>(null);
  const [resetNotice, setResetNotice] = useState('');
  const main = useRef<HTMLElement>(null);
  const resetRedirect = useRef(false);

  const release = releases.find(({ id }) => route === `#/releases/${id}`);
  const isQueue = route === '' || route === '#/';
  useViewTransition(main, isQueue ? view : route);
  const items = releases.map((item) => ({ release: item, status: currentStatus(item, reviews) }));

  const counts = new Map(statuses.map(status =>
    [status, items.filter(item => item.status === status).length] as const
  ));

  function updateFilters(patch: Partial<Filters>) {
    setFilters(current => ({ ...current, ...patch }));
    setResetNotice('');
    if (!isQueue) window.location.hash = '#/';
  }

  useEffect(() => {
    if (release) document.title = `${release.title} | Release Desk`;
    else document.title = isQueue ? 'Release Desk' : 'Release unavailable | Release Desk';
    window.scrollTo(0, 0);
    if (route && document.activeElement !== searchRef.current) main.current?.querySelector('h1')?.focus({ preventScroll: true });

    // A reset can send the reviewer back to the queue. Keep its notice through
    // that one navigation and drop it on any other.
    if (resetRedirect.current) resetRedirect.current = false;
    else setResetNotice('');
  }, [route, release, isQueue]);

  function resetDemo() {
    if (!window.confirm('Reset all demo review decisions and added comments?')) return;
    resetReviews();
    setFilters(emptyFilters);
    setSort('Review date');
    setResetNotice('Demo data reset.');
    if (!isQueue) {
      resetRedirect.current = true;
      window.location.hash = '#/';
    }
  }

  return (
    <div className="workspace" data-compact={collapsed || narrow} data-queue={isQueue}>
      <WorkspaceSidebar
        filters={filters}
        counts={counts}
        onFilter={updateFilters}
        onReset={resetDemo}
        searchRef={searchRef}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
      <main ref={main} className="workspace-main">
        <p className="notice reset-notice" role="status">{resetNotice}</p>
        {isQueue && (
          <ReleaseQueue
            items={items}
            counts={counts}
            filters={filters}
            onFilter={updateFilters}
            onClear={() => {
              updateFilters(emptyFilters);
              searchRef.current?.focus();
            }}
            view={view}
            onView={setView}
            sort={sort}
            onSort={setSort}
          />
        )}
        {release && <ReleaseDetail key={release.id} release={release} />}
        {!isQueue && !release && (
          <div className="unavailable lu-card">
            <h1 tabIndex={-1}>Release unavailable</h1>
            <p>No release matches this link.</p>
            <p><a href="#/">Back to releases</a></p>
          </div>
        )}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
