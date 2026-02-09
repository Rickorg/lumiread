// LUMIREAD — CONTENT PROCESSING UTILITIES

import type {
  ContentItem,
  ContentFormat,
  ProcessingResult,
  LanguageDetectionResult,
  generateContentId,
  estimateReadingTime,
  estimateListeningTime
} from './content-types';

// PDF.js configuration for PDF processing
const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';

// PDF.js library type
interface PDFJSLib {
  getDocument: (config: { data: ArrayBuffer }) => { promise: Promise<PDFDocument> };
  GlobalWorkerOptions: { workerSrc: string };
}

interface PDFDocument {
  numPages: number;
  getPage: (pageNum: number) => Promise<PDFPage>;
}

interface PDFPage {
  getTextContent: () => Promise<{ items: Array<{ str: string }> }>;
}

// Extend window type for PDF.js
declare global {
  interface Window {
    pdfjsLib?: PDFJSLib;
  }
}

// Load PDF.js dynamically
async function loadPDFJS(): Promise<PDFJSLib | null> {
  if (typeof window === 'undefined') return null;

  if (window.pdfjsLib) {
    return window.pdfjsLib;
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${PDFJS_CDN}/pdf.min.js`;
    script.onload = () => {
      const pdfjsLib = window.pdfjsLib;
      if (pdfjsLib) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.js`;
        resolve(pdfjsLib);
      } else {
        reject(new Error('PDF.js failed to load'));
      }
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// Extract text from PDF file
export async function extractTextFromPDF(file: File): Promise<ProcessingResult> {
  try {
    const pdfjsLib = await loadPDFJS();
    if (!pdfjsLib) {
      return { success: false, error: 'PDF.js could not be loaded' };
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = '';
    const pageCount = pdf.numPages;

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => item.str)
        .join(' ');
      fullText += pageText + '\n\n';
    }

    // Clean up the text
    fullText = cleanExtractedText(fullText);

    // Try to extract title from filename
    const title = file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ');

    // Detect language
    const langResult = detectLanguage(fullText);

    return {
      success: true,
      content: fullText,
      metadata: {
        title,
        language: langResult.language,
        wordCount: countWords(fullText),
        pageCount
      }
    };
  } catch (error) {
    console.error('PDF extraction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to extract PDF content'
    };
  }
}

// Extract text from TXT file
export async function extractTextFromTXT(file: File): Promise<ProcessingResult> {
  try {
    const text = await file.text();
    const cleanedText = cleanExtractedText(text);
    const title = file.name.replace(/\.txt$/i, '').replace(/[-_]/g, ' ');
    const langResult = detectLanguage(cleanedText);

    return {
      success: true,
      content: cleanedText,
      metadata: {
        title,
        language: langResult.language,
        wordCount: countWords(cleanedText)
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to read text file'
    };
  }
}

// Extract text from EPUB (simplified - uses basic parsing)
export async function extractTextFromEPUB(file: File): Promise<ProcessingResult> {
  try {
    // EPUB is a ZIP file containing HTML/XHTML content
    // For now, we'll use a simplified approach
    // In production, use a library like epub.js

    const arrayBuffer = await file.arrayBuffer();

    // Check for ZIP signature
    const signature = new Uint8Array(arrayBuffer.slice(0, 4));
    if (signature[0] !== 0x50 || signature[1] !== 0x4B) {
      return { success: false, error: 'Invalid EPUB file format' };
    }

    // For now, return a placeholder - in production use JSZip + html parsing
    const title = file.name.replace(/\.epub$/i, '').replace(/[-_]/g, ' ');

    return {
      success: true,
      content: `[EPUB content from "${title}" - Full EPUB parsing coming soon. Please upload PDF or TXT for now.]`,
      metadata: {
        title,
        language: 'en',
        wordCount: 0
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to read EPUB file'
    };
  }
}

// Process file based on format
export async function processFile(file: File): Promise<ProcessingResult> {
  const extension = file.name.split('.').pop()?.toLowerCase() as ContentFormat;

  switch (extension) {
    case 'pdf':
      return extractTextFromPDF(file);
    case 'txt':
      return extractTextFromTXT(file);
    case 'epub':
      return extractTextFromEPUB(file);
    case 'doc':
    case 'docx':
      // DOC/DOCX requires more complex parsing - mammoth.js or similar
      return {
        success: false,
        error: 'DOC/DOCX support coming soon. Please convert to PDF or TXT.'
      };
    default:
      return {
        success: false,
        error: `Unsupported file format: ${extension}`
      };
  }
}

// Clean extracted text
export function cleanExtractedText(text: string): string {
  return text
    // Normalize whitespace
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove excessive blank lines
    .replace(/\n{3,}/g, '\n\n')
    // Remove excessive spaces
    .replace(/ {2,}/g, ' ')
    // Fix common OCR issues
    .replace(/\s+([.,!?;:])/g, '$1')
    // Trim
    .trim();
}

// Count words in text
export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0)
    .length;
}

// Simple language detection based on character patterns and common words
export function detectLanguage(text: string): LanguageDetectionResult {
  const sample = text.slice(0, 5000).toLowerCase();

  // Character-based detection for non-Latin scripts
  if (/[\u4e00-\u9fff]/.test(sample)) {
    return { language: 'zh', confidence: 0.9 };
  }
  if (/[\u3040-\u309f\u30a0-\u30ff]/.test(sample)) {
    return { language: 'ja', confidence: 0.9 };
  }
  if (/[\uac00-\ud7af]/.test(sample)) {
    return { language: 'ko', confidence: 0.9 };
  }
  if (/[\u0600-\u06ff]/.test(sample)) {
    return { language: 'ar', confidence: 0.9 };
  }
  if (/[\u0900-\u097f]/.test(sample)) {
    return { language: 'hi', confidence: 0.9 };
  }
  if (/[\u0400-\u04ff]/.test(sample)) {
    return { language: 'ru', confidence: 0.9 };
  }

  // Word-based detection for Latin scripts
  const words = sample.split(/\s+/);
  const wordSet = new Set(words);

  // Common words per language
  const patterns: Record<string, string[]> = {
    en: ['the', 'and', 'is', 'in', 'to', 'of', 'a', 'that', 'it', 'was', 'for', 'on', 'are', 'with', 'as', 'be', 'at', 'have', 'this', 'from'],
    es: ['el', 'la', 'de', 'en', 'y', 'que', 'es', 'un', 'una', 'los', 'las', 'se', 'del', 'con', 'por', 'para', 'su', 'al', 'lo', 'como'],
    fr: ['le', 'la', 'de', 'et', 'en', 'un', 'une', 'est', 'que', 'les', 'des', 'du', 'dans', 'ce', 'il', 'qui', 'ne', 'sur', 'se', 'pas'],
    de: ['der', 'die', 'und', 'in', 'den', 'von', 'zu', 'das', 'mit', 'sich', 'des', 'auf', 'für', 'ist', 'im', 'dem', 'nicht', 'ein', 'eine', 'als'],
    it: ['il', 'la', 'di', 'e', 'che', 'un', 'una', 'in', 'del', 'per', 'non', 'si', 'da', 'le', 'con', 'i', 'sono', 'come', 'dei', 'ha'],
    pt: ['o', 'a', 'de', 'e', 'que', 'do', 'da', 'em', 'um', 'uma', 'para', 'com', 'não', 'os', 'as', 'se', 'na', 'por', 'mais', 'dos']
  };

  let maxScore = 0;
  let detectedLang = 'en';

  for (const [lang, commonWords] of Object.entries(patterns)) {
    const score = commonWords.filter(w => wordSet.has(w)).length;
    if (score > maxScore) {
      maxScore = score;
      detectedLang = lang;
    }
  }

  return {
    language: detectedLang,
    confidence: Math.min(maxScore / 10, 0.95)
  };
}

// OCR processing for scanned images (uses browser's native OCR if available, or Tesseract.js)
export async function performOCR(imageData: string): Promise<ProcessingResult> {
  // For production, integrate Tesseract.js or a cloud OCR service
  // This is a placeholder that simulates OCR processing

  return {
    success: true,
    content: '[OCR extracted text would appear here. Integrate Tesseract.js for full OCR support.]',
    metadata: {
      language: 'en',
      wordCount: 0
    }
  };
}

// Create a new content item from processed file
export function createContentItem(
  result: ProcessingResult,
  source: 'upload' | 'scan' | 'typed',
  format: ContentFormat,
  additionalData?: Partial<ContentItem>
): ContentItem | null {
  if (!result.success || !result.content) return null;

  const wordCount = result.metadata?.wordCount || countWords(result.content);

  const now = new Date();

  return {
    id: `content-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: result.metadata?.title || 'Untitled',
    author: result.metadata?.author,
    source,
    format,
    status: 'ready',
    content: result.content,
    language: result.metadata?.language || 'en',
    languageDetected: true,
    wordCount,
    estimatedReadingMinutes: Math.ceil(wordCount / 225),
    estimatedListeningMinutes: Math.ceil(wordCount / 155),
    pageCount: result.metadata?.pageCount,
    createdAt: now,
    lastOpenedAt: now,
    progress: 0,
    bookmarks: [],
    highlights: [],
    notes: [],
    tags: [],
    isFavorite: false,
    ...additionalData
  };
}
