import { Reset } from '@wonder-design/icons-react';
import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { ReleaseDetail } from './components/ReleaseDetail';
import { ReleaseQueue } from './components/ReleaseQueue';
import type { StatusFilter } from './components/ReleaseQueue';
import { releases } from './releases';
import { currentStatus, resetReviews, useReviews } from './reviews';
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

function App() {
  const route = useRoute();
  const reviews = useReviews();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('');
  const [resetNotice, setResetNotice] = useState('');
  const main = useRef<HTMLElement>(null);
  const resetRedirect = useRef(false);

  const release = releases.find(({ id }) => route === `#/releases/${id}`);
  const isQueue = route === '' || route === '#/';
  const items = releases.map((item) => ({ release: item, status: currentStatus(item, reviews) }));

  useEffect(() => {
    if (release) document.title = `${release.title} | Release Desk`;
    else document.title = isQueue ? 'Release Desk' : 'Release unavailable | Release Desk';
    window.scrollTo(0, 0);
    if (route) main.current?.querySelector('h1')?.focus({ preventScroll: true });

    // A reset can send the reviewer back to the queue. Keep its notice through
    // that one navigation and drop it on any other.
    if (resetRedirect.current) resetRedirect.current = false;
    else setResetNotice('');
  }, [route, release, isQueue]);

  function resetDemo() {
    if (!window.confirm('Reset all demo review decisions and added comments?')) return;
    resetReviews();
    setSearch('');
    setFilter('');
    setResetNotice('Demo data reset.');
    if (!isQueue) {
      resetRedirect.current = true;
      window.location.hash = '#/';
    }
  }

  return (
    <>
      <header className="masthead">
        <div className="frame">
          <a className="brand" href="#/"><img width="32" height="32" src="./desk.svg" alt="" />Release Desk</a>
          <Button variant="secondary" className="reset" onClick={resetDemo}><Reset size={16} />Reset demo data</Button>
        </div>
      </header>
      <main ref={main} className="frame">
        <p className="notice reset-notice" role="status">{resetNotice}</p>
        {isQueue && (
          <ReleaseQueue
            items={items}
            search={search}
            filter={filter}
            onSearch={(value) => {
              setSearch(value);
              setResetNotice('');
            }}
            onFilter={(value) => {
              setFilter(value);
              setResetNotice('');
            }}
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
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
