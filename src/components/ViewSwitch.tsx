import { GridLayout, List } from '@wonder-design/icons-react';
import { useThumbMotion } from '../motion';

export type View = 'Board' | 'List';

export function ViewSwitch({ view, onView }: { view: View; onView: (view: View) => void }) {
  const switcher = useThumbMotion(view);
  return (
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
  );
}
