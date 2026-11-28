const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/projectController');

router.use(protect);
router.post('/', body('ideaId').isMongoId().withMessage('Invalid idea'), validate, c.create);
router.get('/', c.list);
router.get('/:id', c.get);
router.put('/:id', [
  body('tasks').optional().isArray(), body('milestones').optional().isArray(),
  body('tasks.*.title').optional().trim().notEmpty().withMessage('Task title is required'),
  body('tasks.*.status').optional().isIn(['todo', 'in-progress', 'completed']).withMessage('Invalid task status'),
], validate, c.update);

module.exports = router;
