import { Check } from '@wonder-design/icons-react';
import { useState } from 'react';
import type { FormEvent, RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/base/buttons/button';
import { Textarea } from '@/components/base/textarea/textarea';
import type { Decision } from '../releases';

const commentLimit = 1000;

const notices: Record<Decision, string> = {
  Approved: 'Release approved.',
  'Changes requested': 'Changes requested.',
};

function isDecision(value: string): value is Decision {
  return Object.hasOwn(notices, value);
}

interface ReviewFormProps {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onReview: (decision: Decision, text: string) => void;
}

export function ReviewForm({ inputRef, onReview }: ReviewFormProps) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ text: '', count: 0 });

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
        setNotice(({ count }) => ({ text: '', count }));
      });
      inputRef.current?.focus();
      return;
    }

    onReview(decision, text);
    setComment('');
    setError('');
    // A new key lets the same decision announce again when it is repeated.
    setNotice(({ count }) => ({ text: notices[decision], count: count + 1 }));
  }

  return (
    <form className="review-form" noValidate onSubmit={submitReview}>
      <Textarea
        ref={inputRef}
        fieldClassName="field"
        label="Review comment"
        hint="Required for changes. Optional for approval."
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
          setNotice(({ count }) => ({ text: '', count }));
          if (value.trim()) setError('');
        }}
      />
      {error && <p id="comment-error" className="field-error" role="alert">{error}</p>}
      <div className="review-buttons">
        <Button variant="secondary" className="button" type="submit" value="Changes requested">
          Request changes
        </Button>
        <Button className="button" type="submit" value="Approved"><Check size={16} />Approve</Button>
      </div>
      <p className="notice" role="status">
        {notice.text && <span key={notice.count}>{notice.text}</span>}
      </p>
    </form>
  );
}
