import { ArrowRight, Check, CircleCheckFilled, Comment } from '@wonder-design/icons-react';
import { useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent, RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/base/buttons/button';
import { Textarea } from '@/components/base/textarea/textarea';
import { useDecisionMotion } from '../motion';
import type { Decision, Release } from '../releases';

const commentLimit = 1000;

const notices: Record<Decision, string> = {
  Approved: 'Release approved.',
  'Changes requested': 'Changes requested.',
};

function isDecision(value: string): value is Decision {
  return Object.hasOwn(notices, value);
}

export interface ReviewNavigation {
  nextPending?: Release;
  initialComment: string;
  onDraftChange: (text: string) => void;
}

interface ReviewFormProps extends ReviewNavigation {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  /** Date of the newest saved review, which can change from another tab. */
  latestReview: string | undefined;
  /** Saves the review and returns its date. */
  onReview: (decision: Decision, text: string) => string;
}

export function ReviewForm({ inputRef, latestReview, onReview, nextPending, initialComment, onDraftChange }: ReviewFormProps) {
  const [comment, setComment] = useState(initialComment);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ text: '', count: 0, review: '' });
  const status = useRef<HTMLParagraphElement>(null);
  // Another tab can reset or add to these reviews, which makes the notice stale.
  const showNotice = notice.text !== '' && notice.review === latestReview;

  // The new history entry pushes the form down, so bring the notice back.
  useLayoutEffect(() => {
    if (notice.count > 0) status.current?.scrollIntoView({ block: 'nearest' });
  }, [notice.count]);
  useDecisionMotion(status, notice.count);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement) || !isDecision(button.value)) return;

    const decision = button.value;
    const text = comment.trim();
    if (decision === 'Changes requested' && !text) {
      // Render the error before moving focus so it is part of the field's
      // description when a screen reader lands on it.
      flushSync(() => {
        setError('Describe what needs to change.');
        setNotice((current) => ({ ...current, text: '' }));
      });
      inputRef.current?.focus();
      return;
    }

    const review = onReview(decision, text);
    setComment('');
    onDraftChange('');
    setError('');
    // A new key lets the same decision announce again when it is repeated.
    setNotice(({ count }) => ({ text: notices[decision], count: count + 1, review }));
  }

  return (
    <form className="review-form" noValidate onSubmit={submitReview}>
      <Textarea
        ref={inputRef}
        fieldClassName="field"
        label="Review comment"
        hint="Required to request changes. Optional for approval."
        name="comment"
        rows={4}
        maxLength={commentLimit}
        showCount={comment.length >= commentLimit * 0.8}
        value={comment}
        validationBehavior="aria"
        isInvalid={error !== ''}
        aria-describedby={error ? 'comment-error' : undefined}
        onChange={(value) => {
          setComment(value);
          onDraftChange(value);
          setNotice((current) => ({ ...current, text: '' }));
          if (value.trim()) setError('');
        }}
      />
      {error && <p id="comment-error" className="field-error" role="alert">{error}</p>}
      <div className="review-buttons">
        <Button variant="secondary" className="button" type="submit" value="Changes requested">
          <Comment size={16} />Request changes
        </Button>
        <Button className="button" type="submit" value="Approved"><Check size={16} />Approve</Button>
      </div>
      <p ref={status} className="notice" role="status">
        {showNotice && (
          <>
            <span key={notice.count}><CircleCheckFilled size={20} />{notice.text}</span>
            {nextPending ? (
              <a href={'#/releases/' + nextPending.id}>
                Next pending · {nextPending.title}<ArrowRight size={16} />
              </a>
            ) : (
              <a href="#/">Back to queue<ArrowRight size={16} /></a>
            )}
          </>
        )}
      </p>
    </form>
  );
}
