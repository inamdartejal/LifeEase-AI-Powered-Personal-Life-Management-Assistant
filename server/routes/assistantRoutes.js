const express = require('express');
const {
  getHistory,
  clearHistory,
  askAssistant,
} = require('../controllers/assistantController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/history', getHistory);
router.delete('/history', clearHistory);
router.post('/ask', askAssistant);

module.exports = router;
