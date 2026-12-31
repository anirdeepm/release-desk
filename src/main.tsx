import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/base/buttons/button';
import { DateLabel, StatusLabel } from './components/Labels';
import { ReleaseQueue } from './components/ReleaseQueue';
import type { StatusFilter } from './components/ReleaseQueue';
import { releases } from './releases';
import type { Decision, Release } from './releases';
import { currentStatus, recordReview, resetReviews, useReviews } from './reviews';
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
          <a className="brand" href="#/">Release Desk</a>
          <Button variant="secondary" className="reset" onClick={resetDemo}>Reset demo data</Button>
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
          <div className="unavailable">
            <h1 tabIndex={-1}>Release unavailable</h1>
            <p>No release matches this link.</p>
            <p><a href="#/">Back to releases</a></p>
          </div>
        )}
      </main>
    </>
  );
}

function ReleaseDetail({ release }: { release: Release }) {
  const reviews = useReviews();
  const reviewHistory = reviews[release.id] ?? [];
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const commentInput = useRef<HTMLTextAreaElement>(null);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement)) return;

    const decision = button.value as Decision;
    const text = comment.trim();
    if (decision === 'Changes requested' && !text) {
      setError('Enter a comment explaining what needs to change.');
      setNotice('');
      commentInput.current?.focus();
      return;
    }

    recordReview(release.id, decision, text);
    setComment('');
    setError('');
    setNotice(decision === 'Approved' ? 'Release approved.' : 'Changes requested.');
  }

  return (
    <>
      <a className="back-link" href="#/">← Back to releases</a>
      <header className="panel page-heading detail-heading">
        <p className="release-id">{release.id}</p>
        <h1 tabIndex={-1}>{release.title}</h1>
        <p>{release.description}</p>
        <div className="row-badges">
          <StatusLabel status={currentStatus(release, reviews)} />
          <span className="badge priority" data-priority={release.priority}>{release.priority} priority</span>
        </div>
      </header>
      <div className="detail-grid">
        <div className="detail-column">
          <section className="panel detail-panel">
            <h2>Release context</h2>
            <p>{release.context}</p>
            <dl className="details">
              <div><dt>Owner</dt><dd>{release.owner}</dd></div>
              <div><dt>Product area</dt><dd>{release.area}</dd></div>
              <div><dt>Review date</dt><dd><DateLabel date={release.reviewDate} /></dd></div>
            </dl>
          </section>
          <section className="panel detail-panel">
            <h2>Proposed change preview</h2>
            <figure className="preview">
              <figcaption>{release.preview.title}</figcaption>
              <dl className="preview-rows">
                {release.preview.rows.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <span className="preview-action">{release.preview.action}</span>
            </figure>
          </section>
        </div>
        <div className="detail-column">
          <section className="panel detail-panel">
            <h2>Review release</h2>
            <form className="review-form" onSubmit={submitReview}>
              <label htmlFor="review-comment">Review comment</label>
              <textarea
                id="review-comment"
                ref={commentInput}
                rows={4}
                maxLength={1000}
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  if (event.target.value.trim()) setError('');
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'comment-hint comment-error' : 'comment-hint'}
              />
              <p id="comment-hint">A comment is required when requesting changes.</p>
              {error && <p id="comment-error" role="alert">{error}</p>}
              <div className="review-buttons">
                <button className="approve" type="submit" value="Approved">Approve</button>
                <button className="changes" type="submit" value="Changes requested">Request changes</button>
              </div>
              <p className="notice" role="status">{notice}</p>
            </form>
          </section>
          <section className="panel detail-panel">
            <h2>Review comments</h2>
            <ol className="comments">
              {[...release.comments, ...reviewHistory].map((entry, index) => (
                <li key={index}>
                  <div className="comment-meta">
                    <strong>{entry.author}</strong>
                    <DateLabel date={entry.date} />
                  </div>
                  {entry.decision && <StatusLabel status={entry.decision} />}
                  {entry.text && <p>{entry.text}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
