import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Download, Plus, Trash2, Share2 } from 'lucide-react';
import { emptyResume, newEntry, resumeIssues, STORAGE_KEY, restoreResume, clearResumeStorage, type Resume, type EntryGroup, type Entry } from '../lib/resume';
import type { buildResume } from '../lib/resume-pdf';

import './resume/resume-builder.css';

const steps = ['Your details', 'Education', 'Skills & projects', 'Experience & extras', 'Review & download'];
type Output = ReturnType<typeof buildResume>;
const labels: Record<EntryGroup, { title: string; subtitle: string; dates: string; details: string; example: string }> = {
  education: { title: 'Course or qualification', subtitle: 'School or college', dates: 'Study dates / expected graduation', details: 'Grades or relevant coursework (optional)', example: 'B.Tech in Computer Science' },
  projects: { title: 'Project name', subtitle: 'Tools or technologies (optional)', dates: 'Dates (optional)', details: 'What did you build or contribute? One point per line.', example: 'Campus library website' },
  experience: { title: 'Role', subtitle: 'Organisation', dates: 'Dates (optional)', details: 'What did you do? One point per line.', example: 'Web development intern' },
};

export default function ResumeMaker() {
  const [data, setData] = useState<Resume>(emptyResume);
  const [ready, setReady] = useState(false);
  const [saveDraft, setSaveDraft] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState<Output | null>(null);
  const [previewError, setPreviewError] = useState('');
  const [engine, setEngine] = useState<{ build: typeof buildResume } | null>(null);
  const [zoom, setZoom] = useState(false);
  const [notice, setNotice] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const review = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const restored = restoreResume(localStorage);
      if (restored.data) { setData(restored.data); setSaveDraft(!restored.legacy); }
      setSaveMessage(restored.message);
    } catch { setSaveMessage('Device storage is unavailable. You can still create and download a resume.'); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !saveDraft) return;
    const timer = window.setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); setSaveMessage('Draft saved on this device.'); }
      catch { setSaveMessage('Draft could not be saved. Stay on this page until you download.'); }
    }, 400);
    return () => clearTimeout(timer);
  }, [data, saveDraft, ready]);

  useEffect(() => {
    let active = true;
    import('../lib/resume-pdf').then(module => { if (active) setEngine({ build: module.buildResume }); }).catch(() => { if (active) setPreviewError('The PDF tool could not load. Reload this page to try again.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!engine) return;
    const timer = window.setTimeout(() => {
      try { setPreview(engine.build(data)); setPreviewError(''); }
      catch { setPreview(null); setPreviewError('We could not prepare your resume. Shorten the last entry and try again.'); }
    }, 180);
    return () => clearTimeout(timer);
  }, [data, engine]);

  const update = <K extends keyof Resume>(key: K, value: Resume[K]) => { setData(d => ({ ...d, [key]: value })); setDownloaded(false); setNotice(''); };
  const go = (next: number) => { setStep(next); setNotice(''); window.requestAnimationFrame(() => title.current?.focus()); };
  const field = (key: 'name' | 'email' | 'phone' | 'city' | 'linkedin' | 'portfolio' | 'github' | 'summary' | 'skills' | 'softSkills' | 'languages' | 'achievements', label: string, placeholder = '', multiline = false, required = false) => <div className="rb-field" key={key}>
    <label htmlFor={`rb-${key}`}>{label}{required && <span> *</span>}</label>
    {multiline ? <textarea id={`rb-${key}`} value={data[key]} placeholder={placeholder} maxLength={key === 'summary' ? 700 : ['skills', 'softSkills', 'languages'].includes(key) ? 1000 : 2400} rows={key === 'summary' ? 3 : 4} onChange={e => update(key, e.target.value)} /> : <input id={`rb-${key}`} value={data[key]} placeholder={placeholder} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} autoComplete={key === 'name' ? 'name' : key === 'email' ? 'email' : key === 'phone' ? 'tel' : key === 'city' ? 'address-level2' : 'off'} required={required} maxLength={['linkedin', 'portfolio', 'github'].includes(key) ? 240 : 180} onChange={e => update(key, e.target.value)} />}
  </div>;

  const entryFields = (group: EntryGroup) => {
    const config = labels[group];
    const setEntry = (id: string, key: keyof Entry, value: string) => update(group, data[group].map(e => e.id === id ? { ...e, [key]: value } : e));
    return <div className="rb-entries">{data[group].map((entry, index) => <fieldset className="rb-entry" key={entry.id}>
      <legend>{group === 'education' ? 'Education' : group === 'projects' ? 'Project' : 'Experience'} {index + 1}</legend>
      <button type="button" className="rb-remove" aria-label={`Remove ${group} entry ${index + 1}`} onClick={() => update(group, data[group].filter(e => e.id !== entry.id))}><Trash2 size={16} aria-hidden="true" /> Remove</button>
      {(['title', 'subtitle', 'dates', 'details', ...(group === 'projects' ? ['link'] : [])] as (keyof Omit<Entry, 'id'>)[]).map(key => <div className="rb-field" key={key}>
        <label htmlFor={`rb-${group}-${index}-${key}`}>{key === 'link' ? 'Project link (optional)' : config[key]}</label>
        {key === 'details' ? <textarea id={`rb-${group}-${index}-${key}`} value={entry[key]} rows={3} maxLength={2400} placeholder={group === 'projects' ? 'Built a searchable catalogue of 200 books using React and SQL.' : group === 'education' ? 'CGPA: 8.2/10; coursework: data structures, databases' : 'Maintained weekly reports and checked data for missing entries.'} onChange={e => setEntry(entry.id, key, e.target.value)} /> : <input id={`rb-${group}-${index}-${key}`} value={entry[key]} maxLength={key === 'link' ? 240 : 180} placeholder={key === 'title' ? config.example : key === 'dates' ? 'Aug 2023 - May 2027 (expected)' : key === 'link' ? 'https://github.com/yourname/project' : ''} onChange={e => setEntry(entry.id, key, e.target.value)} />}
      </div>)}
    </fieldset>)}<button type="button" className="rb-secondary" disabled={data[group].length >= (group === 'education' ? 8 : 12)} onClick={() => update(group, [...data[group], newEntry()])}><Plus size={16} aria-hidden="true" /> Add {group === 'education' ? 'education' : group === 'projects' ? 'project' : 'experience'}</button></div>;
  };

  const next = (event: FormEvent) => {
    event.preventDefault();
    const issue = resumeIssues(data).find(i => i.step === step);
    if (issue) { setNotice(issue.message); (document.getElementById(`rb-${issue.field}`) ?? title.current)?.focus(); return; }
    go(Math.min(step + 1, 4));
  };
  const download = async () => {
    const issue = resumeIssues(data)[0];
    if (issue) { setStep(issue.step); setNotice(issue.message); window.requestAnimationFrame(() => { title.current?.focus(); document.getElementById(`rb-${issue.field}`)?.focus(); }); return; }
    if (!engine) return;
    setDownloading(true); setNotice('');
    try {
      const result = engine.build(data);
      await result.doc.save(`${data.name.trim().replace(/[^a-z0-9 -]/gi, '').replace(/\s+/g, '-').slice(0, 70) || 'student'}-resume.pdf`, { returnPromise: true });
      setDownloaded(true);
    } catch { setNotice('Download could not start. Please try again.'); }
    finally { setDownloading(false); }
  };
  const clear = () => {
    setSaveDraft(false); setData(emptyResume()); setStep(0); setDownloaded(false); setConfirmClear(false); setNotice('');
    try { clearResumeStorage(localStorage); setSaveMessage('Your draft and details have been cleared.'); }
    catch { setSaveMessage('Form cleared. Clear this site’s storage in your browser to remove an older saved draft.'); }
  };
  const share = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}/resume`); setNotice('Tool link copied. Your resume details are not included.'); }
    catch { setNotice(`Share this tool: ${window.location.origin}/resume`); }
  };

  return <div className="tool-page resume-workspace"><header className="tool-page-heading"><p className="eyebrow">YOUR NEXT CHAPTER</p><h1>Free Resume Maker with PDF Download</h1><p>Build a professional resume step by step, compare four clean templates, preview every A4 page, and download a selectable-text PDF. No account and no server upload.</p><div className="rb-facts"><span>4 templates</span><span>Live A4 preview</span><span>Selectable-text PDF</span></div></header><section className="rb-tool" aria-label="Resume builder">
    <div className="rb-privacy"><div><strong>Your details stay in your browser.</strong><p>We don’t upload your resume details. Save a draft only on a device you trust.</p></div><label><input type="checkbox" checked={saveDraft} disabled={!ready} onChange={e => {
      setSaveDraft(e.target.checked);
      if (!e.target.checked) { try { clearResumeStorage(localStorage); setSaveMessage('Device saving is off. Stay on this page to keep your progress.'); } catch { setSaveMessage('Could not remove the saved draft. Clear this site’s storage in browser settings.'); } }
    }} /> Save draft on this device</label><button type="button" className="rb-text-button" disabled={!ready} onClick={() => setConfirmClear(true)}>Clear my details</button></div>
    <p className="rb-save-state" role="status">{saveMessage || 'Draft saving is off. Your progress stays here until you leave or reload this page.'}</p>
    {confirmClear && <div className="rb-clear" role="group" aria-label="Confirm clearing resume"><p>Clear the form and any saved resume draft from this device?</p><button type="button" className="rb-secondary" onClick={() => setConfirmClear(false)}>Keep working</button><button type="button" className="btn" onClick={clear}>Clear draft</button></div>}
    <nav aria-label="Resume steps" className="rb-steps">{steps.map((label, i) => <button key={label} type="button" aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}><span>{i + 1}</span>{label}</button>)}</nav>
    <div className="rb-workspace">
      <form ref={form} className="rb-form" onSubmit={next} noValidate>
        <p className="eyebrow">Step {step + 1} of 5</p><h2 ref={title} tabIndex={-1}>{steps[step]}</h2>
        <p className="rb-step-help">{['Start with how an employer can reach you. Only your name and email are required here.', 'Add your latest qualification first. Expected graduation dates are welcome.', 'Use specific skills and real projects. A coursework or personal project counts.', 'New to work? Leave this blank. Internships, volunteering, and campus roles count too.', 'Read through each page before downloading. Empty sections stay out of your PDF.'][step]}</p>
        {!ready ? <p role="status">Opening your workspace…</p> : <>
        {step === 0 && <>{field('name', 'Full name', 'Your full name', false, true)}{field('email', 'Email address', 'you@example.com', false, true)}<div className="rb-two">{field('phone', 'Phone (optional)')}{field('city', 'City (optional)')}</div>{field('linkedin', 'LinkedIn URL (optional)', 'https://linkedin.com/in/yourname')}{field('portfolio', 'Portfolio URL (optional)', 'https://yourname.com')}{field('github', 'GitHub URL (optional)', 'https://github.com/yourname')}{field('summary', 'Professional summary (optional)', 'Two sentences about your area of study, relevant skills, and the role you are looking for.', true)}<p className="rb-hint">Leave out your full address, ID numbers, date of birth, and other sensitive details.</p></>}
        {step === 1 && entryFields('education')}
        {step === 2 && <>{field('skills', 'Technical skills (optional)', 'Languages: Python, JavaScript, SQL\nWeb: HTML, CSS, React\nTools: Git, Excel', true)}<p className="rb-hint">Use one category per line, with a colon after its name. A simple list works too. Include skills you can demonstrate.</p>{entryFields('projects')}</>}
        {step === 3 && <>{entryFields('experience')}{field('achievements', 'Certifications & achievements (optional)', 'One per line. Include the issuer and year where relevant.', true)}{field('softSkills', 'Soft skills (optional)', 'Communication, attention to detail, team collaboration', true)}{field('languages', 'Languages (optional)', 'English (Professional), Hindi (Native)', true)}</>}
        {step === 4 && <><fieldset className="rb-templates"><legend>Choose a template</legend>{(['classic', 'modern', 'minimal', 'bold'] as const).map(value => <label key={value}><input type="radio" name="template" checked={data.template === value} onChange={() => update('template', value)} /><strong>{{ classic: 'Classic', modern: 'Modern', minimal: 'Minimal', bold: 'Bold' }[value]}</strong><span>{{ classic: 'Traditional serif type', modern: 'Clean sans-serif type', minimal: 'Compact type with wider margins', bold: 'Larger name and uppercase headings' }[value]}</span></label>)}</fieldset><div className="rb-review-notes"><h3>Before you send</h3><ul><li>Check your email, dates, and links.</li><li>Describe your contribution, not just the project.</li><li>Keep only information relevant to the role.</li><li>Use English / Latin text. Remove emoji and decorative symbols.</li></ul></div>{resumeIssues(data).length > 0 && <div className="rb-issues"><h3>A few details still need attention</h3>{resumeIssues(data).map((issue, i) => <button type="button" key={i} onClick={() => { go(issue.step); setNotice(issue.message); }}>{issue.message} <ArrowRight size={14} aria-hidden="true" /></button>)}</div>}<button type="button" className="btn rb-download" disabled={!engine || downloading || !!previewError} onClick={download}><Download size={17} aria-hidden="true" />{downloading ? 'Preparing PDF…' : 'Download free PDF'}</button><p className="rb-hint">A4 · selectable text · no watermark</p>{downloaded && <div className="rb-success" role="status"><strong>Your PDF download has started.</strong><p>Your resume is ready. You can keep editing and download it again.</p><button type="button" className="rb-text-button" onClick={share}><Share2 size={15} aria-hidden="true" /> Share this free tool</button></div>}</>}
        </>}
        {notice && <p className="rb-notice" role="alert">{notice}</p>}
        <div className="rb-form-actions"><button type="button" className="rb-secondary" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft size={16} aria-hidden="true" /> Back</button>{step < 4 && <button type="submit" className="btn" disabled={!ready}>{step === 3 ? 'Review resume' : 'Continue'} <ArrowRight size={16} aria-hidden="true" /></button>}</div>
        <button type="button" className="rb-mobile-preview rb-text-button" onClick={() => { review.current?.scrollIntoView({ behavior: 'auto', block: 'start' }); review.current?.focus(); }}>View resume preview <ArrowRight size={16} aria-hidden="true" /></button>
      </form>
      <div className="rb-preview" ref={review} tabIndex={-1}>
        <div className="rb-preview-toolbar"><div><h2>Resume preview</h2><p>{preview ? `${preview.pages.length} ${preview.pages.length === 1 ? 'page' : 'pages'} · A4` : 'Preparing page…'}</p></div><button type="button" className="rb-secondary" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? 'Fit to screen' : 'Zoom in'}</button></div>
        <p className="rb-hint">The same layout is used for your PDF. {zoom ? 'Scroll sideways to inspect the page.' : 'On small screens, the page scales to fit.'}</p>
        {previewError && <p role="alert">{previewError}</p>}
        <div className={`rb-preview-scroll ${zoom ? 'rb-zoom' : ''}`} tabIndex={zoom ? 0 : undefined} aria-label="Resume page preview">{preview?.pages.map((lines, index) => <svg className="rb-paper" key={index} viewBox="0 0 595.28 841.89" role="img" aria-label={`Resume page ${index + 1}`} xmlns="http://www.w3.org/2000/svg"><rect width="595.28" height="841.89" fill="white" />{lines.map((line, i) => <text key={i} x={line.x} y={line.y} fill="#191919" fontFamily={preview.font} fontSize={line.size} fontWeight={line.bold ? 'bold' : 'normal'} textLength={line.width || undefined} lengthAdjust="spacingAndGlyphs">{line.text}</text>)}</svg>)}</div>
      </div>
    </div>
  </section></div>;
}
