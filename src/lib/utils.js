export const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
export const WORK_TYPES = ['Remote', 'Hybrid', 'On-site'];

export function uid() {
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Applications per week for the last `weeks` weeks (oldest -> newest).
export function applicationsPerWeek(applications, weeks = 8) {
  const now = new Date();
  const buckets = [];
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const end = new Date(now);
    end.setDate(now.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    const count = applications.filter((a) => {
      if (!a.dateApplied) return false;
      const d = new Date(`${a.dateApplied}T00:00:00`);
      return d >= start && d <= end;
    }).length;
    buckets.push({
      label: start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      count,
    });
  }
  return buckets;
}

function csvCell(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function applicationsToCSV(applications) {
  const header = [
    'Company', 'Role', 'Location', 'Work Type', 'Salary/Stipend', 'Status',
    'Date Applied', 'Job Link', 'Match Score', 'Missing Skills', 'Notes',
  ];
  const rows = applications.map((a) => [
    a.company, a.role, a.location, a.workType, a.salary, a.status,
    a.dateApplied, a.jobLink,
    a.matchScore === null || a.matchScore === undefined ? '' : a.matchScore,
    (a.missingSkills || []).join('; '), a.notes,
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

export function downloadFile(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// Validate/normalise an imported application object. Returns null if unusable.
export function normalizeApplication(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const company = String(raw.company || '').trim();
  const role = String(raw.role || '').trim();
  if (!company || !role) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    sample: Boolean(raw.sample),
    company,
    role,
    location: String(raw.location || ''),
    workType: WORK_TYPES.includes(raw.workType) ? raw.workType : 'Remote',
    salary: String(raw.salary || ''),
    status: STATUSES.includes(raw.status) ? raw.status : 'Saved',
    dateApplied: typeof raw.dateApplied === 'string' ? raw.dateApplied : '',
    jobLink: String(raw.jobLink || ''),
    notes: String(raw.notes || ''),
    matchScore:
      typeof raw.matchScore === 'number' && Number.isFinite(raw.matchScore)
        ? Math.max(0, Math.min(100, Math.round(raw.matchScore)))
        : null,
    missingSkills: Array.isArray(raw.missingSkills)
      ? raw.missingSkills.map(String)
      : [],
  };
}
