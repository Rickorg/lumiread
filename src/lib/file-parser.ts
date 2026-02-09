// LUMIREAD — FILE PARSING UTILITIES
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { UploadedFileType } from './upload-types';

// PDF.js type definitions (loose types to avoid conflicts)
interface PDFTextItem {
  str: string;
}

export interface ParsedChapter {
  title: string;
  content: string;
  startPage?: number;
}

export interface ParsedFileContent {
  content: string;
  wordCount: number;
  title?: string;
  author?: string;
  chapters?: ParsedChapter[];
  totalPages?: number;
}

export async function parseFile(file: File, fileType: UploadedFileType): Promise<ParsedFileContent> {
  switch (fileType) {
    case 'txt':
      return parseTxtFile(file);
    case 'html':
      return parseHtmlFile(file);
    case 'pdf':
      return parsePdfFile(file);
    case 'epub':
      return parseEpubFile(file);
    case 'docx':
      return parseDocxFile(file);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

async function parseTxtFile(file: File): Promise<ParsedFileContent> {
  const content = await file.text();
  const wordCount = countWords(content);
  const chapters = detectChaptersFromText(content);

  return {
    content,
    wordCount,
    chapters: chapters.length > 1 ? chapters : undefined,
    totalPages: Math.ceil(wordCount / 250),
  };
}

async function parseHtmlFile(file: File): Promise<ParsedFileContent> {
  const html = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const title = doc.querySelector('title')?.textContent || undefined;
  const bodyText = doc.body?.textContent || '';
  const content = bodyText.trim();
  const wordCount = countWords(content);

  return {
    content: doc.body?.innerHTML || html,
    wordCount,
    title,
    totalPages: Math.ceil(wordCount / 250),
  };
}

// Load PDF.js from CDN - this is more reliable than npm package in browsers
async function loadPdfJsFromCDN(): Promise<any> {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (typeof window !== 'undefined' && (window as any).pdfjsLib) {
      return resolve((window as any).pdfjsLib);
    }

    // Create script element
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;

    script.onload = () => {
      const pdfjsLib = (window as any).pdfjsLib;
      if (pdfjsLib) {
        // Configure worker
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjsLib);
      } else {
        reject(new Error('PDF.js loaded but pdfjsLib not found'));
      }
    };

    script.onerror = () => {
      reject(new Error('Failed to load PDF.js from CDN'));
    };

    document.head.appendChild(script);
  });
}

async function parsePdfFile(file: File): Promise<ParsedFileContent> {
  try {
    console.log('Starting PDF parse for:', file.name, 'Size:', file.size);

    // Load PDF.js from CDN
    const pdfjsLib = await loadPdfJsFromCDN();
    console.log('PDF.js loaded successfully');

    // Read file
    const arrayBuffer = await file.arrayBuffer();
    console.log('File read as ArrayBuffer, size:', arrayBuffer.byteLength);

    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    const totalPages = pdf.numPages;
    console.log('PDF loaded, pages:', totalPages);

    let fullContent = '';
    const chapters: ParsedChapter[] = [];

    // Extract text from each page
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();

        const pageText = textContent.items
          .map((item: PDFTextItem) => item.str || '')
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (pageText) {
          fullContent += pageText + '\n\n';
        }

        // Log progress every 10 pages
        if (pageNum % 10 === 0) {
          console.log(`Processed ${pageNum}/${totalPages} pages`);
        }
      } catch (pageError) {
        console.warn(`Error on page ${pageNum}:`, pageError);
      }
    }

    console.log('Text extraction complete, content length:', fullContent.length);

    // Check if we got content
    const wordCount = countWords(fullContent);

    if (wordCount < 50) {
      // Very little text - might be scanned
      return {
        content: `This PDF "${file.name}" appears to contain mostly images or scanned content.\n\n${totalPages} pages were processed but only ${wordCount} words of text were found.\n\nFor scanned documents, OCR technology would be needed to extract the text.`,
        wordCount: wordCount || 20,
        title: file.name.replace(/\.pdf$/i, ''),
        totalPages,
      };
    }

    // Detect or create chapters
    const detectedChapters = detectChaptersFromText(fullContent);
    if (detectedChapters.length > 1) {
      chapters.push(...detectedChapters);
    } else {
      // Split into sections by page groups
      const paragraphs = fullContent.split('\n\n').filter(p => p.trim().length > 20);
      const numSections = Math.min(Math.ceil(totalPages / 10), 15);
      const paraPerSection = Math.ceil(paragraphs.length / numSections);

      for (let i = 0; i < paragraphs.length && chapters.length < numSections; i += paraPerSection) {
        const sectionContent = paragraphs.slice(i, i + paraPerSection).join('\n\n');
        if (sectionContent.trim()) {
          chapters.push({
            title: `Part ${chapters.length + 1}`,
            content: sectionContent,
          });
        }
      }
    }

    // Get metadata
    let title = file.name.replace(/\.pdf$/i, '');
    let author: string | undefined;

    try {
      const metadata = await pdf.getMetadata();
      if (metadata?.info) {
        const info = metadata.info as { Title?: string; Author?: string };
        if (info.Title) title = info.Title;
        if (info.Author) author = info.Author;
      }
    } catch {
      // Metadata extraction failed
    }

    console.log('PDF parse complete:', { title, author, wordCount, chapters: chapters.length });

    return {
      content: fullContent,
      wordCount,
      title,
      author,
      chapters: chapters.length > 0 ? chapters : undefined,
      totalPages,
    };
  } catch (error) {
    console.error('PDF parsing failed:', error);

    // Return detailed error
    const errorMsg = error instanceof Error ? error.message : String(error);
    return {
      content: `Failed to parse PDF: ${errorMsg}\n\nFile: "${file.name}" (${formatFileSize(file.size)})\n\nThis might be due to:\n- Password protection\n- Corrupted file\n- Unsupported PDF format\n\nTry a different PDF file.`,
      wordCount: 25,
      title: file.name.replace(/\.pdf$/i, ''),
      totalPages: 1,
    };
  }
}

async function parseEpubFile(file: File): Promise<ParsedFileContent> {
  try {
    const JSZipModule = await import('jszip');
    const JSZip = JSZipModule.default || JSZipModule;
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);

    const containerXml = await zip.file('META-INF/container.xml')?.async('text');
    if (!containerXml) throw new Error('Invalid EPUB: Missing container.xml');

    const parser = new DOMParser();
    const containerDoc = parser.parseFromString(containerXml, 'application/xml');
    const rootfilePath = containerDoc.querySelector('rootfile')?.getAttribute('full-path');
    if (!rootfilePath) throw new Error('Invalid EPUB: No rootfile');

    const opfContent = await zip.file(rootfilePath)?.async('text');
    if (!opfContent) throw new Error('Invalid EPUB: Missing content.opf');

    const opfDoc = parser.parseFromString(opfContent, 'application/xml');

    // Metadata
    const title = opfDoc.querySelector('title')?.textContent ||
                  opfDoc.querySelector('dc\\:title')?.textContent ||
                  file.name.replace('.epub', '');
    const author = opfDoc.querySelector('creator')?.textContent ||
                   opfDoc.querySelector('dc\\:creator')?.textContent;

    const opfDir = rootfilePath.includes('/')
      ? rootfilePath.substring(0, rootfilePath.lastIndexOf('/') + 1)
      : '';

    // Build manifest and spine
    const manifestItems: Record<string, string> = {};
    opfDoc.querySelectorAll('manifest item').forEach((item) => {
      const id = item.getAttribute('id');
      const href = item.getAttribute('href');
      if (id && href) manifestItems[id] = href;
    });

    const spineItems: string[] = [];
    opfDoc.querySelectorAll('spine itemref').forEach((itemref) => {
      const idref = itemref.getAttribute('idref');
      if (idref && manifestItems[idref]) spineItems.push(manifestItems[idref]);
    });

    const chapters: ParsedChapter[] = [];
    let fullContent = '';

    for (const href of spineItems) {
      try {
        const filePath = opfDir + href;
        const htmlContent = await zip.file(filePath)?.async('text');
        if (!htmlContent) continue;

        const htmlDoc = parser.parseFromString(htmlContent, 'text/html');
        const body = htmlDoc.body;
        if (!body) continue;

        const heading = body.querySelector('h1, h2, h3');
        const chapterTitle = heading?.textContent?.trim() || `Chapter ${chapters.length + 1}`;
        const textContent = body.textContent?.trim() || '';

        if (textContent.length > 50) {
          chapters.push({ title: chapterTitle, content: body.innerHTML });
          fullContent += textContent + '\n\n';
        }
      } catch (e) {
        console.warn('EPUB chapter error:', e);
      }
    }

    // Fallback if no spine
    if (chapters.length === 0) {
      const htmlFiles: string[] = [];
      zip.forEach((path: string) => {
        if ((path.endsWith('.html') || path.endsWith('.xhtml')) &&
            !path.toLowerCase().includes('toc') && !path.toLowerCase().includes('nav')) {
          htmlFiles.push(path);
        }
      });

      for (const path of htmlFiles.sort()) {
        try {
          const html = await zip.file(path)?.async('text');
          if (!html) continue;
          const doc = parser.parseFromString(html, 'text/html');
          const text = doc.body?.textContent?.trim() || '';
          if (text.length > 100) {
            chapters.push({ title: `Section ${chapters.length + 1}`, content: doc.body?.innerHTML || text });
            fullContent += text + '\n\n';
          }
        } catch { /* skip */ }
      }
    }

    return {
      content: fullContent,
      wordCount: countWords(fullContent),
      title,
      author: author || undefined,
      chapters: chapters.length > 0 ? chapters : undefined,
      totalPages: chapters.length || 1,
    };
  } catch (error) {
    console.error('EPUB parsing error:', error);
    return createFallbackContent(file, 'epub');
  }
}

async function parseDocxFile(file: File): Promise<ParsedFileContent> {
  try {
    const JSZipModule = await import('jszip');
    const JSZip = JSZipModule.default || JSZipModule;
    const zip = await JSZip.loadAsync(await file.arrayBuffer());

    const docXml = await zip.file('word/document.xml')?.async('text');
    if (!docXml) throw new Error('Invalid DOCX');

    const parser = new DOMParser();
    const doc = parser.parseFromString(docXml, 'application/xml');

    let content = '';
    doc.querySelectorAll('p').forEach((p) => {
      let para = '';
      p.querySelectorAll('t').forEach((t) => { para += t.textContent || ''; });
      if (para.trim()) content += para + '\n\n';
    });

    const wordCount = countWords(content);
    const chapters = detectChaptersFromText(content);

    return {
      content,
      wordCount,
      title: file.name.replace('.docx', ''),
      chapters: chapters.length > 1 ? chapters : undefined,
      totalPages: Math.ceil(wordCount / 250),
    };
  } catch (error) {
    console.error('DOCX error:', error);
    return createFallbackContent(file, 'docx');
  }
}

function createFallbackContent(file: File, type: string): ParsedFileContent {
  return {
    content: `Could not extract content from "${file.name}" (${formatFileSize(file.size)}).`,
    wordCount: 10,
    title: file.name.replace(new RegExp(`\\.${type}$`, 'i'), ''),
    totalPages: 1,
  };
}

function detectChaptersFromText(content: string): ParsedChapter[] {
  const chapters: ParsedChapter[] = [];
  const lines = content.split('\n');
  let current: ParsedChapter | null = null;
  let buffer = '';

  const pattern = /^(Chapter\s+\d+|CHAPTER\s+\d+|Part\s+\d+|PART\s+\d+)/i;

  for (const line of lines) {
    const trimmed = line.trim();
    if (pattern.test(trimmed) && trimmed.length < 80) {
      if (current && buffer.trim().length > 100) {
        current.content = buffer.trim();
        chapters.push(current);
      }
      current = { title: trimmed, content: '' };
      buffer = '';
    } else {
      buffer += line + '\n';
    }
  }

  if (current && buffer.trim().length > 100) {
    current.content = buffer.trim();
    chapters.push(current);
  }

  return chapters;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export function generateCoverGradient(title: string): string {
  const gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = title.charCodeAt(i) + ((hash << 5) - hash);
  return gradients[Math.abs(hash) % gradients.length];
}
