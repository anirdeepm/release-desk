import { ArrowLeft, Eye } from '@wonder-design/icons-react';
import { useRef } from 'react';
import { markReviewed } from '../motion';
import type { Release } from '../releases';
import { currentStatus, recordReview, useReviews } from '../reviews';
import { Avatar, DateLabel, PriorityLabel, StatusLabel } from './Labels';
import { ReviewForm, type ReviewNavigation } from './ReviewForm';

export function ReleaseDetail({ release, ...navigation }: { release: Release } & ReviewNavigation) {
  const reviews = useReviews();
  const commentInput = useRef<HTMLTextAreaElement>(null);
  const history = [...release.comments, ...(reviews[release.id] ?? [])];
  const latestDecision = history.map(({ decision }) => decision !== undefined).lastIndexOf(true);
  // Past this point the form usually sits below the fold.
  const isLongHistory = history.length > 3 || history.reduce((sum, { text }) => sum + text.length, 0) > 600;

  return (
    <article className="detail">
      <div className="detail-nav">
        <a className="back-link" href="#/"><ArrowLeft size={20} />Back to releases</a>
        <button className="jump mobile-review" type="button" onClick={() => commentInput.current?.focus()}>
          Write review
        </button>
      </div>
      <div className="detail-grid">
        <div className="detail-column lu-card">
          <header className="detail-heading">
            <div className="detail-state">
              <span className="release-id">{release.id}</span>
              <StatusLabel status={currentStatus(release, reviews)} />
            </div>
            <h1 tabIndex={-1}>{release.title}</h1>
            <p>{release.description}</p>
            <dl className="detail-meta">
              <div><dt>Priority</dt><dd><PriorityLabel priority={release.priority} /></dd></div>
              <div><dt>Owner</dt><dd>{release.owner}</dd></div>
              <div><dt>Area</dt><dd>{release.area}</dd></div>
              <div><dt>Review date</dt><dd><DateLabel date={release.reviewDate} /></dd></div>
            </dl>
          </header>
          <section aria-labelledby="context-heading">
            <h2 id="context-heading">Context</h2>
            <p className="prose">{release.context}</p>
          </section>
          <section aria-labelledby="preview-heading">
            <h2 id="preview-heading">Proposed change</h2>
            <figure className="preview lu-tray">
              <figcaption className="cap"><Eye size={16} />Static preview</figcaption>
              <div className="proof lu-card">
                <p className="proof-title">{release.preview.title}</p>
                <dl className="proof-rows">
                  {release.preview.rows.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
                <p className="proof-action">Button label <span>“{release.preview.action}”</span></p>
              </div>
            </figure>
          </section>
        </div>

        <div className="detail-column review-panel lu-card">
          <section aria-labelledby="history-heading">
            <div className="section-heading">
              <h2 id="history-heading">Review history <span className="count">{history.length}</span></h2>
              {isLongHistory && (
                <button type="button" className="jump" onClick={() => commentInput.current?.focus()}>
                  Jump to review
                </button>
              )}
            </div>
            <ol className="history">
              {history.map((entry, index) => (
                <li key={index}>
                  <div className="history-meta">
                    <Avatar name={entry.author} />
                    <strong>{entry.author}</strong>
                    <DateLabel date={entry.date} />
                  </div>
                  {entry.decision && (
                    <div className="history-decision">
                      <StatusLabel status={entry.decision} />
                      {index === latestDecision && <span>Latest decision</span>}
                    </div>
                  )}
                  {entry.text
                    ? <p className="history-text">{entry.text}</p>
                    : <p className="history-empty">No comment added.</p>}
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="review-heading">
            <h2 id="review-heading">Your review</h2>
            <ReviewForm
              {...navigation}
              inputRef={commentInput}
              latestReview={reviews[release.id]?.at(-1)?.date}
              onReview={(decision, text) => {
                markReviewed(release.id);
                return recordReview(release.id, decision, text);
              }}
            />
          </section>
        </div>
      </div>
    </article>
  );
}
