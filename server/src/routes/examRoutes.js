const express = require('express');
const c = require('../controllers/examController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, authorize('student', 'faculty'));

router.get('/', c.getExams);
router.get('/:id', c.getExam);
router.post('/', authorize('faculty'), c.createExam);
router.put('/:id', authorize('faculty'), c.updateExam);
router.delete('/:id', authorize('faculty'), c.deleteExam);

module.exports = router;
