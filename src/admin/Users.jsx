import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { Card, CardHead, Empty, Icon, Pill } from '../platform/ui/kit';
import { adminApi, can, errOf, money, num, ago, day } from './adminApi';
import { gradeLabel } from '../platform/live/liveApi';
import { StatusPill } from './common';

const GRADES = [
  ['6', 'Class 6 (Junior)'], ['7', 'Class 7 (Junior)'], ['8', 'Class 8 (Junior)'], ['9', 'Class 9 (Junior)'],
  ['10', 'Class 10 (Senior)'], ['11', 'Class 11 (Senior)'], ['12', 'Class 12 (Senior)'],
  ['ug1', 'UG 1st Year (College)'], ['ug2', 'UG 2nd Year (College)'], ['ug3', 'UG 3rd Year (College)'],
  ['ug4', 'UG 4th Year (College)'], ['pg', 'Postgraduate (College)'], ['diploma', 'Diploma (College)']
];
const PRODUCTS = [
  ['', 'None (free tier)'], ['assessment', 'Career Assessment'], ['plan-1m', 'Plan, 1 month'],
  ['plan-3m', 'Plan, 3 months (with assessment)'], ['plan-6m', 'Plan, 6 months (with assessment)'], ['plan-12m', 'Plan, 12 months (with assessment)']
];
const EMPTY_FORM = { fullName: '', email: '', password: '', role: 'student', grade: '11', grantProduct: '', unlimitedAi: true };

/** Every account: search, filter by role and status, sort (including by AI spend), create a pre-verified test/team account, and open one. */
export default function Users() {
  const nav = useNavigate();
  const { me } = useOutletContext() || {};
  const [sp, setSp] = useSearchParams();
  const params = { q: sp.get('q') || '', role: sp.get('role') || '', status: sp.get('status') || '', sort: sp.get('sort') || 'newest', page: Number(sp.get('page') || 1) };
  const [q, setQ] = useState(params.q);
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState('');
  const [made, setMade] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const set = patch => { const next = { ...params, ...patch }; if (!('page' in patch)) next.page = 1; setSp(Object.fromEntries(Object.entries(next).filter(([k, v]) => v && !(k === 'sort' && v === 'newest') && !(k === 'page' && v === 1)))); };
  useEffect(() => {
    setD(null); setErr('');
    adminApi.users({ q: params.q || undefined, role: params.role || undefined, status: params.status || undefined, sort: params.sort, page: params.page, limit: 25 }).then(r => setD(r.data)).catch(e => setErr(errOf(e)));
  }, [sp.toString(), reloadTick]); // eslint-disable-line react-hooks/exhaustive-deps

  const create = async e => {
    e.preventDefault(); setCreateErr(''); setMade(null); setCreating(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        ...(form.role === 'student' ? { grade: form.grade } : {}),
        ...(form.grantProduct ? { grantProduct: form.grantProduct } : {}),
        unlimitedAi: form.unlimitedAi
      };
      const r = await adminApi.createUser(payload);
      setMade(r.data.user);
      setForm(EMPTY_FORM);
      setReloadTick(t => t + 1);
    } catch (x) {
      setCreateErr(errOf(x));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <form className="pf-filters" onSubmit={e => { e.preventDefault(); set({ q: q.trim() }); }} role="search">
        <input className="pf-input" style={{ minWidth: 240 }} placeholder="Name, email or username" aria-label="Search accounts" value={q} onChange={e => setQ(e.target.value)} />
        <button type="submit" className="pf-btn sm">Search</button>
        <select className="pf-select" aria-label="Role" value={params.role} onChange={e => set({ role: e.target.value })}><option value="">All roles</option><option value="student">Students</option><option value="mentor">Mentors</option><option value="parent">Parents</option><option value="counsellor">Counsellors</option></select>
        <select className="pf-select" aria-label="Status" value={params.status} onChange={e => set({ status: e.target.value })}><option value="">Any status</option><option value="active">Active</option><option value="disabled">Paused</option><option value="unverified">Email not confirmed</option><option value="waiting-for-parent">Waiting for parent</option></select>
        <select className="pf-select" aria-label="Sort" value={params.sort} onChange={e => set({ sort: e.target.value })}><option value="newest">Newest first</option><option value="lastLogin">Last signed in</option><option value="aiSpend">Most AI spend (30 days)</option><option value="name">Name</option><option value="oldest">Oldest first</option></select>
        {can(me, 'act') && (
          <button type="button" className="pf-btn sm" style={{ marginLeft: 'auto' }} onClick={() => { setShowCreate(v => !v); setCreateErr(''); }}>
            <Icon name={showCreate ? 'x' : 'plus'} size={14} />{showCreate ? 'Close' : 'Create account'}
          </button>
        )}
      </form>
      {showCreate && can(me, 'act') && (
        <Card style={{ marginBottom: 14 }}>
          <CardHead title="Create a pre-verified account" icon="plus" />
          <p className="pf-small pf-muted" style={{ marginTop: 0 }}>Create an account with an email and password you choose. Email verification is skipped so your team can sign in straight away at the login page.</p>
          <form onSubmit={create} className="pf-grid g3" style={{ gap: 12 }}>
            <div className="pf-field"><label className="pf-label" htmlFor="nu-name">Full name</label><input id="nu-name" className="pf-input" maxLength={100} value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="e.g. Priya Sharma" required /></div>
            <div className="pf-field"><label className="pf-label" htmlFor="nu-email">Email</label><input id="nu-email" className="pf-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="team@imenteo.com" required /></div>
            <div className="pf-field"><label className="pf-label" htmlFor="nu-pw">Password</label><input id="nu-pw" className="pf-input" type="text" autoComplete="new-password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="8+ chars, upper, lower, number" required /></div>
            <div className="pf-field"><label className="pf-label" htmlFor="nu-role">Role</label><select id="nu-role" className="pf-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}><option value="student">Student</option><option value="mentor">Mentor</option><option value="parent">Parent</option><option value="counsellor">Counsellor</option></select></div>
            {form.role === 'student' && (
              <div className="pf-field"><label className="pf-label" htmlFor="nu-grade">Class / level</label><select id="nu-grade" className="pf-select" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}>{GRADES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            )}
            <div className="pf-field"><label className="pf-label" htmlFor="nu-grant">Give access (optional)</label><select id="nu-grant" className="pf-select" value={form.grantProduct} onChange={e => setForm(f => ({ ...f, grantProduct: e.target.value }))}>{PRODUCTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div className="pf-field" style={{ gridColumn: '1 / -1', marginBottom: 4 }}>
              <label className="pf-row" style={{ gap: 8, cursor: 'pointer', width: 'fit-content' }}>
                <input type="checkbox" checked={form.unlimitedAi} onChange={e => setForm(f => ({ ...f, unlimitedAi: e.target.checked }))} />
                <span className="pf-small">No daily AI limit (for team testing)</span>
              </label>
            </div>
            <div className="pf-row" style={{ gap: 8 }}>
              <button type="submit" className="pf-btn sm" disabled={creating || form.fullName.trim().length < 2 || !form.email.includes('@') || form.password.length < 8}>{creating ? 'Creating…' : 'Create account'}</button>
              <button type="button" className="pf-btn sm ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </form>
          {createErr && <p className="pf-small" role="alert" style={{ color: 'var(--coral)', marginTop: 8 }}>{createErr}</p>}
          {made && (
            <div className="pf-note" role="status" style={{ marginTop: 10 }}>
              Created <b>{made.name}</b> ({made.email}) as {made.role}. Email is already confirmed — they can sign in right away.{' '}
              <Link to={`/admin/users/${made.id}`}>Open account</Link>
            </div>
          )}
        </Card>
      )}
      {err && <p role="alert">{err}</p>}
      <Card flush>
        {!d ? <p className="pf-muted" role="status" style={{ padding: 20 }}>Loading accounts…</p> : d.users.length === 0 ? <div style={{ padding: 20 }}><Empty icon="users" title="No accounts match">Try another search or filter.</Empty></div> : (
          <div className="pf-tablewrap"><table className="pf-atable">
            <thead><tr><th>Account</th><th>Role</th><th>Status</th><th>Plan</th><th className="r">AI today</th><th className="r">AI 30 days</th><th className="r">Tokens 30 days</th><th>Last sign-in</th><th>Joined</th></tr></thead>
            <tbody>{d.users.map(u => (
              <tr key={u.id} className="click" onClick={() => nav(`/admin/users/${u.id}`)} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') nav(`/admin/users/${u.id}`); }}>
                <td><b>{u.name}</b><div className="pf-small pf-muted">{u.email}</div></td>
                <td>{u.role}{u.grade ? <div className="pf-small pf-muted">{gradeLabel(u.grade)}</div> : null}</td>
                <td><StatusPill status={u.status} /></td>
                <td className="pf-small">{u.goal ? `${u.goal.title} · L${u.goal.level}/${u.goal.levels}` : '—'}</td>
                <td className="r">{num(u.ai.callsToday)}{u.ai.ownLimit !== null ? <div className="pf-small pf-muted">{u.ai.ownLimit < 0 ? 'no limit' : `limit ${u.ai.ownLimit}`}</div> : null}</td>
                <td className="r"><b>{money(u.ai.usd30)}</b><div className="pf-small pf-muted">{num(u.ai.calls30)} calls</div></td>
                <td className="r">{num(u.ai.tokens30)}</td>
                <td className="pf-small">{ago(u.lastLoginAt)}</td>
                <td className="pf-small">{day(u.createdAt)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </Card>
      {d && d.pages > 1 && (
        <div className="pf-row" style={{ gap: 10, marginTop: 12, justifyContent: 'flex-end' }}>
          <span className="pf-small pf-muted">{num(d.total)} accounts · page {d.page} of {d.pages}</span>
          <button type="button" className="pf-btn sm ghost" disabled={d.page <= 1} onClick={() => set({ page: d.page - 1 })}>Previous</button>
          <button type="button" className="pf-btn sm ghost" disabled={d.page >= d.pages} onClick={() => set({ page: d.page + 1 })}>Next</button>
        </div>
      )}
      {d && d.pages <= 1 && <p className="pf-small pf-muted" style={{ marginTop: 10 }}>{num(d.total)} account{d.total === 1 ? '' : 's'}{params.sort === 'aiSpend' ? ' with AI use in the last 30 days' : ''}.</p>}
      {params.sort === 'aiSpend' && <p className="pf-small pf-muted"><Pill tone="sky">Note</Pill> Sorting by AI spend lists only accounts that used AI in the last 30 days.</p>}
    </>
  );
}
