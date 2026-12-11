import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildResume, PAGE_WIDTH, PAGE_HEIGHT } from '../src/lib/resume-pdf.ts';
import { emptyResume, resumeSchema, resumeIssues, migrateLegacyResume, restoreResume, clearResumeStorage, STORAGE_KEY } from '../src/lib/resume.ts';

const oldDraft = () => ({
  personalInfo: { name: 'Aarav Sharma', email: 'aarav@example.com', phone: '1234567890', location: 'Pune', github: 'https://github.com/example' },
  education: [{ school: 'Sample College', degree: 'B.Tech', year: '2027' }],
  experience: [{ company: 'Sample Co', position: 'Intern', duration: '2026', description: 'Maintained reports.' }],
  projects: [{ title: 'Library', technologies: 'React', description: 'Built a catalogue.' }],
  technicalSkills: ['React', 'SQL'], certifications: ['Database certificate 2026'], achievements: ['Project award'],
});

test('legacy migration preserves every section and all four template choices', () => {
  for (const template of ['classic', 'modern', 'minimal', 'bold']) {
    const data = migrateLegacyResume(oldDraft(), template);
    assert.equal(data.template, template);
    assert.equal(data.city, 'Pune');
    assert.equal(data.education[0].subtitle, 'Sample College');
    assert.equal(data.experience[0].details, 'Maintained reports.');
    assert.equal(data.projects[0].subtitle, 'React');
    assert.equal(data.skills, 'React\nSQL');
    assert.equal(data.achievements, 'Database certificate 2026\nProject award');
    assert.equal(resumeIssues(data).length, 0);
  }
  assert.equal(migrateLegacyResume({ personalInfo: null }, 'classic'), null);
});

test('restoration is safe for corrupt drafts and clearing touches only resume keys', () => {
  const values = new Map([['resume_data', JSON.stringify(oldDraft())], ['resume_template', 'bold'], ['resume_step', '5'], ['other-tool-state', 'keep']]);
  const storage = { getItem: key => values.get(key) ?? null, removeItem: key => values.delete(key) };
  assert.equal(restoreResume(storage).legacy, true);
  assert.ok(values.has('resume_data'));
  values.set(STORAGE_KEY, '{broken');
  assert.equal(restoreResume(storage).data, undefined);
  assert.equal(values.get(STORAGE_KEY), '{broken');
  values.set(STORAGE_KEY, JSON.stringify({ ...emptyResume(), name: 'New draft' }));
  assert.equal(restoreResume(storage).data.name, 'New draft');
  clearResumeStorage(storage);
  assert.deepEqual([...values], [['other-tool-state', 'keep']]);
});

test('project links are validated before export', () => {
  const data = student();
  data.projects[0].link = 'javascript:alert(1)';
  assert.ok(resumeIssues(data).some(issue => issue.field === 'projects-0-link'));
});

const student = () => ({ ...emptyResume(), name: 'Aarav Sharma', email: 'aarav@example.com', city: 'Pune', education: [{ id: 'education-1', title: 'B.Tech in Computer Science', subtitle: 'Sample Institute of Technology', dates: '2023 - 2027 (expected)', details: 'CGPA: 8.2/10', link: '' }], skills: 'Python, SQL, React, Git', projects: [{ id: 'project-1', title: 'Campus Library Catalogue', subtitle: 'React, SQL', dates: '2026', details: 'Built a searchable catalogue of 200 books.\nAdded keyboard navigation and tested with five classmates.', link: 'https://example.com/library' }] });

test('freshers can omit work experience; incomplete drafts cannot download', () => {
  assert.equal(resumeIssues(student()).length, 0);
  assert.ok(resumeIssues(emptyResume()).length >= 3);
  assert.ok(resumeIssues({ ...student(), email: 'invalid' }).some(e => e.field === 'email'));
  assert.ok(resumeIssues({ ...student(), name: 'Name 🚀' }).some(e => e.field === 'name'));
});
test('saved data is versioned, bounded, and validated', () => {
  assert.equal(resumeSchema.safeParse(student()).success, true);
  assert.equal(resumeSchema.safeParse({ ...student(), version: 2 }).success, false);
  assert.equal(resumeSchema.safeParse({ ...student(), education: 'not-an-array' }).success, false);
  assert.equal(resumeSchema.safeParse({ ...student(), summary: 'x'.repeat(701) }).success, false);
});
test('older drafts restore new optional sections; profile URLs reject unsafe or invalid values', () => {
  const old = student();
  delete old.github; delete old.softSkills; delete old.languages;
  const restored = resumeSchema.parse(old);
  assert.equal(restored.github, ''); assert.equal(restored.softSkills, ''); assert.equal(restored.languages, '');
  for (const github of ['javascript:alert(1)', 'not a website', 'https://user:password@example.com']) {
    assert.ok(resumeIssues({ ...student(), github }).some(i => i.field === 'github'));
  }
});
test('reference layout centers identity, aligns dates, includes optional sections and PDF links', () => {
  const data = { ...student(), github: 'https://github.com/example', linkedin: 'https://linkedin.com/in/example', portfolio: 'https://example.com', softSkills: 'Communication, teamwork', languages: 'English (Professional)', skills: 'Languages: Python, SQL\nTools: Git, Excel' };
  const result = buildResume(data);
  const lines = result.pages.flat();
  const name = lines.find(l => l.text === data.name);
  assert.ok(Math.abs(name.x + name.width / 2 - PAGE_WIDTH / 2) < .01);
  const date = lines.find(l => l.text === data.education[0].dates);
  const qualification = lines.find(l => l.text === data.education[0].title);
  assert.equal(date.y, qualification.y);
  assert.ok(qualification.x + qualification.width < date.x);
  for (const section of ['Technical Skills', 'Soft Skills', 'Languages']) assert.ok(lines.some(l => l.text === section));
  assert.ok(lines.find(l => l.text.trim() === 'Languages:').bold);
  const pdf = result.doc.output();
  for (const url of [data.github, data.linkedin, data.portfolio]) assert.ok(pdf.includes(url));
});
for (const template of ['classic', 'modern', 'minimal', 'bold']) {
  test(`${template}: fixed A4, omitted empty sections, deterministic preview coordinates`, () => {
    const a = buildResume({ ...student(), template });
    const b = buildResume({ ...student(), template });
    assert.deepEqual(a.pages, b.pages);
    assert.equal(a.pages.length, 1);
    assert.ok(Math.abs(a.doc.internal.pageSize.getWidth() - PAGE_WIDTH) < .1);
    assert.ok(Math.abs(a.doc.internal.pageSize.getHeight() - PAGE_HEIGHT) < .1);
    const text = a.pages.flat().map(line => line.text).join('\n');
    assert.ok(text.toLowerCase().includes('education') && text.toLowerCase().includes('projects') && text.includes('Aarav Sharma'));
    assert.ok(!text.includes('Experience') && !text.includes('CC Foundation'));
    assert.ok(a.doc.output().startsWith('%PDF-'));
  });
  test(`${template}: long content paginates within margins without losing text`, () => {
    const data = student();
    data.name = 'Aarav '.repeat(25);
    data.projects = Array.from({ length: 8 }, (_, i) => ({ id: `p${i}`, title: `Project ${i + 1}`, subtitle: 'Research and development', dates: '2026', link: 'https://example.com/' + 'long-path-'.repeat(18), details: Array.from({ length: 9 }, (_, j) => `Unique-${i}-${j}: Implemented and documented a practical feature with thorough testing and feedback.`).join('\n') }));
    const result = buildResume({ ...data, template });
    assert.ok(result.pages.length >= 2);
    assert.equal(result.doc.getNumberOfPages(), result.pages.length);
    const text = result.pages.flat().map(l => l.text).join('\n');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) assert.ok(text.includes(`Unique-${i}-${j}`));
    for (const page of result.pages) {
      assert.ok(page.length > 0);
      for (const line of page) {
        assert.ok(line.y >= 44 && line.y < PAGE_HEIGHT - 44);
        assert.ok(line.x + line.width <= PAGE_WIDTH - 43);
      }
      assert.ok(!['Education', 'Skills', 'Projects', 'Experience'].includes(page.at(-1).text));
    }
  });
}
