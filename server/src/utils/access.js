/** One place for the rules about who can see and manage course content. */
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const same = (a, b) => Boolean(a && b) && String(a._id || a) === String(b._id || b);

const approvedCourseIds = (user) =>
    Enrollment.find({ student: user._id, status: 'approved' }).distinct('course');

const taughtCourseIds = (user) => Course.find({ faculty: user._id }).distinct('_id');

const teaches = async (user, courseId) =>
    user.role === 'faculty' && Boolean(courseId) && Boolean(await Course.exists({ _id: courseId, faculty: user._id }));

const isApprovedIn = async (user, courseId) =>
    user.role === 'student' &&
    Boolean(await Enrollment.exists({ student: user._id, course: courseId, status: 'approved' }));

/** Exams and resources: items without a course are public, the rest need approved enrollment. */
const canSeeCourseItem = async (user, item) =>
    !item.course || user.role === 'faculty' || same(item.createdBy, user) || isApprovedIn(user, item.course);

const visibleItemsFilter = async (user) =>
    user.role === 'student'
        ? { $or: [{ course: null }, { createdBy: user._id }, { course: { $in: await approvedCourseIds(user) } }] }
        : {};

module.exports = { same, approvedCourseIds, taughtCourseIds, teaches, isApprovedIn, canSeeCourseItem, visibleItemsFilter };
