// Generic sample applications so the UI looks alive on first open.
// Company names are fictional. Users can remove them with "Clear sample data".

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export function sampleApplications() {
  return [
    {
      id: 'sample-1', sample: true,
      company: 'TechNova Labs', role: 'Software Developer Intern',
      location: 'Bengaluru', workType: 'Hybrid', salary: '₹25k/month',
      status: 'Interview', dateApplied: daysAgo(4),
      jobLink: '', notes: 'Sample data — replace with your real applications.',
      matchScore: 86, missingSkills: ['Docker'],
    },
    {
      id: 'sample-2', sample: true,
      company: 'CloudNest Systems', role: 'Full Stack Developer',
      location: 'Remote (India)', workType: 'Remote', salary: '₹6 LPA',
      status: 'Applied', dateApplied: daysAgo(9),
      jobLink: '', notes: 'Sample data.',
      matchScore: 78, missingSkills: ['TypeScript', 'AWS'],
    },
    {
      id: 'sample-3', sample: true,
      company: 'PixelWorks Studio', role: 'Frontend Developer Intern',
      location: 'Pune', workType: 'On-site', salary: '₹20k/month',
      status: 'Applied', dateApplied: daysAgo(16),
      jobLink: '', notes: 'Sample data.',
      matchScore: 92, missingSkills: [],
    },
    {
      id: 'sample-4', sample: true,
      company: 'DataBridge Analytics', role: 'Data Analyst Intern',
      location: 'Hyderabad', workType: 'Hybrid', salary: '₹22k/month',
      status: 'Rejected', dateApplied: daysAgo(23),
      jobLink: '', notes: 'Sample data.',
      matchScore: 64, missingSkills: ['Power BI', 'Tableau'],
    },
    {
      id: 'sample-5', sample: true,
      company: 'AppForge', role: 'Backend Developer Intern',
      location: 'Remote (India)', workType: 'Remote', salary: '₹30k/month',
      status: 'Offer', dateApplied: daysAgo(31),
      jobLink: '', notes: 'Sample data.',
      matchScore: 81, missingSkills: ['Redis'],
    },
    {
      id: 'sample-6', sample: true,
      company: 'Quantia AI', role: 'AI Engineer Intern',
      location: 'Gurugram', workType: 'On-site', salary: '₹40k/month',
      status: 'Saved', dateApplied: daysAgo(2),
      jobLink: '', notes: 'Sample data — saved to apply later.',
      matchScore: 57, missingSkills: ['Machine Learning', 'PyTorch'],
    },
  ];
}
