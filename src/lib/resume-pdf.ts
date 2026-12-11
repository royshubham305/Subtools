import { jsPDF } from 'jspdf';
import type { Resume } from './resume.ts';
import { resumeLink } from './resume-link.ts';

export const PAGE_WIDTH = 595.28;
export const PAGE_HEIGHT = 841.89;
export type ResumeLine = { text: string; x: number; y: number; size: number; bold: boolean; width: number };
const clean = (value: string) => value.replace(/[\u2010-\u2015]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2022/g, '-').replace(/\u2026/g, '...').replace(/[^\x20-\x7e\xa0-\xff\n]/g, '').trim();

/** One coordinate layout drives SVG and selectable PDF text, independent of viewport. */
export function buildResume(data: Resume) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const pages: ResumeLine[][] = [[]];
  const margin = data.template === 'minimal' ? 50 : 44;
  const maxWidth = PAGE_WIDTH - margin * 2;
  const font = data.template === 'classic' ? 'times' : 'helvetica';
  const bodySize = data.template === 'minimal' ? 10 : 10.5;
  const leading = data.template === 'minimal' ? 13 : 13.5;
  let y = 52;
  const setFont = (size: number, bold: boolean) => { doc.setFont(font, bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(25, 25, 25); };
  const split = (value: string, width = maxWidth, size = bodySize, bold = false): string[] => {
    setFont(size, bold);
    return clean(value) ? doc.splitTextToSize(clean(value), width) : [];
  };
  const room = (height: number) => {
    if (y + height > PAGE_HEIGHT - margin) { doc.addPage(); pages.push([]); y = 52; }
  };
  const draw = (text: string, x: number, size = bodySize, bold = false, url?: string) => {
    setFont(size, bold); doc.text(text, x, y);
    const width = doc.getTextWidth(text);
    pages[pages.length - 1].push({ text, x, y, size, bold, width });
    if (url) doc.link(x, y - size, width, size + 3, { url });
  };
  const write = (value: string, size = bodySize, bold = false, centered = false) => {
    for (const line of split(value, maxWidth, size, bold)) {
      room(size * 1.3); setFont(size, bold);
      draw(line, centered ? (PAGE_WIDTH - doc.getTextWidth(line)) / 2 : margin, size, bold);
      y += size * 1.3;
    }
  };
  // Keep headings with an entry title and the initial body lines.
  const heading = (title: string, keep = 42) => { room(36 + keep); y += 12; write(data.template === 'bold' ? title.toUpperCase() : title, data.template === 'minimal' ? 12 : 14, true); y += 5; };
  const rowRoom = (left: string, right: string) => {
    const rightLines = split(right, maxWidth * .38);
    setFont(bodySize, false);
    const width = Math.max(0, ...rightLines.map(line => doc.getTextWidth(line)));
    return Math.max(55, Math.min((Math.max(split(left, width ? maxWidth - width - 18 : maxWidth, bodySize, true).length, rightLines.length) + 1) * leading, 110));
  };
  const row = (left: string, right: string, bold = true) => {
    const rightLines = split(right, maxWidth * .38);
    setFont(bodySize, false);
    const rightWidth = Math.max(0, ...rightLines.map(line => doc.getTextWidth(line)));
    const leftLines = split(left, rightWidth ? maxWidth - rightWidth - 18 : maxWidth, bodySize, bold);
    const count = Math.max(leftLines.length, rightLines.length);
    room(Math.min(count * leading + leading, 110));
    for (let i = 0; i < count; i++) {
      room(leading);
      if (leftLines[i]) draw(leftLines[i], margin, bodySize, bold);
      if (rightLines[i]) { setFont(bodySize, false); draw(rightLines[i], PAGE_WIDTH - margin - doc.getTextWidth(rightLines[i])); }
      y += leading;
    }
  };
  const bullet = (value: string) => {
    const lines = split(value.replace(/^\s*[-•]\s*/, ''), maxWidth - 10);
    room(Math.min(lines.length, 2) * leading);
    lines.forEach((line, index) => {
      room(leading);
      if (!index) draw('-', margin);
      draw(line, margin + 10); y += leading;
    });
  };
  write(data.name || 'Your name', data.template === 'bold' ? 25 : 21, true, true);
  write([data.email, data.phone, data.city].filter(v => v.trim()).join(' | '), 10, false, true);
  const links = [['Portfolio', data.portfolio], ['GitHub', data.github], ['LinkedIn', data.linkedin]]
    .map(([label, value]) => ({ label, url: resumeLink(value) })).filter(link => link.url);
  if (links.length) {
    setFont(10, false);
    const separatorWidth = doc.getTextWidth(' | ');
    const total = links.reduce((sum, link) => sum + doc.getTextWidth(link.label), 0) + separatorWidth * (links.length - 1);
    let x = (PAGE_WIDTH - total) / 2;
    links.forEach((link, index) => {
      draw(link.label, x, 10, false, link.url); x += doc.getTextWidth(link.label);
      if (index < links.length - 1) { draw(' | ', x, 10); x += separatorWidth; }
    });
    y += 13;
  }
  if (data.summary.trim()) { heading('Professional Summary'); write(data.summary); }
  const entries = (key: 'education' | 'projects' | 'experience', label: string) => {
    const items = data[key].filter(e => e.title.trim());
    if (!items.length) return;
    heading(label, rowRoom(items[0].title, key === 'projects' ? items[0].subtitle : items[0].dates) + 1);
    for (const item of items) {
      room(rowRoom(item.title, key === 'projects' ? item.subtitle : item.dates)); row(item.title, key === 'projects' ? item.subtitle : item.dates);
      if (key === 'projects') { if (item.dates.trim()) write(item.dates, 10); }
      else write(item.subtitle);
      if (item.link.trim()) {
        const url = resumeLink(item.link);
        for (const line of split(item.link, maxWidth, 10)) { room(13); draw(line, margin, 10, false, url); y += 13; }
      }
      item.details.split('\n').filter(v => v.trim()).forEach(v => key === 'education' ? write(v) : bullet(v));
      y += 5;
    }
  };
  entries('education', 'Education');
  if (data.skills.trim()) {
    heading('Technical Skills');
    data.skills.split('\n').filter(v => v.trim()).forEach(value => {
      const colon = value.indexOf(':');
      const label = colon > 0 && colon < 45 ? clean(value.slice(0, colon + 1)) : '';
      if (!label) { write(value); return; }
      setFont(bodySize, true);
      const labelWidth = doc.getTextWidth(label + ' ');
      const lines = split(value.slice(colon + 1), maxWidth - labelWidth);
      room(leading); draw(label + ' ', margin, bodySize, true);
      if (!lines.length) y += leading;
      lines.forEach(line => { room(leading); draw(line, margin + labelWidth); y += leading; });
    });
  }
  entries('projects', 'Projects'); entries('experience', 'Experience');
  if (data.achievements.trim()) { heading('Certifications & Achievements'); data.achievements.split('\n').filter(v => v.trim()).forEach(bullet); }
  if (data.softSkills.trim()) { heading('Soft Skills'); write(data.softSkills); }
  if (data.languages.trim()) { heading('Languages'); write(data.languages); }
  doc.setProperties({ title: `${clean(data.name) || 'Student'} - Resume`, subject: 'Resume', author: clean(data.name), creator: 'Resume Builder' });
  return { doc, pages, font: font === 'times' ? 'Times New Roman, serif' : 'Arial, sans-serif' };
}
