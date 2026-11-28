const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/notificationController');

router.get('/', protect, c.list);
router.put('/:id/read', protect, c.markRead);

module.exports = router;
