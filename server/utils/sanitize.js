const path = require('path');
const mongoose = require('mongoose');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (str = '') =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeFilename = (filename = 'document') => {
  const base = path.basename(String(filename));
  const cleaned = base
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^\.+/, '');
  return (cleaned || 'document').slice(0, 120);
};

const safeText = (value, maxLength = 5000) => {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, maxLength);
};

/**
 * Fence untrusted document text before passing to an LLM so instructions
 * inside uploaded documents are less able to override system rules.
 */
const fenceUntrustedDocumentText = (text = '', maxChars = 28000) => {
  const normalized = String(text || '')
    .replace(/<\/?untrusted_document_content>/gi, '[removed_tag]')
    .slice(0, maxChars);
  return `<untrusted_document_content>\n${normalized}\n</untrusted_document_content>`;
};

/**
 * Safely parse JSON returned by Gemini even if wrapped in markdown code fences.
 */
const parseJsonFromModel = (rawText = '') => {
  const text = String(rawText || '').trim();
  if (!text) {
    throw new Error('Model returned an empty response');
  }
  try {
    return JSON.parse(text);
  } catch {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Unable to parse JSON from model response');
  }
};

module.exports = {
  isValidObjectId,
  escapeRegex,
  sanitizeFilename,
  safeText,
  fenceUntrustedDocumentText,
  parseJsonFromModel,
};
