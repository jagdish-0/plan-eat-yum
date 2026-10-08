'use client';
import { useState } from 'react';
import useKitchenStore from '@/hooks/useKitchenStore';
import { moneyToPaise, people, splitEqual, balances, settleSuggestions, expenseCsv } from '@/lib/expenses.mjs';
import s from '../cook/tools.module.css';
const EMPTY = { records: [] };
const today = () => new Date().toLocaleDateString('en-CA');
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value / 100);
function download(text, type, name) { const url = URL.createObjectURL(new Blob([text], { type })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }

export default function ExpenseLedger() {
  const { data, save, ready, status, reload } = useKitchenStore('expenses', EMPTY);
  const [title, setTitle] = useState(''); const [date, setDate] = useState(today);
  const [members, setMembers] = useState(''); const [payments, setPayments] = useState([{ name: '', amount: '' }]);
  const [error, setError] = useState(''); const [repay, setRepay] = useState({ from: '', to: '', amount: '' });
  const rows = data.records || []; const net = balances(rows); const suggestions = settleSuggestions(net);
  const spent = rows.filter(row => row.type === 'expense' && !row.void).reduce((sum, row) => sum + row.total, 0);
  function addExpense(event) {
    event.preventDefault(); setError('');
    try {
      const names = people(members); if (!title.trim() || !date || !names.length || names.length > 30) throw new Error('Add a title, date, and 1–30 participants.');
      const paid = Object.create(null);
      for (const payer of payments) { const name = payer.name.trim().toLowerCase(); if (!names.includes(name)) throw new Error('Every payer must be in the participants list.'); paid[name] = (paid[name] || 0) + moneyToPaise(payer.amount); }
      const total = Object.values(paid).reduce((sum, amount) => sum + amount, 0);
      const record = { id: crypto.randomUUID(), type: 'expense', date, title: title.trim(), total, paid, shares: splitEqual(total, names) };
      save({ records: [...rows, record] }); setTitle(''); setPayments([{ name: '', amount: '' }]);
    } catch (err) { setError(err.message); }
  }
  function addRepayment(event) {
    event.preventDefault(); setError('');
    try {
      const amount = moneyToPaise(repay.amount);
      if (repay.from === repay.to || amount > Math.min(-(net[repay.from] || 0), net[repay.to] || 0)) throw new Error('Repayment must not exceed the outstanding balance.');
      save({ records: [...rows, { id: crypto.randomUUID(), type: 'repayment', title: 'Repayment', date: today(), ...repay, amount }] }); setRepay({ from: '', to: '', amount: '' });
    } catch (err) { setError(err.message); }
  }
  return <div className={s.page}><h1>Shared meals. Settled fairly.</h1><p className={s.muted}>Record what everyone paid, split the cost equally, and track repayments.</p><p role="status" className={s.muted}>{status}</p>{!ready && <button type="button" onClick={reload}>Retry loading saved data</button>}
    <div className={s.row + ' ' + s.noPrint}><button disabled={!ready} onClick={() => download(expenseCsv(rows), 'text/csv;charset=utf-8', 'feasto-expenses.csv')}>Download CSV</button><button onClick={() => window.print()}>Print / Save as PDF</button><button disabled={!ready} className={s.secondary} onClick={() => save(data)}>Save again</button></div>
    <div className={s.cards}><div className={s.summary}>Total expenses<strong>{money(spent)}</strong></div><div className={s.summary}>Remaining to settle<strong>{money(Object.values(net).filter(value => value > 0).reduce((a, b) => a + b, 0))}</strong></div><div className={s.summary}>Recorded expenses<strong>{rows.filter(row => row.type === 'expense' && !row.void).length}</strong></div></div>
    {error && <p role="alert" className={s.error}>{error}</p>}
    <div className={s.grid + ' ' + s.noPrint}><section className={s.panel}><h2>Add an expense</h2><form onSubmit={addExpense}><fieldset disabled={!ready}><div className={s.row}><label>Description<input required maxLength={120} value={title} onChange={e => setTitle(e.target.value)} placeholder="Sunday groceries" /></label><label>Date<input required type="date" value={date} onChange={e => setDate(e.target.value)} /></label></div><label>Participants (comma separated)<input required maxLength={500} value={members} onChange={e => setMembers(e.target.value)} placeholder="Asha, Ravi, Sam" /></label><p className={s.muted}>Each person has an equal share. Add each person who paid below.</p>{payments.map((payer, index) => <div key={index} className={s.row}><label>Paid by<input required value={payer.name} maxLength={50} onChange={e => setPayments(payments.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} /></label><label>Amount paid (₹)<input required type="number" min="0.01" step="0.01" value={payer.amount} onChange={e => setPayments(payments.map((item, i) => i === index ? { ...item, amount: e.target.value } : item))} /></label>{payments.length > 1 && <button type="button" className={s.secondary} onClick={() => setPayments(payments.filter((_, i) => i !== index))}>Remove</button>}</div>)}<div className={s.row}><button type="button" className={s.secondary} onClick={() => setPayments([...payments, { name: '', amount: '' }])}>Add payer</button><button>Save expense</button></div></fieldset></form></section>
    <section className={s.panel}><h2>Record a repayment</h2><p className={s.muted}>Record money already transferred. Feasto does not transfer money.</p><form onSubmit={addRepayment}><fieldset disabled={!ready}><div className={s.row}><label>From<select required value={repay.from} onChange={e => setRepay({ ...repay, from: e.target.value })}><option value="">Choose person</option>{Object.entries(net).filter(([, value]) => value < 0).map(([name]) => <option key={name}>{name}</option>)}</select></label><label>To<select required value={repay.to} onChange={e => setRepay({ ...repay, to: e.target.value })}><option value="">Choose person</option>{Object.entries(net).filter(([, value]) => value > 0).map(([name]) => <option key={name}>{name}</option>)}</select></label></div><label>Amount (₹)<input required type="number" step="0.01" min="0.01" value={repay.amount} onChange={e => setRepay({ ...repay, amount: e.target.value })} /></label><div className={s.row}><button>Record repayment</button></div></fieldset></form><h3>Suggested settlements</h3>{suggestions.length ? suggestions.map((item, i) => <p key={i} className={s.muted}>{item.from} → {item.to}: {money(item.amount)}</p>) : <p className={s.muted}>All recorded expenses are settled.</p>}</section></div>
    <section className={s.panel}><h2>Balances</h2><div className={s.row}>{Object.entries(net).map(([name, amount]) => <div key={name} className={s.summary}><b>{name}</b><p>{amount < 0 ? 'Owes' : amount > 0 ? 'To receive' : 'Settled'} {money(Math.abs(amount))}</p></div>)}</div></section>
    <section className={s.panel}><h2>Expense and repayment history</h2>{!rows.length && <p className={s.muted}>Your first expense will appear here.</p>}<div className={s.scroll}><table><thead><tr><th>Date / description</th><th>Paid / repayment</th><th>Fair shares</th><th>Status</th><th className={s.noPrint}>Action</th></tr></thead><tbody>{[...rows].reverse().map(row => <tr key={row.id}><td>{row.date}<br /><b>{row.title}</b></td><td>{row.type === 'expense' ? Object.entries(row.paid).map(([name, amount]) => <div key={name}>{name}: {money(amount)}</div>) : `${row.from} → ${row.to}: ${money(row.amount)}`}</td><td>{row.type === 'expense' ? Object.entries(row.shares).map(([name, amount]) => <div key={name}>{name}: {money(amount)}</div>) : 'Repayment'}</td><td>{row.void ? 'Voided' : 'Active'}</td><td className={s.noPrint}><button disabled={!ready} className={s.secondary} onClick={() => save({ records: rows.map(item => item.id === row.id ? { ...item, void: !item.void } : item) })}>{row.void ? 'Restore' : 'Void'}</button></td></tr>)}</tbody></table></div></section>
  </div>;
}
