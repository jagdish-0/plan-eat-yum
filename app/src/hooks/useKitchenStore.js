'use client';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { parsePantry } from '@/lib/pantry.mjs';

export default function useKitchenStore(section, initial) {
  const { user, loading } = useAuth();
  const [data, setData] = useState(initial);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('');
  const current = useRef(initial);
  const queue = useRef(Promise.resolve());
  const scope = user?.id || 'guest';
  const active = useRef(scope); active.current = scope;
  const loadedScope = useRef(null);
  useEffect(() => {
    if (loading) return;
    let alive = true;
    setReady(false); setData(initial); current.current = initial; loadedScope.current = null;
    const key = `feasto.${scope}.${section}.v2`;
    (async () => {
      try {
        let value;
        if (user) {
          const response = await fetch(`/api/account/me/workspace/${section}`);
          if (!response.ok) throw new Error('Could not load account data. Refresh to retry.');
          value = await response.json();
        } else {
          value = JSON.parse(localStorage.getItem(key) || 'null');
          if (!value && section === 'pantry') {
            const old = JSON.parse(localStorage.getItem('feasto.pantry.v1') || '[]');
            if (Array.isArray(old)) value = { items: parsePantry(old.filter(i => typeof i === 'string').join(',')).map(name => ({ name, quantity: null, unit: 'count' })) };
          }
        }
        if (!alive) return;
        if (value && Object.keys(initial).some(key => !(key in value) || (Array.isArray(initial[key]) && !Array.isArray(value[key])))) throw new Error('Stored data is invalid. Restore a backup before editing.');
        current.current = value || initial; setData(current.current); loadedScope.current = scope; setReady(true);
        setStatus(user ? 'Saved to your account' : 'Guest mode · saved on this device');
      } catch (error) { if (alive) setStatus(error.message); }
    })();
    return () => { alive = false; };
    // initial is a module-level default supplied by callers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, section, loading]);

  function save(value) {
    if (!ready || loadedScope.current !== scope) return;
    const next = typeof value === 'function' ? value(current.current) : value;
    current.current = next; setData(next);
    try { localStorage.setItem(`feasto.${scope}.${section}.v2`, JSON.stringify(next)); }
    catch { setStatus('Device storage is full. Download a backup.'); }
    if (user) {
      setStatus('Saving…');
      queue.current = queue.current.catch(() => {}).then(async () => {
        if (active.current !== scope) return;
        const response = await fetch(`/api/account/me/workspace/${section}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: next, ownerId: scope }) });
        if (!response.ok) throw new Error('Account save failed. A copy remains on this device; use Save again to retry.');
        if (active.current === scope) setStatus('Saved to your account');
      }).catch(error => { if (active.current === scope) setStatus(error.message); });
    }
  }
  return { data: loadedScope.current === scope ? data : initial, save, ready: ready && loadedScope.current === scope, status };
}
