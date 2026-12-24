const express = require('express');
const {
  listNotifications,
  markRead,
  markAllRead,
  deleteNotification,
  listActivities,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', listNotifications);
router.get('/activities', listActivities);
router.put('/read-all', markAllRead);
router.put('/:id/read', markRead);
router.delete('/:id', deleteNotification);

module.exports = router;
