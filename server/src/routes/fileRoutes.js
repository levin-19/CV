/** Private downloads: GET /api/files/:id */
const express = require('express');
const { protectFile } = require('../middleware/authMiddleware');
const { findFile, openFile } = require('../utils/fileStore');
const { same, canSeeCourseItem } = require('../utils/access');
const { fail } = require('../utils/request');
const { canViewAssignment, canManageAssignment } = require('../controllers/assignmentController');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Resource = require('../models/Resource');

const router = express.Router();

const mayDownload = async (user, { kind, owner, parent }) => {
    if (kind === 'photo' || same(owner, user)) return true;
    if (kind === 'assignment') {
        const assignment = await Assignment.findById(parent);
        return Boolean(assignment) && canViewAssignment(user, assignment);
    }
    if (kind === 'submission') {
        const submission = await Submission.findById(parent).populate('assignment');
        return Boolean(submission?.assignment) && canManageAssignment(user, submission.assignment);
    }
    if (kind === 'resource') {
        const resource = await Resource.findById(parent);
        return Boolean(resource) && user.role !== 'admin' && canSeeCourseItem(user, resource);
    }
    return false; // notes are for their owner only
};

router.get('/:id', protectFile, async (req, res, next) => {
    try {
        const file = await findFile(req.params.id);
        if (!file || !(await mayDownload(req.user, file.metadata))) return fail(res, 404, 'File not found');

        const { contentType } = file.metadata;
        const inline = /^image\/|^application\/pdf/.test(contentType);
        res.set({
            'Content-Type': contentType,
            'Content-Length': file.length,
            'Cache-Control': 'private, max-age=300',
            'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.filename).replace(/['()*]/g, escape)}`
        });
        openFile(file._id).on('error', next).pipe(res);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
