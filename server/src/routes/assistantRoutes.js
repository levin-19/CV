const express = require('express');
const c = require('../controllers/assistantController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, authorize('student'));

router.get('/', c.getOverview);
router.post('/ask', c.ask);
router.get('/conversations/:id', c.getConversation);
router.delete('/conversations/:id', c.deleteConversation);

module.exports = router;
