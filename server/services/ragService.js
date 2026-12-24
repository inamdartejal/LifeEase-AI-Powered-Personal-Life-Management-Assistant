const mongoose = require('mongoose');
const DocumentChunk = require('../models/DocumentChunk');
const env = require('../config/env');
const { generateEmbedding } = require('./geminiService');

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'an', 'to', 'for', 'my',
  'what', 'which', 'when', 'where', 'how', 'are', 'was', 'were', 'this', 'that',
  'with', 'from', 'about', 'can', 'you', 'me', 'tell', 'show', 'explain', 'does',
  'will', 'have', 'has', 'had', 'be', 'by', 'or', 'as', 'it', 'its', 'do',
]);

const chunkText = (text = '', chunkSize = 1100, overlap = 180) => {
  const cleaned = String(text || '').trim();
  if (!cleaned) return [];
  if (cleaned.length <= chunkSize) return [cleaned];

  const chunks = [];
  let start = 0;
  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);
    if (end < cleaned.length) {
      const breakIdx = Math.max(
        cleaned.lastIndexOf('\n', end),
        cleaned.lastIndexOf('. ', end)
      );
      if (breakIdx > start + chunkSize * 0.5) {
        end = breakIdx + 1;
      }
    }
    const piece = cleaned.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= cleaned.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
};

const cosineSimilarity = (a, b) => {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length === 0) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const tokenize = (text = '') =>
  String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

const lexicalScore = (queryTokens, chunk) => {
  if (queryTokens.length === 0) return 0;
  const hay = `${chunk.documentName} ${chunk.category} ${chunk.content}`.toLowerCase();
  let matches = 0;
  for (const token of queryTokens) {
    if (hay.includes(token)) matches += 1;
  }
  return matches / queryTokens.length;
};

/**
 * Rebuild RAG chunks and (when Gemini is configured) vector embeddings for one document.
 */
const indexDocumentChunks = async (doc) => {
  await DocumentChunk.deleteMany({ userId: doc.userId, documentId: doc._id });

  const pages =
    Array.isArray(doc.pages) && doc.pages.length > 0
      ? doc.pages
      : doc.extractedText
        ? [{ pageNumber: 1, text: doc.extractedText }]
        : [];

  const draftChunks = [];
  let chunkIndex = 0;

  for (const page of pages) {
    const pieces = chunkText(page.text);
    for (const content of pieces) {
      draftChunks.push({
        userId: doc.userId,
        documentId: doc._id,
        documentName: doc.name,
        category: doc.category,
        pageNumber: page.pageNumber || 1,
        chunkIndex,
        content,
      });
      chunkIndex += 1;
      if (chunkIndex >= 120) break;
    }
    if (chunkIndex >= 120) break;
  }

  // Also index a compact structured-facts chunk so extracted/verified fields are retrievable
  const factLines = [];
  if (doc.summary?.simple) factLines.push(`Summary: ${doc.summary.simple}`);
  if (doc.extractedFields?.length) {
    factLines.push(
      'Extracted Fields:\n' +
        doc.extractedFields.map((f) => `- ${f.label}: ${f.value}`).join('\n')
    );
  }
  if (doc.importantDates?.length) {
    factLines.push(
      'Important Dates:\n' +
        doc.importantDates
          .map((d) => `- ${d.label}: ${d.dateText || (d.date ? new Date(d.date).toISOString().slice(0, 10) : '')}`)
          .join('\n')
    );
  }
  if (factLines.length > 0) {
    draftChunks.push({
      userId: doc.userId,
      documentId: doc._id,
      documentName: doc.name,
      category: doc.category,
      pageNumber: 1,
      chunkIndex,
      content: factLines.join('\n\n'),
    });
  }

  if (draftChunks.length === 0) {
    return { ragIndexed: false, ragChunkCount: 0, ragEmbeddingMode: 'none' };
  }

  let hasEmbeddings = false;
  if (env.isGeminiConfigured) {
    // Embed sequentially in small cap to stay friendly to free-tier rate limits
    const embedCap = Math.min(draftChunks.length, 30);
    for (let i = 0; i < embedCap; i += 1) {
      const vec = await generateEmbedding(
        `${draftChunks[i].documentName} (${draftChunks[i].category})\n${draftChunks[i].content}`
      );
      if (vec) {
        draftChunks[i].embedding = vec;
        draftChunks[i].embeddingModel = env.geminiEmbeddingModel;
        hasEmbeddings = true;
      } else {
        // Stop trying further embeddings if key/quota failed
        break;
      }
    }
  }

  await DocumentChunk.insertMany(draftChunks);
  return {
    ragIndexed: true,
    ragChunkCount: draftChunks.length,
    ragEmbeddingMode: hasEmbeddings ? 'vector' : 'lexical',
  };
};

/**
 * Retrieve the most relevant chunks strictly scoped to the authenticated user.
 * Supports: (1) MongoDB Atlas $vectorSearch when enabled,
 *           (2) cosine similarity over stored MongoDB embeddings,
 *           (3) lexical scoring fallback.
 */
const retrieveRelevantChunks = async ({
  userId,
  query,
  documentScopeIds = [],
  topK = 8,
}) => {
  const userObjectId = new mongoose.Types.ObjectId(String(userId));
  const scopedIds = Array.isArray(documentScopeIds)
    ? documentScopeIds
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(String(id)))
    : [];

  const queryEmbedding = env.isGeminiConfigured ? await generateEmbedding(query) : null;

  // 1. MongoDB Atlas Vector Search (when configured and index exists)
  if (env.enableAtlasVectorSearch && queryEmbedding) {
    try {
      const filter = { userId: userObjectId };
      if (scopedIds.length > 0) {
        filter.documentId = { $in: scopedIds };
      }

      const atlasResults = await DocumentChunk.aggregate([
        {
          $vectorSearch: {
            index: env.atlasVectorIndexName,
            path: 'embedding',
            queryVector: queryEmbedding,
            numCandidates: Math.max(topK * 8, 40),
            limit: topK,
            filter,
          },
        },
        {
          $project: {
            documentId: 1,
            documentName: 1,
            category: 1,
            pageNumber: 1,
            content: 1,
            score: { $meta: 'vectorSearchScore' },
          },
        },
      ]);

      if (atlasResults.length > 0) {
        return { mode: 'atlas_vector', chunks: atlasResults };
      }
    } catch (err) {
      console.warn('[RAG] Atlas Vector Search unavailable, falling back:', err.message);
    }
  }

  // 2. Load strictly user-owned chunks for cosine / lexical ranking
  const filter = { userId: userObjectId };
  if (scopedIds.length > 0) {
    filter.documentId = { $in: scopedIds };
  }

  const allChunks = await DocumentChunk.find(filter)
    .select('documentId documentName category pageNumber content embedding')
    .limit(400)
    .lean();

  if (allChunks.length === 0) {
    return { mode: 'none', chunks: [] };
  }

  const queryTokens = tokenize(query);
  const embeddedChunks = queryEmbedding
    ? allChunks.filter((c) => Array.isArray(c.embedding) && c.embedding.length === queryEmbedding.length)
    : [];

  if (queryEmbedding && embeddedChunks.length > 0) {
    const scored = allChunks
      .map((c) => {
        const vecScore =
          Array.isArray(c.embedding) && c.embedding.length === queryEmbedding.length
            ? cosineSimilarity(queryEmbedding, c.embedding)
            : 0;
        const lexScore = lexicalScore(queryTokens, c);
        return {
          documentId: c.documentId,
          documentName: c.documentName,
          category: c.category,
          pageNumber: c.pageNumber,
          content: c.content,
          score: Number((vecScore * 0.78 + lexScore * 0.22).toFixed(4)),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return { mode: 'cosine_vector', chunks: scored };
  }

  // 3. Lexical fallback
  const scored = allChunks
    .map((c) => ({
      documentId: c.documentId,
      documentName: c.documentName,
      category: c.category,
      pageNumber: c.pageNumber,
      content: c.content,
      score: Number(lexicalScore(queryTokens, c).toFixed(4)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return { mode: 'lexical', chunks: scored };
};

module.exports = {
  chunkText,
  indexDocumentChunks,
  retrieveRelevantChunks,
};
