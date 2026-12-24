const express = require('express');
const {
  uploadDocument,
  listDocuments,
  getDocumentById,
  getDocumentFile,
  updateDocument,
  verifyDocument,
  reanalyzeDocument,
  translateDocument,
  explainPassage,
  generateChecklistFromDocument,
  deleteDocument,
} = require('../controllers/documentController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.use(protect);

// Utility passage simplifier (not tied to a single doc)
router.post('/explain-passage', explainPassage);

router.get('/', listDocuments);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:id', getDocumentById);
router.get('/:id/file', getDocumentFile);
router.put('/:id', updateDocument);
router.post('/:id/verify', verifyDocument);
router.post('/:id/reanalyze', reanalyzeDocument);
router.post('/:id/translate', translateDocument);
router.post('/:id/checklist', generateChecklistFromDocument);
router.delete('/:id', deleteDocument);

module.exports = router;
