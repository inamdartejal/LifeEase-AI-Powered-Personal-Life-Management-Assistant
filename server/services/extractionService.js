const Tesseract = require('tesseract.js');
// Import inner module to avoid pdf-parse v1.1.1 debug test-file side effect
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

/**
 * Extract text page-by-page from a digital PDF buffer.
 */
const extractPdfPages = async (buffer) => {
  const pages = [];
  let pageCounter = 0;

  const options = {
    pagerender: async (pageData) => {
      pageCounter += 1;
      const currentPageNum = pageCounter;
      const textContent = await pageData.getTextContent({
        normalizeWhitespace: true,
        disableCombineTextItems: false,
      });

      let lastY = null;
      let text = '';
      for (const item of textContent.items) {
        if (lastY === null || Math.abs(item.transform[5] - lastY) < 4) {
          text += item.str;
        } else {
          text += `\n${item.str}`;
        }
        lastY = item.transform[5];
      }

      const cleaned = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      pages.push({ pageNumber: currentPageNum, text: cleaned });
      return cleaned;
    },
  };

  const data = await pdfParse(new Uint8Array(buffer), options);
  const sortedPages = pages.sort((a, b) => a.pageNumber - b.pageNumber);

  // Fallback if custom pagerender didn't populate
  if (sortedPages.length === 0 && data.text) {
    sortedPages.push({ pageNumber: 1, text: data.text.trim() });
  }

  return {
    pageCount: data.numpages || sortedPages.length || 1,
    pages: sortedPages,
    fullText: sortedPages
      .map((p) => `[Page ${p.pageNumber}]\n${p.text}`)
      .join('\n\n')
      .trim(),
    rawCharCount: sortedPages.reduce((sum, p) => sum + p.text.length, 0),
  };
};

/**
 * Run OCR on an image buffer using Tesseract.js.
 * Uses English + Devanagari (supports Hindi/Marathi printed text when traineddata downloads).
 * Falls back gracefully to English-only if multi-language download fails offline.
 */
const extractImageTextWithOcr = async (buffer) => {
  const recognize = async (langs) => {
    const result = await Tesseract.recognize(buffer, langs, {
      logger: () => {},
    });
    return (result?.data?.text || '').trim();
  };

  let text = '';
  try {
    text = await recognize('eng+hin+mar');
  } catch {
    try {
      text = await recognize('eng');
    } catch (fallbackErr) {
      throw new Error(`OCR failed to read image: ${fallbackErr.message}`);
    }
  }

  return {
    pageCount: 1,
    pages: [{ pageNumber: 1, text }],
    fullText: text ? `[Page 1]\n${text}` : '',
    rawCharCount: text.length,
  };
};

/**
 * Main extraction entrypoint for PDF, JPG, and PNG documents.
 */
const extractDocumentText = async ({ buffer, mimeType }) => {
  const normalizedMime = String(mimeType || '').toLowerCase();

  if (normalizedMime === 'application/pdf') {
    const pdfResult = await extractPdfPages(buffer);

    if (pdfResult.rawCharCount >= 40) {
      return {
        ...pdfResult,
        extractionMethod: 'pdf-parse',
        warning: '',
      };
    }

    // Scanned PDF without embedded text layer
    return {
      ...pdfResult,
      extractionMethod: 'pdf-parse',
      warning:
        'This PDF appears to be scanned or image-based with little selectable text. For best results, upload a clear JPG/PNG photo of each page for OCR or re-upload a searchable PDF.',
    };
  }

  if (['image/jpeg', 'image/jpg', 'image/png'].includes(normalizedMime)) {
    const ocrResult = await extractImageTextWithOcr(buffer);
    return {
      ...ocrResult,
      extractionMethod: 'ocr',
      warning:
        ocrResult.rawCharCount < 20
          ? 'OCR detected very little text. Ensure the image is clear, well-lit, and properly rotated.'
          : '',
    };
  }

  return {
    pageCount: 1,
    pages: [],
    fullText: '',
    rawCharCount: 0,
    extractionMethod: 'none',
    warning: `Unsupported MIME type for text extraction: ${mimeType}`,
  };
};

module.exports = {
  extractDocumentText,
  extractPdfPages,
  extractImageTextWithOcr,
};
