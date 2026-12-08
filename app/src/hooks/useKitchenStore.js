'use client';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { parsePantry } from '@/lib/pantry.mjs';
import { notifySessionExpired } from '@/lib/api';

export default function useKitchenStore(section, initial) {
  const { user, loading } = useAuth();
  const [data, setData] = useState(initial);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('');
  const [attempt, setAttempt] = useState(0);
  const current = useRef(initial);
  const queue = useRef(Promise.resolve());
  const revision = useRef(0);
  const scope = user?.id || 'guest';
  const active = useRef(scope); active.current = scope;
  const loadedScope = useRef(null);
  useEffect(() => {
    if (loading) return;
    let alive = true;
    revision.current += 1;
    setStatus('Loading saved data…');
    setReady(false); setData(initial); current.current = initial; loadedScope.current = null;
    const key = `feasto.${scope}.${section}.v2`;
    (async () => {
      try {
        let value;
        if (user) {
          const response = await fetch(`/api/account/me/workspace/${section}`);
          if (!response.ok) {
            if (response.status === 401) notifySessionExpired();
            throw new Error(response.status === 401 ? 'Your session expired. Sign in again to load your saved data.' : 'Could not load account data. Check the backend and retry.');
          }
          const text = await response.text();
          value = text.trim() ? JSON.parse(text) : null;
        } else {
          value = JSON.parse(localStorage.getItem(key) || 'null');
          if (!value && section === 'pantry') {
            const old = JSON.parse(localStorage.getItem('feasto.pantry.v1') || '[]');
            if (Array.isArray(old)) value = { items: parsePantry(old.filter(i => typeof i === 'string').join(',')).map(name => ({ name, quantity: null, unit: 'count' })) };
          }
        }
        if (!alive) return;
        let recovered = false;
        if (user && localStorage.getItem(`${key}.pending`) === 'true') {
          const backup = JSON.parse(localStorage.getItem(key) || 'null');
          if (backup) { value = backup; recovered = true; }
        }
        if (value && Object.keys(initial).some(key => !(key in value) || (Array.isArray(initial[key]) && !Array.isArray(value[key])))) throw new Error('Stored data is invalid. Restore a backup before editing.');
        current.current = value || initial; setData(current.current); loadedScope.current = scope; setReady(true);
        setStatus(recovered ? 'Recovered unsynced changes from this device. Use Save again to sync.' : user ? 'Saved to your account' : 'Guest mode · saved on this device');
      } catch (error) { if (alive) setStatus(error.message); }
    })();
    return () => { alive = false; };
    // initial is a module-level default supplied by callers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, section, loading, attempt]);

  function save(value) {
    if (!ready || loadedScope.current !== scope) return;
    const next = typeof value === 'function' ? value(current.current) : value;
    current.current = next; setData(next);
    const key = `feasto.${scope}.${section}.v2`;
    const serialized = JSON.stringify(next);
    const savedRevision = ++revision.current;
    let backedUp = false;
    try { localStorage.setItem(key, serialized); if (user) localStorage.setItem(`${key}.pending`, 'true'); }
    catch { setStatus('Device storage is full. Download a backup.'); }
    try { backedUp = localStorage.getItem(key) === serialized; } catch {}
    if (!user && backedUp) setStatus('Guest mode · saved on this device');
    if (user) {
      setStatus('Saving…');
      queue.current = queue.current.catch(() => {}).then(async () => {
        if (active.current !== scope) return;
        const response = await fetch(`/api/account/me/workspace/${section}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: next, ownerId: scope }) });
        if (!response.ok) {
          if (response.status === 401) notifySessionExpired();
          throw new Error(response.status === 401 ? 'Your session expired. Sign in again, then use Save again.' : 'Account save failed. Use Save again to retry.');
        }
        try { if (localStorage.getItem(key) === serialized) localStorage.removeItem(`${key}.pending`); } catch {}
        if (active.current === scope && revision.current === savedRevision) setStatus('Saved to your account');
      }).catch(error => { if (active.current === scope && revision.current === savedRevision) setStatus(`${error.message} ${backedUp ? 'A copy remains on this device.' : 'Changes are not saved; keep this page open.'}`); });
    }
  }
  return { data: loadedScope.current === scope ? data : initial, save, ready: ready && loadedScope.current === scope, status, reload: () => setAttempt(n => n + 1) };
}
