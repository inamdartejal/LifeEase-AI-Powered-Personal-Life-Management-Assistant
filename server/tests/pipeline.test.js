const test = require('node:test');
const assert = require('node:assert/strict');
const { chunkText } = require('../services/ragService');
const { normalizeAiResult } = require('../services/pipelineService');

test('chunkText splits long documents with overlap and handles empty text', () => {
  assert.deepEqual(chunkText(''), []);
  assert.deepEqual(chunkText('Short text.'), ['Short text.']);

  const long = Array.from({ length: 40 }, (_, i) => `Sentence number ${i} about policy renewal.`).join(' ');
  const chunks = chunkText(long, 300, 50);
  assert.ok(chunks.length >= 4);
  assert.ok(chunks.every((c) => c.length > 0 && c.length <= 320));
});

test('normalizeAiResult preserves manual category and extracts expiry candidate safely', () => {
  const aiPayload = {
    category: 'Financial',
    subCategory: 'Vehicle Insurance',
    tags: ['Insurance', 'CAR'],
    extractedFields: [
      { key: 'Policy No', label: 'Policy Number', value: 'POL-12345', confidence: 'high', pageNumber: 1 },
      { key: 'empty', label: 'Empty Field', value: '   ' },
    ],
    importantDates: [
      { label: 'Policy Expiry', date: '15/02/2027', type: 'expiry', pageNumber: 2 },
      { label: 'Unreadable Date', date: null, dateText: 'blurry', type: 'other', pageNumber: 2 },
    ],
    suggestedActions: [
      { title: 'Renew policy', description: 'Pay before expiry', sourceType: 'document', pageNumber: 2 },
      { title: 'Keep backup', description: 'Save offline copy', sourceType: 'general_guidance' },
    ],
    summary: { short: 'Car policy summary', simple: 'Plain summary', detailed: 'Full details' },
  };

  const result = normalizeAiResult(aiPayload, 'Vehicle', 'manual');
  assert.equal(result.category, 'Vehicle');
  assert.equal(result.aiSuggestedCategory, 'Financial');
  assert.equal(result.categorySource, 'manual');
  assert.equal(result.extractedFields.length, 1);
  assert.equal(result.extractedFields[0].verified, false);
  assert.equal(result.importantDates[0].date.toISOString().slice(0, 10), '2027-02-15');
  assert.equal(result.importantDates[1].isUncertain, true);
  assert.equal(result.expiryDate.toISOString().slice(0, 10), '2027-02-15');
  assert.equal(result.suggestedActions[0].sourceType, 'document');
  assert.equal(result.suggestedActions[1].sourceType, 'general_guidance');
  assert.deepEqual(result.tags, ['insurance', 'car']);
});

test('normalizeAiResult falls back to Others for invalid AI category', () => {
  const result = normalizeAiResult({ category: 'RandomUnknown' }, 'Others', 'default');
  assert.equal(result.category, 'Others');
  assert.equal(result.aiSuggestedCategory, 'Others');
});
