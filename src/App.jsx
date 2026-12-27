import { useEffect, useMemo, useRef, useState } from 'react';
import { analyzeJD, canonicalizeSkill } from './lib/match.js';
import { DEFAULT_MY_SKILLS } from './lib/skills.js';
import { sampleApplications } from './lib/sampleData.js';
import {
  STATUSES, WORK_TYPES, uid, formatDate, applicationsPerWeek,
  applicationsToCSV, downloadFile, normalizeApplication,
} from './lib/utils.js';

const APPS_KEY = 'jobtracker.apps.v1';
const SKILLS_KEY = 'jobtracker.skills.v1';

const STATUS_COLORS = {
  Saved: '#94a3b8',
  Applied: '#22d3ee',
  Interview: '#a78bfa',
  Offer: '#34d399',
  Rejected: '#fb7185',
};

function loadApps() {
  try {
    const raw = localStorage.getItem(APPS_KEY);
    if (raw === null) return sampleApplications(); // first visit: seed samples
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(normalizeApplication).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function loadSkills() {
  try {
    const raw = localStorage.getItem(SKILLS_KEY);
    if (raw === null) return [...DEFAULT_MY_SKILLS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed.map(String) : [...DEFAULT_MY_SKILLS];
  } catch {
    return [...DEFAULT_MY_SKILLS];
  }
}

function ScoreBadge({ score }) {
  if (score === null || score === undefined) return <span className="score none">No score</span>;
  const cls = score >= 75 ? 'high' : score >= 50 ? 'mid' : 'low';
  return <span className={`score ${cls}`}>{score}% match</span>;
}

function Donut({ counts, total }) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = STATUSES.filter((s) => counts[s] > 0).map((status) => {
    const fraction = total ? counts[status] / total : 0;
    const seg = { status, fraction, dashOffset: -offset * circumference };
    offset += fraction;
    return seg;
  });
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" className="donut" role="img"
        aria-label={`Application status breakdown, ${total} total`}>
        <circle cx="80" cy="80" r={radius} className="donut-bg" />
        {segments.map((seg) => (
          <circle
            key={seg.status}
            cx="80" cy="80" r={radius}
            fill="none"
            stroke={STATUS_COLORS[seg.status]}
            strokeWidth="18"
            strokeDasharray={`${seg.fraction * circumference} ${circumference}`}
            strokeDashoffset={seg.dashOffset}
            transform="rotate(-90 80 80)"
          />
        ))}
        <text x="80" y="76" className="donut-total">{total}</text>
        <text x="80" y="96" className="donut-label">applications</text>
      </svg>
      <ul className="legend">
        {STATUSES.map((status) => (
          <li key={status}>
            <span className="dot" style={{ background: STATUS_COLORS[status] }} />
            {status}
            <strong>{counts[status]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WeeklyBars({ applications }) {
  const weeks = applicationsPerWeek(applications, 8);
  const max = Math.max(1, ...weeks.map((w) => w.count));
  return (
    <div className="bars" role="img" aria-label="Applications per week, last 8 weeks">
      {weeks.map((week) => (
        <div className="bar-col" key={week.label}>
          <span className="bar-count">{week.count || ''}</span>
          <div className="bar-track">
            <div className="bar" style={{ height: `${(week.count / max) * 100}%` }} />
          </div>
          <span className="bar-label">{week.label}</span>
        </div>
      ))}
    </div>
  );
}

const EMPTY_FORM = {
  company: '', role: '', location: '', workType: 'Remote', salary: '',
  status: 'Applied', dateApplied: new Date().toISOString().slice(0, 10),
  jobLink: '', notes: '',
};

function ApplicationForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [error, setError] = useState('');
  const firstRef = useRef(null);

  useEffect(() => { firstRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setError('Company and role are required.');
      return;
    }
    onSave({ ...form, company: form.company.trim(), role: form.role.trim() });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true"
        aria-label={initial ? 'Edit application' : 'Add application'}
        onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{initial ? 'Edit application' : 'Add application'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={submit} className="form-grid">
          <label>Company *
            <input ref={firstRef} value={form.company} onChange={set('company')} placeholder="e.g. TechNova Labs" />
          </label>
          <label>Role *
            <input value={form.role} onChange={set('role')} placeholder="e.g. Software Developer Intern" />
          </label>
          <label>Location
            <input value={form.location} onChange={set('location')} placeholder="e.g. Bengaluru / Remote (India)" />
          </label>
          <label>Work type
            <select value={form.workType} onChange={set('workType')}>
              {WORK_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Salary / stipend
            <input value={form.salary} onChange={set('salary')} placeholder="e.g. ₹25k/month" />
          </label>
          <label>Status
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Date applied
            <input type="date" value={form.dateApplied} onChange={set('dateApplied')} />
          </label>
          <label>Job link
            <input type="url" value={form.jobLink} onChange={set('jobLink')} placeholder="https://…" />
          </label>
          <label className="full">Notes
            <textarea rows="3" value={form.notes} onChange={set('notes')}
              placeholder="Referral, recruiter name, follow-up date…" />
          </label>
          {error && <p className="form-error full" role="alert">{error}</p>}
          <div className="form-actions full">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary">{initial ? 'Save changes' : 'Add application'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Analyzer({ applications, mySkills, setMySkills, onSaveAnalysis, notify }) {
  const [jd, setJd] = useState('');
  const [result, setResult] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [targetId, setTargetId] = useState('');

  const run = () => {
    if (!jd.trim()) { notify('Paste a job description first.'); return; }
    setResult(analyzeJD(jd, mySkills));
  };

  const addSkill = () => {
    const skill = canonicalizeSkill(newSkill);
    if (!skill) return;
    if (mySkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      notify(`${skill} is already in your skills.`);
    } else {
      setMySkills([...mySkills, skill]);
    }
    setNewSkill('');
  };

  const save = () => {
    if (!result || !targetId) { notify('Choose an application to save this analysis to.'); return; }
    onSaveAnalysis(targetId, result);
  };

  return (
    <div className="analyzer-grid">
      <section className="card">
        <h2>Job description</h2>
        <p className="muted">Paste the full JD. We extract required skills using a
          dictionary of 100+ tech skills and aliases (JS → JavaScript, ML → Machine Learning).</p>
        <textarea
          className="jd-input" rows="14" value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste the job description here…"
          aria-label="Job description text"
        />
        <button type="button" className="btn primary big" onClick={run}>Analyze match</button>

        <h3 className="skills-title">My skills</h3>
        <div className="chips">
          {mySkills.map((skill) => (
            <span className="chip" key={skill}>
              {skill}
              <button type="button" aria-label={`Remove ${skill}`}
                onClick={() => setMySkills(mySkills.filter((s) => s !== skill))}>✕</button>
            </span>
          ))}
          {!mySkills.length && <span className="muted">No skills yet — add some below.</span>}
        </div>
        <div className="add-skill">
          <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
            placeholder="Add a skill, e.g. Docker" aria-label="Add a skill" />
          <button type="button" className="btn" onClick={addSkill}>Add</button>
          <button type="button" className="btn ghost"
            onClick={() => setMySkills([...DEFAULT_MY_SKILLS])}>Reset skills</button>
        </div>
      </section>

      <section className="card" aria-live="polite">
        <h2>Match result</h2>
        {!result && (
          <div className="empty">
            <p>No analysis yet.</p>
            <p className="muted">Paste a JD and hit “Analyze match” to see your score,
              matched skills and gaps.</p>
          </div>
        )}
        {result && (
          <>
            <div className="score-hero">
              <div className={`score-ring ${result.score >= 75 ? 'high' : result.score >= 50 ? 'mid' : 'low'}`}>
                {result.score}%
              </div>
              <div>
                <p className="verdict">{result.verdict}</p>
                <p className="muted">{result.matched.length} of {result.required.length} required skills matched</p>
              </div>
            </div>
            <h3>Matched skills</h3>
            <div className="chips">
              {result.matched.length
                ? result.matched.map((s) => <span className="chip good" key={s}>{s}</span>)
                : <span className="muted">None</span>}
            </div>
            <h3>Missing skills</h3>
            <div className="chips">
              {result.missing.length
                ? result.missing.map((s) => <span className="chip bad" key={s}>{s}</span>)
                : <span className="muted">None — full match!</span>}
            </div>
            <h3>Suggestions</h3>
            <ul className="suggestions">
              {result.suggestions.map((s) => <li key={s}>{s}</li>)}
            </ul>
            <div className="save-analysis">
              <label htmlFor="save-target">Save this score to an application</label>
              <div className="add-skill">
                <select id="save-target" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
                  <option value="">Choose application…</option>
                  {applications.map((a) => (
                    <option key={a.id} value={a.id}>{a.company} — {a.role}</option>
                  ))}
                </select>
                <button type="button" className="btn primary" onClick={save}>Save</button>
              </div>
              {!applications.length && <p className="muted">Add an application first to save scores.</p>}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  const [applications, setApplications] = useState(loadApps);
  const [mySkills, setMySkills] = useState(loadSkills);
  const [tab, setTab] = useState('dashboard');
  const [boardView, setBoardView] = useState('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [editing, setEditing] = useState(null); // null | 'new' | application
  const [toast, setToast] = useState('');
  const importRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(APPS_KEY, JSON.stringify(applications));
  }, [applications]);
  useEffect(() => {
    localStorage.setItem(SKILLS_KEY, JSON.stringify(mySkills));
  }, [mySkills]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const c = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    applications.forEach((a) => { c[a.status] = (c[a.status] || 0) + 1; });
    return c;
  }, [applications]);

  const responded = counts.Interview + counts.Offer + counts.Rejected;
  const appliedTotal = applications.length - counts.Saved;
  const responseRate = appliedTotal ? Math.round((responded / appliedTotal) * 100) : 0;
  const hasSamples = applications.some((a) => a.sample);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = applications.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (!q) return true;
      return [a.company, a.role, a.location, a.notes]
        .join(' ').toLowerCase().includes(q);
    });
    const sorted = [...filtered];
    if (sortBy === 'date') sorted.sort((a, b) => (b.dateApplied || '').localeCompare(a.dateApplied || ''));
    if (sortBy === 'company') sorted.sort((a, b) => a.company.localeCompare(b.company));
    if (sortBy === 'score') sorted.sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1));
    return sorted;
  }, [applications, search, statusFilter, sortBy]);

  const saveApplication = (form) => {
    if (editing && editing !== 'new') {
      setApplications(applications.map((a) =>
        a.id === editing.id ? { ...a, ...form, sample: false } : a));
      setToast('Application updated.');
    } else {
      setApplications([{
        id: uid(), sample: false, matchScore: null, missingSkills: [], ...form,
      }, ...applications]);
      setToast('Application added.');
    }
    setEditing(null);
  };

  const deleteApplication = (app) => {
    if (!window.confirm(`Delete application for ${app.company} — ${app.role}?`)) return;
    setApplications(applications.filter((a) => a.id !== app.id));
    setToast('Application deleted.');
  };

  const moveStatus = (id, status) => {
    setApplications(applications.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const saveAnalysis = (id, result) => {
    setApplications(applications.map((a) => (a.id === id
      ? { ...a, matchScore: result.score, missingSkills: result.missing }
      : a)));
    setToast('Match score saved to application.');
  };

  const exportJSON = () => downloadFile(
    'job-tracker-export.json',
    JSON.stringify({ applications, mySkills }, null, 2),
    'application/json',
  );
  const exportCSV = () => downloadFile(
    'job-applications.csv', applicationsToCSV(applications), 'text/csv',
  );

  const importJSON = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : parsed.applications;
      if (!Array.isArray(list)) throw new Error('bad format');
      const apps = list.map(normalizeApplication).filter(Boolean);
      if (!apps.length) throw new Error('no valid applications');
      setApplications(apps);
      if (Array.isArray(parsed.mySkills) && parsed.mySkills.length) {
        setMySkills(parsed.mySkills.map(String));
      }
      setToast(`Imported ${apps.length} applications.`);
    } catch {
      setToast('Import failed — please choose a valid export JSON file.');
    }
  };

  const clearSamples = () => {
    setApplications(applications.filter((a) => !a.sample));
    setToast('Sample data cleared. Add your real applications!');
  };
  const resetAll = () => {
    if (!window.confirm('Reset everything back to sample data? Your applications will be removed.')) return;
    setApplications(sampleApplications());
    setMySkills([...DEFAULT_MY_SKILLS]);
    setToast('Reset to sample data.');
  };

  const renderCard = (app) => (
    <article className="app-card" key={app.id}
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', app.id)}>
      <div className="app-card-head">
        <div>
          <h3>{app.company}{app.sample && <span className="sample-tag">sample</span>}</h3>
          <p className="role">{app.role}</p>
        </div>
        <ScoreBadge score={app.matchScore} />
      </div>
      <p className="meta">
        {[app.location, app.workType, app.salary].filter(Boolean).join(' · ') || '—'}
      </p>
      <p className="meta">Applied: {formatDate(app.dateApplied)}</p>
      {app.missingSkills?.length > 0 && (
        <p className="meta">Missing: {app.missingSkills.join(', ')}</p>
      )}
      {app.notes && <p className="notes">{app.notes}</p>}
      <div className="card-actions">
        <label className="status-select">
          <span className="sr-only">Status for {app.company}</span>
          <select value={app.status} onChange={(e) => moveStatus(app.id, e.target.value)}
            style={{ borderColor: STATUS_COLORS[app.status] }}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {app.jobLink && (
          <a className="btn small ghost" href={app.jobLink} target="_blank" rel="noreferrer">Job link</a>
        )}
        <button type="button" className="btn small" onClick={() => setEditing(app)}>Edit</button>
        <button type="button" className="btn small danger" onClick={() => deleteApplication(app)}>Delete</button>
      </div>
    </article>
  );

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">◆</span>
          <div>
            <h1>Job Tracker <span className="grad">+ JD Match</span></h1>
            <p>Track applications. Measure your match. Apply smarter.</p>
          </div>
        </div>
        <div className="top-actions">
          <button type="button" className="btn ghost" onClick={exportJSON}>Export JSON</button>
          <button type="button" className="btn ghost" onClick={exportCSV}>Export CSV</button>
          <button type="button" className="btn ghost" onClick={() => importRef.current?.click()}>Import</button>
          <input ref={importRef} type="file" accept="application/json,.json"
            className="sr-only" aria-label="Import applications JSON" onChange={importJSON} />
          <button type="button" className="btn primary" onClick={() => setEditing('new')}>
            + Add application
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="Main">
        {[['dashboard', 'Dashboard'], ['applications', 'Applications'], ['analyzer', 'JD Match Analyzer']]
          .map(([key, label]) => (
            <button key={key} type="button"
              className={tab === key ? 'tab active' : 'tab'}
              aria-current={tab === key ? 'page' : undefined}
              onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
      </nav>

      {hasSamples && (
        <div className="banner" role="note">
          <span>You are viewing generic sample applications so the dashboard looks alive.</span>
          <button type="button" className="btn small primary" onClick={clearSamples}>
            Clear sample data
          </button>
        </div>
      )}

      <main>
        {tab === 'dashboard' && (
          <>
            <section className="stat-grid" aria-label="Key numbers">
              <div className="stat card"><span>Total applications</span><strong>{applications.length}</strong></div>
              <div className="stat card"><span>Applied</span><strong>{counts.Applied}</strong></div>
              <div className="stat card"><span>Interviews</span><strong>{counts.Interview}</strong></div>
              <div className="stat card"><span>Offers</span><strong>{counts.Offer}</strong></div>
              <div className="stat card"><span>Rejected</span><strong>{counts.Rejected}</strong></div>
              <div className="stat card"><span>Response rate</span><strong>{responseRate}%</strong></div>
            </section>
            <section className="dash-grid">
              <div className="card">
                <h2>Status breakdown</h2>
                {applications.length
                  ? <Donut counts={counts} total={applications.length} />
                  : <div className="empty"><p>No applications yet.</p>
                    <button type="button" className="btn primary" onClick={() => setEditing('new')}>
                      Add your first application</button></div>}
              </div>
              <div className="card">
                <h2>Applications per week</h2>
                <p className="muted">Last 8 weeks, by date applied.</p>
                <WeeklyBars applications={applications} />
              </div>
            </section>
          </>
        )}

        {tab === 'applications' && (
          <>
            <section className="toolbar card" aria-label="Search and filter applications">
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, role, location…" aria-label="Search applications" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status">
                <option>All</option>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort applications">
                <option value="date">Sort: newest first</option>
                <option value="company">Sort: company A–Z</option>
                <option value="score">Sort: match score</option>
              </select>
              <div className="view-toggle" role="group" aria-label="View mode">
                <button type="button" className={boardView === 'list' ? 'btn small primary' : 'btn small'}
                  onClick={() => setBoardView('list')}>List</button>
                <button type="button" className={boardView === 'kanban' ? 'btn small primary' : 'btn small'}
                  onClick={() => setBoardView('kanban')}>Kanban</button>
              </div>
            </section>

            {!visible.length && (
              <div className="card empty">
                <p>{applications.length ? 'No applications match your search/filter.' : 'No applications yet.'}</p>
                <button type="button" className="btn primary" onClick={() => setEditing('new')}>
                  + Add application
                </button>
              </div>
            )}

            {visible.length > 0 && boardView === 'list' && (
              <section className="app-grid">{visible.map(renderCard)}</section>
            )}

            {visible.length > 0 && boardView === 'kanban' && (
              <section className="kanban" aria-label="Kanban board by status">
                {STATUSES.map((status) => (
                  <div className="kanban-col" key={status}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain');
                      if (id) moveStatus(id, status);
                    }}>
                    <h2><span className="dot" style={{ background: STATUS_COLORS[status] }} />
                      {status} <span className="muted">({visible.filter((a) => a.status === status).length})</span>
                    </h2>
                    {visible.filter((a) => a.status === status).map(renderCard)}
                    {!visible.some((a) => a.status === status) && (
                      <p className="muted kanban-empty">Drop cards here</p>
                    )}
                  </div>
                ))}
              </section>
            )}
          </>
        )}

        {tab === 'analyzer' && (
          <Analyzer
            applications={applications}
            mySkills={mySkills}
            setMySkills={setMySkills}
            onSaveAnalysis={saveAnalysis}
            notify={setToast}
          />
        )}
      </main>

      <footer className="footer">
        <p>Built by <a href="https://github.com/aryan2811-hub" target="_blank" rel="noreferrer">Aryan Upadhyay</a>
          {' · '}<a href="https://www.linkedin.com/in/aryan-upadhyay-186466273/" target="_blank" rel="noreferrer">LinkedIn</a>
          {' · '}<a href="https://aryan2811-hub.github.io/aryan-upadhyay-portfolio/" target="_blank" rel="noreferrer">Portfolio</a>
          {' · '}Data stays in your browser (localStorage).</p>
        <button type="button" className="btn small ghost" onClick={resetAll}>Reset to sample data</button>
      </footer>

      {editing && (
        <ApplicationForm
          initial={editing === 'new' ? null : editing}
          onSave={saveApplication}
          onClose={() => setEditing(null)}
        />
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
