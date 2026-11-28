const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/userController');

router.get('/profile', protect, c.getProfile);
router.put('/profile', protect, [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('skills').optional().isArray(), body('interests').optional().isArray(),
  body('portfolio').optional().isArray(), body('preferredRoles').optional().isArray(),
  body('bio').optional().isLength({ max: 600 }).withMessage('Bio is too long'),
], validate, c.updateProfile);
router.get('/matches/:ideaId', protect, c.getMatches); // before '/:id'
router.get('/:id', protect, c.getUser);

module.exports = router;
