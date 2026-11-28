const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const c = require('../controllers/ideaController');

const rules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
  body('shortDescription').trim().notEmpty().withMessage('Short description is required').isLength({ max: 280 }),
  body('category').isIn(['Technology', 'Education', 'Healthcare', 'Business', 'Sustainability', 'Entertainment', 'Lifestyle', 'Other']).withMessage('Choose a valid category'),
  body('visibility').optional().isIn(['private', 'public', 'restricted']).withMessage('Invalid visibility'),
  body('developmentStage').optional().isIn(['Concept', 'Research', 'Prototype', 'MVP', 'Launched']).withMessage('Invalid stage'),
  body('requiredSkills').optional().isArray().withMessage('Skills must be a list'),
];

router.get('/', c.getIdeas);
router.get('/my-ideas', protect, c.getMyIdeas);
router.get('/saved', protect, c.getSaved); // must be before '/:id'
router.post('/', protect, rules, validate, c.createIdea);
router.get('/:id', optionalAuth, c.getIdea);
router.get('/:id/dna', optionalAuth, c.getDna);
router.put('/:id', protect, c.updateIdea);
router.delete('/:id', protect, c.deleteIdea);
router.post('/:id/save', protect, c.toggleSave);

module.exports = router;
