import React from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { ImageIcon, FileText, FileEdit, ScrollText, Menu, X, Linkedin, Instagram, ArrowRight, ArrowUpRight, Shield, Globe, Wand2, ChevronDown, Moon, Sun } from 'lucide-react';
import ImageResizer from './components/ImageResizer';
import ImageCompressor from './components/ImageCompressor';
import PdfEditor from './components/PdfEditor';
import BackgroundRemover from './components/BackgroundRemover';
import ResumeMaker from './components/ResumeMaker';

const tools = [
  { path: '/resize', icon: ImageIcon, label: 'Resize', title: 'Image Resizer', category: 'IMAGE', description: 'The right size, every time. Crop, rotate, and resize to your exact dimensions.', detail: 'Custom dimensions · Aspect ratios' },
  { path: '/compress', icon: FileText, label: 'Compress', title: 'Image Compressor', category: 'IMAGE', description: 'Smaller files, ready to share. Set the quality or choose a target file size.', detail: 'Quality control · Target file size' },
  { path: '/resume', icon: ScrollText, label: 'Resume', title: 'Resume Builder', category: 'DOCUMENT', description: 'Put your experience on paper. Build your resume one section at a time.', detail: '4 templates · PDF export' },
  { path: '/pdf', icon: FileEdit, label: 'PDF Editor', title: 'PDF Editor', category: 'DOCUMENT', description: 'Get your documents in order. Merge, split, compress, and organize PDFs.', detail: '8 tools · One workspace' },
  { path: '/remove-background', icon: Wand2, label: 'Background', title: 'Background Remover', category: 'IMAGE', description: 'Keep the subject. Remove the background automatically or refine it by hand.', detail: 'Auto removal · Manual cleanup' },
];

const pageMeta: Record<string, { title: string; description: string; name: string }> = {
  '/': { title: 'SubTools — Private Image, PDF & Resume Tools', description: 'Free browser-based tools to resize and compress images, edit PDFs, remove backgrounds, and create a resume. No account, no file uploads, no application backend.', name: 'SubTools' },
  '/resize': { title: 'Free Image Resizer & Cropper — SubTools', description: 'Resize, crop, rotate, and flip JPG, PNG, and WebP images in your browser. Choose exact dimensions or common aspect ratios without uploading your file.', name: 'Image Resizer and Cropper' },
  '/compress': { title: 'Free Image Compressor to Target KB — SubTools', description: 'Compress JPG, PNG, and WebP images to a target file size, adjust quality, resize dimensions, and download the result privately in your browser.', name: 'Image Compressor' },
  '/resume': { title: 'Free Resume Maker with PDF Download — SubTools', description: 'Create a professional resume with four templates, live A4 preview, optional local draft saving, and selectable-text PDF export. No account or server upload.', name: 'Resume Maker' },
  '/pdf': { title: 'Free PDF Editor: Merge, Split & Compress — SubTools', description: 'Merge, split, organize, compress, lock, unlock, and extract images from PDFs directly in your browser without uploading documents to an application server.', name: 'PDF Editor' },
  '/remove-background': { title: 'Private Background Remover — SubTools', description: 'Remove an image background with a model that runs locally in your browser, refine edges manually, and download a transparent PNG without sending the image to a cloud AI service.', name: 'Background Remover' },
  '/privacy': { title: 'Privacy Policy — SubTools', description: 'Learn how SubTools keeps file processing in your browser and what limited information may be handled by local storage and the hosting provider.', name: 'Privacy Policy' },
  '/terms': { title: 'Terms of Use — SubTools', description: 'Read the terms that apply when using the free browser-based image, PDF, and resume tools provided by SubTools.', name: 'Terms of Use' },
  '/disclaimer': { title: 'Disclaimer — SubTools', description: 'Review important limitations for document conversion, image processing, resume creation, and password-protected PDF tools.', name: 'Disclaimer' },
};

function PageMetadata() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    const meta = pageMeta[pathname] ?? { title: 'Page Not Found — SubTools', description: 'The requested SubTools page could not be found.', name: 'SubTools' };
    const canonical = `${window.location.origin}${pathname === '/' ? '/' : pathname}`;
    document.title = meta.title;
    const setMeta = (key: string, value: string, property = false) => {
      const attribute = property ? 'property' : 'name';
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.appendChild(element); }
      element.content = value;
    };
    setMeta('description', meta.description);
    setMeta('og:title', meta.title, true);
    setMeta('og:description', meta.description, true);
    setMeta('og:type', 'website', true);
    setMeta('og:url', canonical, true);
    setMeta('twitter:card', 'summary');
    setMeta('twitter:title', meta.title);
    setMeta('twitter:description', meta.description);
    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) { canonicalLink = document.createElement('link'); canonicalLink.rel = 'canonical'; document.head.appendChild(canonicalLink); }
    canonicalLink.href = canonical;
    let structuredData = document.head.querySelector<HTMLScriptElement>('#subtools-structured-data');
    if (!structuredData) { structuredData = document.createElement('script'); structuredData.id = 'subtools-structured-data'; structuredData.type = 'application/ld+json'; document.head.appendChild(structuredData); }
    structuredData.text = JSON.stringify({ '@context': 'https://schema.org', '@type': pathname === '/' ? 'WebSite' : 'WebApplication', name: meta.name, url: canonical, description: meta.description, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } });
  }, [pathname]);
  return null;
}

function App() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isDark, setIsDark] = React.useState(() => {
    const saved = localStorage.getItem('subtools-theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    localStorage.setItem('subtools-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const themeToggle = (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setIsDark((current) => !current)}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
      <span className="theme-toggle-label">{isDark ? 'Light' : 'Night'}</span>
    </button>
  );
  return (
    <BrowserRouter>
      <PageMetadata />
      <div className="app-shell">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <header className="site-header">
          <div className="header-inner">
            <Link to="/" className="brand" onClick={() => setIsMenuOpen(false)} aria-label="SubTools home">
              <span className="brand-mark"><FileEdit size={21} aria-hidden="true" /></span>SubTools<span className="brand-dot">.</span>
            </Link>
            <nav className="desktop-nav" aria-label="Main navigation">
              {tools.map(item => <NavLink key={item.path} to={item.path} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><item.icon size={16} aria-hidden="true" />{item.label}</NavLink>)}
            </nav>
            <div className="header-actions">
              {themeToggle}
              <button className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={isMenuOpen} aria-controls="mobile-navigation">{isMenuOpen ? <X /> : <Menu />}</button>
            </div>
          </div>
          {isMenuOpen && <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">{tools.map(item => <NavLink key={item.path} to={item.path} onClick={() => setIsMenuOpen(false)} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><item.icon size={18} aria-hidden="true" />{item.title}</NavLink>)}</nav>}
        </header>
        <main id="main-content" className="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/resize" element={<ImageResizer />} />
            <Route path="/compress" element={<ImageCompressor />} />
            <Route path="/resume" element={<ResumeMaker />} />
            <Route path="/pdf" element={<PdfEditor />} />
            <Route path="/remove-background" element={<BackgroundRemover />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="/disclaimer" element={<LegalPage kind="disclaimer" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <div><Link to="/" className="footer-brand">SubTools.</Link><p>Everyday tools for images & documents.</p></div>
          <nav className="footer-links" aria-label="Legal"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/disclaimer">Disclaimer</Link></nav>
          <div className="footer-meta"><span>© {new Date().getFullYear()} SubTools</span><a href="https://www.linkedin.com/in/royshubham305" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a><a href="https://www.instagram.com/royshubham305" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={18} /></a></div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

function Home() {
  const [openDetail, setOpenDetail] = React.useState<string | null>(null);
  return <div className="home">
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy"><p className="eyebrow"><span />THE EVERYDAY TOOLKIT</p><h1 id="home-title">Small tasks.<br />Well handled.</h1><p className="hero-description">A little less friction for your files. Resize images, tidy up PDFs, and build your next resume—all in your browser.</p><div className="hero-actions"><a href="#tools" className="primary-link">Find your tool <ArrowRight size={18} /></a><a href="https://github.com/royshubham305" target="_blank" rel="noreferrer" className="text-link">View on GitHub <ArrowUpRight size={16} /></a></div></div>
      <aside className="hero-note"><span className="note-number">05 /</span><p>Useful tools. <br />One place.</p><div className="note-rule" /><span>No account required.<br />Just open a tool and get to work.</span><Link to="/resume">Try the resume builder <span className="beta-label">BETA</span><ArrowUpRight size={16} /></Link></aside>
    </section>
    <section id="tools" className="tool-section" aria-labelledby="tools-title"><div className="section-heading"><div><p className="eyebrow">MADE FOR THE TASK AT HAND</p><h2 id="tools-title">What are you working on?</h2></div><span className="section-count">5 tools, ready when you are</span></div>
      <div className="tool-grid">{tools.map((tool, index) => <Link key={tool.path} to={tool.path} className="tool-card"><div className="tool-card-top"><span className="tool-icon"><tool.icon size={24} strokeWidth={1.6} aria-hidden="true" /></span><span className="tool-category">{tool.category} / 0{index + 1}</span></div><h3>{tool.title}{tool.path === '/resume' && <span className="beta-label">BETA</span>}</h3><p>{tool.description}</p><div className="tool-card-bottom"><span>{tool.detail}</span></div></Link>)}<div className="tool-note"><Shield size={25} strokeWidth={1.5} aria-hidden="true" /><h3>Your files. Your workspace.</h3><p>Work with your images and documents right here in your browser.</p><span><Globe size={16} aria-hidden="true" />No installation needed</span></div></div>
    </section>
    <section className="privacy-promise" aria-labelledby="privacy-promise-title">
      <div className="privacy-promise-heading"><p className="eyebrow">WHY SUBTOOLS</p><h2 id="privacy-promise-title">Your file should stay your file.</h2><p>These tools do their work in your browser. There is no SubTools account, no application database, and no reason to hand your documents to us.</p></div>
      <div className="privacy-points">
        <article><span>01</span><h3>No file uploads</h3><p>Your images, PDFs, and resume details are processed on your device.</p></article>
        <article><span>02</span><h3>No account or backend</h3><p>Open a tool and use it. There is no sign-up flow and no application server storing your work.</p></article>
        <article><span>03</span><h3>No cloud AI</h3><p>The background-removal model runs locally in your browser. Your image is not sent to an external AI service.</p></article>
      </div>
    </section>
    <section className="tool-guide" aria-labelledby="guide-title"><div className="guide-heading"><p className="eyebrow">A CLOSER LOOK</p><h2 id="guide-title">A tool for <br />each little job.</h2><p>See what’s included before you start.</p></div><div className="guide-items">
        {(
          [
            {
              key: 'pdf',
              title: 'PDF Editor',
              icon: FileEdit,
              description: 'Everything you need to edit and generate PDFs directly in the browser.',
              bullets: [
                'Images to PDF: convert photos into a single PDF.',
                'Merge PDFs: combine multiple PDFs and reorder before merge.',
                'Extract Images: pick pages and export images as JPG/PNG.',
                'Compress PDF: reduce PDF size with a quality slider/target.',
                'Unlock PDF: remove password protection (with password).',
                'Lock PDF: add a password to protect a PDF.',
                'Organize PDF: reorder, rotate, remove pages, export new PDF.',
                'Split PDF: split by ranges or every page (PDF/ZIP output).',
              ],
            },
            {
              key: 'resume',
              title: 'Resume Builder',
              icon: ScrollText,
              description: 'Step-by-step resume maker with multiple preview templates and PDF export.',
              bullets: [
                'Five steps: Your details → Education → Skills & projects → Experience & extras → Review & download.',
                'Preview templates: Classic, Modern, Minimal, Bold.',
                'Live A4 preview and selectable-text PDF download, with optional device saving.',
              ],
            },
            {
              key: 'bg',
              title: 'Background Remover',
              icon: Wand2,
              description: 'Remove image backgrounds quickly for product photos, profiles, and designs.',
              bullets: ['Automatic background removal.', 'Manual cleanup tools for better accuracy.'],
            },
            {
              key: 'resize',
              title: 'Image Resizer',
              icon: ImageIcon,
              description: 'Resize and crop images for social media, websites, and apps.',
              bullets: ['Resize by pixels and common aspect ratios.', 'Crop with preview before export.'],
            },
            {
              key: 'compress',
              title: 'Image Compressor',
              icon: FileText,
              description: 'Reduce image file size while keeping good visual quality.',
              bullets: ['Adjust compression level.', 'Download smaller images faster for the web.'],
            },
          ] as const
        ).map((item) => (
          <div key={item.key} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-4">
            <button
              type="button"
              onClick={() => setOpenDetail((prev) => (prev === item.key ? null : item.key))}
              className="w-full px-6 py-5 flex items-center justify-between text-left"
              aria-expanded={openDetail === item.key}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-slate-50 text-slate-700 border border-slate-100">
                  <item.icon className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-lg font-bold text-slate-900">{item.title}</div>
                  <div className="text-sm text-slate-600">{item.description}</div>
                </div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openDetail === item.key ? 'rotate-180' : ''}`} />
            </button>

            {openDetail === item.key && (
              <div className="px-6 pb-6">
                <ul className="mt-2 space-y-2 text-sm text-slate-700">
                  {item.bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}

    </div></section>
  </div>;
}

const legalContent = {
  privacy: {
    eyebrow: 'YOUR PRIVACY',
    title: 'Privacy Policy',
    intro: 'SubTools is designed to process your files in your browser. We do not operate an account system or intentionally collect the files you edit.',
    sections: [
      ['Files you use', 'Image, PDF, and resume operations run locally in your browser. Your selected files are not intentionally uploaded to a SubTools server.'],
      ['Saved preferences', 'Your theme choice and any resume draft you explicitly choose to save may be stored in your browser’s local storage. You can clear this data through your browser settings or the relevant in-app controls.'],
      ['Third-party links', 'Links to GitHub and social profiles take you to third-party websites. Their own privacy policies apply once you leave SubTools.'],
      ['Hosting and technical logs', 'The hosting provider may process standard technical information such as IP address, browser type, timestamps, and security logs. Review your chosen host’s policy before publishing.'],
      ['Contact and changes', 'Questions can be sent through the linked GitHub or social profile. This policy may be updated as the service changes. The effective date appears below.'],
    ],
  },
  terms: {
    eyebrow: 'SITE RULES',
    title: 'Terms of Use',
    intro: 'By using SubTools, you agree to use the service lawfully and accept that browser-based file processing can have technical limitations.',
    sections: [
      ['Permitted use', 'You may use the tools for files you own or have permission to process. Do not use the service to violate copyright, privacy, security, or other applicable laws.'],
      ['Your responsibility', 'You are responsible for checking generated files, keeping backups, and confirming that outputs meet the requirements of any employer, institution, portal, or other recipient.'],
      ['Availability', 'The service is provided as available and may change, experience interruptions, or stop supporting a browser or file format without notice.'],
      ['No warranties', 'To the fullest extent permitted by law, SubTools makes no guarantee that outputs will be error-free, lossless, secure, or suitable for a particular purpose.'],
      ['Limitation of liability', 'To the fullest extent permitted by law, SubTools is not liable for lost files, rejected documents, lost profits, or indirect damages arising from use of the service.'],
    ],
  },
  disclaimer: {
    eyebrow: 'PLEASE REVIEW',
    title: 'Disclaimer',
    intro: 'SubTools provides general-purpose file utilities. Results should always be reviewed before professional, legal, academic, employment, or official use.',
    sections: [
      ['Resume content', 'Resume templates and formatting tools do not provide career, recruitment, or legal advice and do not guarantee interviews or employment.'],
      ['PDF and image results', 'Compression, conversion, background removal, and PDF editing may change quality, metadata, layout, transparency, or compatibility. Keep the original file and inspect every output.'],
      ['Password tools', 'Only lock or unlock documents you are authorized to modify. Password protection strength and compatibility can vary between PDF readers.'],
      ['No professional advice', 'Nothing on this site is legal, financial, employment, or other professional advice. Consult a qualified professional when a decision has material consequences.'],
    ],
  },
} as const;

function LegalPage({ kind }: { kind: keyof typeof legalContent }) {
  const page = legalContent[kind];
  return <article className="legal-page">
    <p className="eyebrow">{page.eyebrow}</p>
    <h1>{page.title}</h1>
    <p className="legal-intro">{page.intro}</p>
    <p className="legal-date">Effective October 26, 2026</p>
    <div className="legal-sections">{page.sections.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}</div>
  </article>;
}

function NotFound() {
  return <section className="legal-page" aria-labelledby="not-found-title">
    <p className="eyebrow">404 / NOT FOUND</p>
    <h1 id="not-found-title">That page isn’t here.</h1>
    <p className="legal-intro">The address may have changed, or the page may no longer exist.</p>
    <Link to="/" className="primary-link not-found-link">Back to all tools <ArrowRight size={18} aria-hidden="true" /></Link>
  </section>;
}
export default App;
