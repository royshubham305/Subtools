import { z } from 'zod';
import { resumeLink } from './resume-link.ts';

const short = z.string().max(180);
const entry = z.object({ id: short, title: short, subtitle: short, dates: short, details: z.string().max(2400), link: z.string().max(240) });
export const resumeSchema = z.object({
  version: z.literal(1), name: short, email: short, phone: short, city: short,
  linkedin: z.string().max(240), portfolio: z.string().max(240), github: z.string().max(240).default(''), summary: z.string().max(700),
  softSkills: z.string().max(1000).default(''), languages: z.string().max(1000).default(''),
  skills: z.string().max(1000), education: z.array(entry).max(8), projects: z.array(entry).max(12),
  experience: z.array(entry).max(12), achievements: z.string().max(2400), template: z.enum(['classic', 'modern', 'minimal', 'bold']),
});
export type Resume = z.infer<typeof resumeSchema>;
export type Entry = z.infer<typeof entry>;
export type EntryGroup = 'education' | 'projects' | 'experience';
export const STORAGE_KEY = 'subtools-resume-draft-v1';
export const newEntry = (): Entry => ({ id: crypto.randomUUID(), title: '', subtitle: '', dates: '', details: '', link: '' });
export const emptyResume = (): Resume => ({ version: 1, name: '', email: '', phone: '', city: '', linkedin: '', portfolio: '', github: '', summary: '', skills: '', softSkills: '', languages: '', education: [], projects: [], experience: [], achievements: '', template: 'classic' });

// Read the previous SubTools format without deleting or overwriting the original.
const legacySchema = z.object({
  personalInfo: z.object({ name: z.string(), email: z.string(), phone: z.string(), location: z.string(), linkedin: z.string().optional(), github: z.string().optional() }),
  education: z.array(z.object({ school: z.string(), degree: z.string(), year: z.string() })),
  experience: z.array(z.object({ company: z.string(), position: z.string(), duration: z.string(), description: z.string() })),
  projects: z.array(z.object({ title: z.string(), technologies: z.string(), description: z.string() })),
  technicalSkills: z.array(z.string()), certifications: z.array(z.string()), achievements: z.array(z.string()),
});

export function migrateLegacyResume(value: unknown, template: unknown): Resume | null {
  const old = legacySchema.safeParse(value);
  if (!old.success) return null;
  const d = old.data;
  const mapped = {
    ...emptyResume(), name: d.personalInfo.name, email: d.personalInfo.email,
    phone: d.personalInfo.phone, city: d.personalInfo.location,
    linkedin: d.personalInfo.linkedin ?? '', github: d.personalInfo.github ?? '',
    template: resumeSchema.shape.template.safeParse(template).success ? template : 'classic',
    education: d.education.map((e, i) => ({ id: `education-${i}`, title: e.degree, subtitle: e.school, dates: e.year, details: '', link: '' })),
    projects: d.projects.map((e, i) => ({ id: `project-${i}`, title: e.title, subtitle: e.technologies, dates: '', details: e.description, link: '' })),
    experience: d.experience.map((e, i) => ({ id: `experience-${i}`, title: e.position, subtitle: e.company, dates: e.duration, details: e.description, link: '' })),
    skills: d.technicalSkills.filter(Boolean).join('\n'),
    achievements: [...d.certifications, ...d.achievements].filter(Boolean).join('\n'),
  };
  const result = resumeSchema.safeParse(mapped);
  return result.success ? result.data : null;
}

type ResumeStorage = Pick<Storage, 'getItem' | 'removeItem'>;
export function restoreResume(storage: ResumeStorage): { data?: Resume; legacy?: boolean; message: string } {
  const current = storage.getItem(STORAGE_KEY);
  if (current) {
    try {
      const parsed = resumeSchema.safeParse(JSON.parse(current));
      if (parsed.success) return { data: parsed.data, message: 'Saved draft restored on this device.' };
    } catch { /* Leave the stored draft intact if it cannot be read. */ }
    return { message: 'The saved draft could not be restored. It has not been changed.' };
  }
  const previous = storage.getItem('resume_data');
  if (previous) {
    try {
      const data = migrateLegacyResume(JSON.parse(previous), storage.getItem('resume_template'));
      if (data) return { data, legacy: true, message: 'Your previous resume has been imported. The original draft is retained. Turn on device saving to save new edits.' };
    } catch { /* Preserve malformed legacy drafts for recovery. */ }
    return { message: 'Your previous draft could not be imported. The original is still saved and has not been changed.' };
  }
  return { message: '' };
}

export function clearResumeStorage(storage: ResumeStorage) {
  for (const key of [STORAGE_KEY, 'resume_data', 'resume_step', 'resume_template']) storage.removeItem(key);
}

export function resumeIssues(data: Resume) {
  const issues: { step: number; field: string; message: string }[] = [];
  if (!data.name.trim()) issues.push({ step: 0, field: 'name', message: 'Add your full name.' });
  if (!z.string().email().safeParse(data.email.trim()).success) issues.push({ step: 0, field: 'email', message: 'Add a valid email address.' });
  if (!data.education.some(e => e.title.trim() && e.subtitle.trim())) issues.push({ step: 1, field: 'education', message: 'Add a course and school or college.' });
  for (const group of ['education', 'projects', 'experience'] as const) {
    data[group].forEach((e, i) => {
      if ([e.title, e.subtitle, e.dates, e.details, e.link].some(v => v.trim()) && !e.title.trim()) issues.push({ step: group === 'education' ? 1 : group === 'projects' ? 2 : 3, field: `${group}-${i}-title`, message: `Add a title to ${group} entry ${i + 1}, or remove it.` });
    });
  }
  const supported = /^[\x20-\x7e\xa0-\xff\n\r\t\u2010-\u2015\u2018\u2019\u201c\u201d\u2022\u2026]*$/;
  const checkText = (value: string, step: number, field: string) => {
    if (!supported.test(value)) issues.push({ step, field, message: 'Use English / Latin text and remove emoji or unsupported symbols before downloading.' });
  };
  for (const key of ['name', 'email', 'phone', 'city', 'linkedin', 'portfolio', 'github', 'summary', 'skills', 'softSkills', 'languages', 'achievements'] as const) checkText(data[key], key === 'skills' ? 2 : ['achievements', 'softSkills', 'languages'].includes(key) ? 3 : 0, key);
  for (const key of ['linkedin', 'portfolio', 'github'] as const) {
    if (data[key].trim() && !resumeLink(data[key])) issues.push({ step: 0, field: key, message: 'Enter a valid website address, such as https://github.com/yourname.' });
  }
  for (const group of ['education', 'projects', 'experience'] as const) data[group].forEach((e, index) => {
    for (const key of ['title', 'subtitle', 'dates', 'details', 'link'] as const) checkText(e[key], group === 'education' ? 1 : group === 'projects' ? 2 : 3, `${group}-${index}-${key}`);
    if (e.link.trim() && !resumeLink(e.link)) issues.push({ step: group === 'education' ? 1 : group === 'projects' ? 2 : 3, field: `${group}-${index}-link`, message: 'Enter a valid project website address or leave the link empty.' });
  });
  return issues;
}

