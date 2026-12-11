# Resume Maker

The `/resume` route adapts the CC Foundation resume workflow to SubTools.

- Five steps with labeled fields, section navigation, inline validation and live A4 preview.
- Classic, Modern, Minimal and Bold templates. All four use selectable PDF text, automatic pagination and clickable links.
- Preview and export share the same page coordinates; mobile preview scales without changing the document layout. Zoom scrolls within the preview.
- Summary, portfolio, GitHub, categorized technical skills, soft skills and languages are optional. Empty sections are omitted.
- New drafts are not saved by default. Device saving uses `subtools-resume-draft-v1` and validates restored data.
- Existing `resume_data` drafts are imported, including certifications and achievements. The original keys remain untouched during import. Saving new edits requires opting in; clearing a draft or turning device saving off removes only the resume storage keys.
- English/Latin text is supported by the built-in PDF fonts. Unsupported symbols and invalid links are flagged before download.

## Verification

Run `npm run test:resume` with Node 22.6 or newer and `npm run build`.

The 15 tests cover validation, legacy migration, corrupt drafts, storage isolation, links, all four templates, fixed A4 coordinates and long-content pagination without text loss.

Browser verification covered five-step completion, validation, template switching, download, and responsive widths of 375, 768, 1024 and 1440 pixels. Preview zoom stays within its container. A browser-downloaded sample was rendered and its text extracted successfully.

The existing project-wide TypeScript errors in the PDF editor integration and unused imports in the old resume form files remain unrelated to this change. Targeted lint checks pass for the new builder and supporting modules.
