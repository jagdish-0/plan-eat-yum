export function moneyToPaise(value) {
  const text = String(value).trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(text)) throw new Error('Enter an amount with at most two decimal places.');
  const [whole, fraction = ''] = text.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (amount <= 0) throw new Error('Amount must be greater than zero.');
  return amount;
}
export function people(text) { return [...new Set(text.split(',').map(name => name.trim().toLowerCase()).filter(Boolean))]; }
export function splitEqual(total, members) {
  if (!members.length) throw new Error('Add at least one participant.');
  return Object.fromEntries(members.map((name, index) => [name, Math.floor(total / members.length) + (index < total % members.length ? 1 : 0)]));
}
export function balances(records) {
  const result = Object.create(null);
  const add = (name, value) => { result[name] = (result[name] || 0) + value; };
  for (const record of records.filter(row => !row.void)) {
    if (record.type === 'expense') {
      for (const [name, amount] of Object.entries(record.paid)) add(name, amount);
      for (const [name, amount] of Object.entries(record.shares)) add(name, -amount);
    } else { add(record.from, record.amount); add(record.to, -record.amount); }
  }
  return result;
}
export function settleSuggestions(balance) {
  const debtors = Object.entries(balance).filter(([, value]) => value < 0).map(([name, value]) => ({ name, amount: -value }));
  const creditors = Object.entries(balance).filter(([, value]) => value > 0).map(([name, amount]) => ({ name, amount }));
  const suggestions = [];
  for (const debtor of debtors) for (const creditor of creditors) {
    const amount = Math.min(debtor.amount, creditor.amount);
    if (amount) suggestions.push({ from: debtor.name, to: creditor.name, amount });
    debtor.amount -= amount; creditor.amount -= amount;
  }
  return suggestions;
}
export function csvCell(value) {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? "'" : '') + text.replaceAll('"', '""')}"`;
}
export function expenseCsv(records) {
  const rows = [['Date', 'Type', 'Description', 'Person', 'Paid INR', 'Share INR', 'Repayment INR', 'Recipient', 'Status']];
  for (const row of records) {
    if (row.type === 'expense') for (const name of new Set([...Object.keys(row.paid), ...Object.keys(row.shares)])) rows.push([row.date, 'Expense', row.title, name, ((row.paid[name] || 0) / 100).toFixed(2), ((row.shares[name] || 0) / 100).toFixed(2), '', '', row.void ? 'Voided' : 'Active']);
    else rows.push([row.date, 'Repayment', row.title, row.from, '', '', (row.amount / 100).toFixed(2), row.to, row.void ? 'Voided' : 'Active']);
  }
  rows.push([], ['Person', 'Net balance INR (positive = to receive)']);
  for (const [name, amount] of Object.entries(balances(records))) rows.push([name, (amount / 100).toFixed(2)]);
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
}
