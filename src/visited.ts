import { useEffect, useState } from 'react';
import { releases } from './releases';

const tabLimit = 4;
const recentLimit = 3;

// Tabs belong to this browser tab; recently viewed releases outlive it.
function read(store: () => Storage, key: string): string[] {
  try {
    const value: unknown = JSON.parse(store().getItem(key) ?? '[]');
    if (!Array.isArray(value)) return [];
    return releases.map(release => release.id).filter(id => value.includes(id))
      .sort((a, b) => value.indexOf(a) - value.indexOf(b));
  } catch {
    return [];
  }
}

function useStoredIds(store: () => Storage, key: string) {
  const [ids, setIds] = useState(() => read(store, key));
  useEffect(() => {
    try {
      store().setItem(key, JSON.stringify(ids));
    } catch {
      // Keep the session usable when the browser blocks storage.
    }
  }, [store, key, ids]);
  return [ids, setIds] as const;
}

const session = () => window.sessionStorage;
const local = () => window.localStorage;

export function useVisited(openId: string | undefined) {
  const [tabs, setTabs] = useStoredIds(session, 'release-desk-tabs-v1');
  const [recent, setRecent] = useStoredIds(local, 'release-desk-recent-v1');

  useEffect(() => {
    if (!openId) return;
    setTabs(current => current.includes(openId) ? current : [...current, openId].slice(-tabLimit));
    setRecent(current => [openId, ...current.filter(id => id !== openId)].slice(0, recentLimit));
  }, [openId, setTabs, setRecent]);

  function closeTab(id: string) {
    setTabs(current => current.filter(value => value !== id));
  }

  return { tabs, recent, closeTab };
}
