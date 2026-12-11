<div align="center">

# SubTools

[![React](https://img.shields.io/badge/React-18-1a1a1a?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-1a1a1a?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![GitHub stars](https://img.shields.io/github/stars/royshubham305/Subtools?style=for-the-badge&logo=github&logoColor=white)](https://github.com/royshubham305/Subtools)

**Image, PDF, and resume tools that run in your browser.**

Pick a file. Do the job. Download the result.

### Your files stay on your device

Most processing happens locally in the browser. Your files are not uploaded to a server to get the work done.

</div>

---

SubTools is a small suite of web tools built with React and Vite. It has an image resizer, an image compressor, a background remover, a PDF editor, and a resume builder.

Open a tool, add your file, make your changes, and download. That is the whole flow. There is a night mode too, for working late.

## Tools

| Tool | Route | What it does |
| --- | --- | --- |
| Home | `/` | Start page with links to every tool |
| Image Resizer | `/resize` | Crop and resize an image, rotate, flip, and download |
| Image Compressor | `/compress` | Make an image smaller, with format and size controls |
| Background Remover | `/remove-background` | Remove the background with AI in the browser, then clean edges by hand |
| PDF Editor | `/pdf` | Merge, split, organise, compress, lock, unlock, and more |
| Resume Builder | `/resume` | Fill a form, pick a template, download a PDF resume |

## Install

Run it yourself from source.

### 1. Install

```bash
git clone https://github.com/royshubham305/Subtools.git
cd Subtools
npm install
```

### 2. Install the background remover models

This step is recommended. The background remover loads its models from `public/models/`.

On Windows PowerShell:

```powershell
./install_models.ps1
```

The script builds `isnet.onnx` and `isnet_quint8.onnx` from chunk files inside `@imgly/background-removal-data`, and copies the ONNX Runtime Web WASM assets into `public/models/onnxruntime-web/`.

### 3. Run

```bash
npm run dev
```

Open the URL shown in the terminal. It is usually `http://localhost:5173`.

## Quick Start

1. Open the home page and pick a tool.
2. Add your image, PDF, or resume details.
3. Make your changes in the tool.
4. Download the finished file.

No account. No upload step for most tools. The work happens in your browser tab.

## Image Resizer

Upload an image, then crop and resize it with common aspect ratios like 1:1, 16:9, and 9:16. You can rotate, flip, reset, and download.

Built with `cropperjs`, which gives the crop box and the transforms. The app exports the cropped canvas and starts the download.

Key file: [src/components/ImageResizer.tsx](src/components/ImageResizer.tsx)

## Image Compressor

Upload an image, choose the output format like JPG or PNG, and set how much to compress. You can also set a max width and height. Then download a smaller image.

Built with `compressorjs`, which re encodes the image at the quality and format you picked. It also tries more than one compression when you give it a target size.

Key file: [src/components/ImageCompressor.tsx](src/components/ImageCompressor.tsx)

## Background Remover

Upload an image and the background is removed for you, in the browser. You can clean the edges after. There is also a manual mode with a brush to erase or restore, with undo and redo. Export is a PNG with transparency.

Built with `@imgly/background-removal`, running locally with WASM and ONNX models. Models load from `/models/`, copied there by `install_models.ps1`. Manual cleanup uses an HTML canvas with an undo and redo stack.

Key file: [src/components/BackgroundRemover.tsx](src/components/BackgroundRemover.tsx)

### Headers the background remover needs

Some background removal runtimes work best, or only, when `crossOriginIsolated` is on. In dev, `vite.config.ts` sets these headers:

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

If you deploy the site, make sure your host sends the same headers.

Key file: [vite.config.ts](vite.config.ts)

## PDF Editor

The PDF page holds several tools in one place. Click a tool name and it opens full screen.

| Tool | What it does |
| --- | --- |
| Images to PDF | Upload images, preview them, remove the ones you do not want, and generate one PDF |
| Merge PDFs | Upload PDFs, drag them into order, and merge them into one file |
| Extract Images | Upload a PDF, pick pages from thumbnails, and export them as JPG or PNG, in a ZIP when needed |
| Compress PDF | Upload a PDF, choose a level or target size, and export a smaller PDF |
| Lock and Unlock PDF | Add password protection, or remove it when you have the correct password |
| Organise PDF | Reorder pages, rotate them, remove or restore pages, then export |
| Split PDF | Split by ranges like `1-3,5,7-9`, or split every page. Output is one PDF or a ZIP of PDFs |

Built with `pdf-lib` to create and edit PDFs, `pdfjs-dist` and `react-pdf` to render pages and thumbnails, `@hello-pangea/dnd` for drag reorder, and `@neslinesli93/qpdf-wasm` as a WASM PDF utility.

Key file: [src/components/PdfEditor.tsx](src/components/PdfEditor.tsx)

## Resume Builder

Fill the form step by step. Personal Info, Education, Experience, Projects, Skills, Certifications, and Achievements. Then preview your resume in a template, Classic, Modern, Minimal, or Bold, and download it as a PDF.

The preview is a styled HTML layout. Export uses `html2canvas` to capture the preview and `jspdf` to make the PDF.

Key files: [src/components/ResumeMaker.tsx](src/components/ResumeMaker.tsx) and [src/components/resume/ResumePreview.tsx](src/components/resume/ResumePreview.tsx)

## Built with

- React 18 and React DOM, with Vite 5 and `@vitejs/plugin-react`
- `react-router-dom` for routing
- Tailwind CSS, PostCSS, and Autoprefixer, plus `src/index.css`
- `lucide-react` for icons
- `file-saver` to save files, and `jszip` for ZIP exports

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local dev server |
| `npm run build` | Build for production, output goes to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run lint checks |
| `npm run test:resume` | Run the resume tests |

## Deploy notes

Static files in `public/` are copied to `dist/` at build time. That includes `public/sitemap.xml`, served at `/sitemap.xml`, and `public/robots.txt`, served at `/robots.txt`.

The sitemap URLs are relative paths right now, like `/pdf`. If you deploy to production and want full addresses in the sitemap, update `public/sitemap.xml` with your domain.

Send the COOP and COEP headers listed above from your host, or the background remover may not work at full speed, or at all.

## Limits, stated plainly

- Most processing is local, in your browser. Heavy work, like background removal, depends on your device and your browser.
- The background remover needs its models in `public/models/`. Run the install script first, or that tool will not load its models.
- The model install script given here is for Windows PowerShell.
- Unlocking a PDF needs the correct password. This tool does not guess passwords.

## Project structure

```text
public/
  models/                 Background remover models and ONNX runtime assets
  robots.txt
  sitemap.xml
src/
  components/
    PdfEditor.tsx
    ResumeMaker.tsx
    BackgroundRemover.tsx
    ImageResizer.tsx
    ImageCompressor.tsx
    UploadProgress.tsx
    DownloadProgress.tsx
    resume/               Resume form sections and preview templates
  App.tsx                 Router and home page
  index.css               Tailwind and custom component styles
  main.tsx
```

## Privacy

This project is built to process files locally in the browser. For background removal, the AI models load from your own site at `/models/`, and the work runs on the device.

For the best support with advanced WASM features, use the COOP and COEP headers in production.

## License

Private. All rights reserved.
