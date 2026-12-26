const express = require('express');
const c = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

const router = express.Router();
router.use(protect, authorize('student', 'faculty'));

router.get('/', c.getAssignments);
router.post('/', c.createAssignment);
router.get('/:id', c.canView, c.getAssignment);
router.put('/:id', c.canManage, c.updateAssignment);
router.delete('/:id', c.canManage, c.deleteAssignment);
router.put('/:id/submit', c.canView, c.submitAssignment);
router.post('/:id/upload', c.canView, uploadSingle('file'), c.uploadFile);
router.get('/:id/submissions', authorize('faculty'), c.canManage, c.getSubmissions);
router.put('/:id/submissions/:studentId/grade', authorize('faculty'), c.canManage, c.gradeSubmission);

module.exports = router;
