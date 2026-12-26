/**
 * Assignments come in two kinds:
 * - personal: no course; a private to-do item for the person who made it
 * - course:   posted by the course's faculty member, visible to approved students.
 *             Each student's status, files and grade live in their own Submission.
 */
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Submission = require('../models/Submission');
const { pick, fail } = require('../utils/request');
const { same, approvedCourseIds, taughtCourseIds, teaches, isApprovedIn } = require('../utils/access');
const { saveFile, deleteFiles } = require('../utils/fileStore');

const FIELDS = ['title', 'description', 'subject', 'dueDate', 'priority', 'status', 'tags', 'notes'];
const PERSONAL_STATUSES = ['pending', 'in-progress', 'submitted'];

const canManageAssignment = async (user, assignment) =>
    assignment.course ? teaches(user, assignment.course) : same(assignment.user, user);

const canViewAssignment = async (user, assignment) =>
    (await canManageAssignment(user, assignment)) ||
    (Boolean(assignment.course) && isApprovedIn(user, assignment.course));

/** What one person should see: students get their own status and grade on course work. */
const present = (assignment, user, submission) => {
    const view = assignment.toObject();
    view.isCourseAssignment = Boolean(view.course);
    view.canManage = view.isCourseAssignment ? user.role === 'faculty' : true;
    view.submissionFiles = [];
    if (view.isCourseAssignment) {
        view.status = 'pending';
        delete view.grade;
        if (user.role === 'student') {
            view.status = submission?.status || 'pending';
            view.submittedAt = submission?.submittedAt;
            view.grade = submission?.grade;
            view.feedback = submission?.feedback;
            view.submissionFiles = submission?.attachments || [];
        }
    }
    return view;
};

const presentOne = async (assignment, user) => {
    const submission = assignment.course && user.role === 'student'
        ? await Submission.findOne({ assignment: assignment._id, student: user._id })
        : null;
    await assignment.populate('course', 'courseCode courseName');
    return present(assignment, user, submission);
};

/** Loads req.assignment and checks permission. People without access get the same 404 as a wrong id. */
const load = (check) => async (req, res, next) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment || !(await canViewAssignment(req.user, assignment))) {
            return fail(res, 404, 'Assignment not found');
        }
        if (check === 'manage' && !(await canManageAssignment(req.user, assignment))) {
            return fail(res, 403, 'Only the course faculty can change this assignment');
        }
        req.assignment = assignment;
        next();
    } catch (error) {
        next(error);
    }
};

const getAssignments = async (req, res, next) => {
    try {
        const courseIds = req.user.role === 'student'
            ? await approvedCourseIds(req.user)
            : await taughtCourseIds(req.user);
        const assignments = await Assignment.find({
            $or: [{ user: req.user._id, course: null }, { course: { $in: courseIds } }]
        }).populate('course', 'courseCode courseName').sort({ dueDate: 1 });

        const submissions = req.user.role === 'student'
            ? await Submission.find({ student: req.user._id, assignment: { $in: assignments.map((a) => a._id) } })
            : [];
        const byAssignment = new Map(submissions.map((s) => [String(s.assignment), s]));

        let data = assignments.map((a) => present(a, req.user, byAssignment.get(String(a._id))));
        if (req.query.status) data = data.filter((a) => a.status === req.query.status);

        res.json({ success: true, count: data.length, data });
    } catch (error) {
        next(error);
    }
};

const getAssignment = async (req, res, next) => {
    try {
        res.json({ success: true, data: await presentOne(req.assignment, req.user) });
    } catch (error) {
        next(error);
    }
};

const createAssignment = async (req, res, next) => {
    try {
        const values = pick(req.body, FIELDS);
        if (req.body.course) {
            if (!(await teaches(req.user, req.body.course))) {
                return fail(res, 403, 'You can only post assignments to a course you teach');
            }
            values.course = req.body.course;
            delete values.status;
        } else if (values.status && !PERSONAL_STATUSES.includes(values.status)) {
            return fail(res, 400, 'Only faculty can mark work as graded');
        }

        const assignment = await Assignment.create({ ...values, user: req.user._id });
        res.status(201).json({
            success: true,
            message: 'Assignment created successfully',
            data: await presentOne(assignment, req.user)
        });
    } catch (error) {
        next(error);
    }
};

const updateAssignment = async (req, res, next) => {
    try {
        const { assignment } = req;
        const values = pick(req.body, FIELDS); // the course cannot be changed after posting
        if (assignment.course) {
            delete values.status;
        } else if (values.status && !PERSONAL_STATUSES.includes(values.status)) {
            return fail(res, 400, 'Only faculty can mark work as graded');
        }
        assignment.set(values);
        await assignment.save();
        res.json({
            success: true,
            message: 'Assignment updated successfully',
            data: await presentOne(assignment, req.user)
        });
    } catch (error) {
        next(error);
    }
};

const deleteAssignment = async (req, res, next) => {
    try {
        const { assignment } = req;
        const submissions = await Submission.find({ assignment: assignment._id });
        await assignment.deleteOne();
        await Submission.deleteMany({ assignment: assignment._id });
        await deleteFiles([assignment, ...submissions].flatMap((doc) => doc.attachments.map((a) => a.url)));
        res.json({ success: true, message: 'Assignment deleted successfully', data: {} });
    } catch (error) {
        next(error);
    }
};

const getOrCreateSubmission = (assignmentId, studentId) => Submission.findOneAndUpdate(
    { assignment: assignmentId, student: studentId },
    { $setOnInsert: { status: 'in-progress' } },
    { upsert: true, returnDocument: 'after' }
);

const submitAssignment = async (req, res, next) => {
    try {
        const { assignment, user } = req;
        if (!assignment.course) {
            assignment.set({ status: 'submitted', submittedAt: new Date() });
            await assignment.save();
        } else {
            if (user.role !== 'student') return fail(res, 403, 'Only students can submit course work');
            const submission = await getOrCreateSubmission(assignment._id, user._id);
            if (submission.status !== 'in-progress') return fail(res, 400, 'You have already submitted this assignment');
            submission.set({ status: 'submitted', submittedAt: new Date() });
            await submission.save();
        }
        res.json({
            success: true,
            message: 'Assignment submitted successfully',
            data: await presentOne(assignment, user)
        });
    } catch (error) {
        next(error);
    }
};

/** Faculty (or the owner of a personal item) attach to the assignment; students attach to their submission. */
const uploadFile = async (req, res, next) => {
    try {
        const { assignment, user } = req;
        if (!req.file) return fail(res, 400, 'Please upload a file');

        const isStudentWork = Boolean(assignment.course) && user.role === 'student';
        const target = isStudentWork ? await getOrCreateSubmission(assignment._id, user._id) : assignment;
        if (isStudentWork && target.status !== 'in-progress') {
            return fail(res, 400, 'You have already submitted this assignment');
        }

        const saved = await saveFile(req.file, {
            kind: isStudentWork ? 'submission' : 'assignment',
            owner: user._id,
            parent: target._id
        });
        target.attachments.push(saved);
        await target.save();
        res.json({
            success: true,
            message: 'File uploaded successfully',
            data: { assignment: await presentOne(assignment, user), uploadedFile: saved }
        });
    } catch (error) {
        next(error);
    }
};

/** Faculty: every approved student with their submission, if any. */
const getSubmissions = async (req, res, next) => {
    try {
        const { assignment } = req;
        if (!assignment.course) return fail(res, 400, 'This is a personal assignment');
        const [enrollments, submissions, course] = await Promise.all([
            Enrollment.find({ course: assignment.course, status: 'approved' }).populate('student', 'name email'),
            Submission.find({ assignment: assignment._id }),
            Course.findById(assignment.course).select('courseCode courseName')
        ]);
        const byStudent = new Map(submissions.map((s) => [String(s.student), s]));
        const students = enrollments.filter((e) => e.student).map(({ student }) => {
            const submission = byStudent.get(String(student._id));
            const done = submission && submission.status !== 'in-progress';
            return {
                student,
                status: submission?.status || 'pending',
                submittedAt: submission?.submittedAt || null,
                // Unfinished uploads stay private until the student submits
                attachments: done ? submission.attachments : [],
                grade: submission?.grade || '',
                feedback: submission?.feedback || ''
            };
        });
        res.json({ success: true, count: students.length, data: { title: assignment.title, course, students } });
    } catch (error) {
        next(error);
    }
};

const gradeSubmission = async (req, res, next) => {
    try {
        const { grade, feedback } = req.body;
        if (typeof grade !== 'string' || !grade.trim()) return fail(res, 400, 'Please enter a grade');
        const submission = await Submission.findOne({ assignment: req.assignment._id, student: req.params.studentId });
        if (!submission || submission.status === 'in-progress') {
            return fail(res, 400, 'This student has not submitted yet');
        }
        submission.set({ grade, feedback: feedback || '', status: 'graded', gradedAt: new Date() });
        await submission.save();
        res.json({ success: true, message: 'Grade saved', data: submission });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    canManageAssignment,
    canViewAssignment,
    canView: load('view'),
    canManage: load('manage'),
    getAssignments,
    getAssignment,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    submitAssignment,
    uploadFile,
    getSubmissions,
    gradeSubmission
};
