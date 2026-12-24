const express = require('express');
const {
  listReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  runReminderCheckNow,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', listReminders);
router.post('/', createReminder);
router.post('/check-now', runReminderCheckNow);
router.put('/:id', updateReminder);
router.delete('/:id', deleteReminder);

module.exports = router;
