const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/collaborationController');

router.use(protect);
router.post('/', [
  body('ideaId').isMongoId().withMessage('Invalid idea'),
  body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Message must be 10-1000 characters'),
], validate, c.create);
router.get('/received', c.received);
router.get('/sent', c.sent);
router.put('/:id/respond', body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected'), validate, c.respond);

module.exports = router;
