/**
 * Course Controller
 * Handles course management operations
 */

const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');

// @desc    Create new course
// @route   POST /api/courses
// @access  Admin only
exports.createCourse = async (req, res) => {
    try {
        const {
            courseCode,
            courseName,
            description,
            department,
            credits,
            semester,
            year,
            faculty,
            enrollmentStatus,
            maxStudents,
            prerequisites,
            syllabus
        } = req.body;

        // Verify faculty exists and has faculty role
        const facultyUser = await User.findById(faculty);
        if (!facultyUser) {
            return res.status(404).json({
                success: false,
                message: 'Faculty not found'
            });
        }

        if (facultyUser.role !== 'faculty') {
            return res.status(400).json({
                success: false,
                message: 'Selected user is not a faculty member'
            });
        }

        // Check if course code already exists
        const existingCourse = await Course.findOne({ courseCode });
        if (existingCourse) {
            return res.status(400).json({
                success: false,
                message: 'Course code already exists'
            });
        }

        const course = await Course.create({
            courseCode,
            courseName,
            description,
            department,
            credits,
            semester,
            year,
            faculty,
            enrollmentStatus: enrollmentStatus || 'open',
            maxStudents: maxStudents || null,
            prerequisites: prerequisites || [],
            syllabus,
            createdBy: req.user._id
        });

        await course.populate('faculty', 'name email');

        res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: course
        });
    } catch (error) {
        console.error('Create course error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get all courses
// @route   GET /api/courses
// @access  All authenticated users
exports.getAllCourses = async (req, res) => {
    try {
        const { 
            department, 
            semester, 
            year, 
            enrollmentStatus, 
            faculty,
            isActive 
        } = req.query;

        const filter = {};
        
        if (department) filter.department = department;
        if (semester) filter.semester = semester;
        if (year) filter.year = parseInt(year);
        if (enrollmentStatus) filter.enrollmentStatus = enrollmentStatus;
        if (faculty) filter.faculty = faculty;
        if (isActive !== undefined) filter.isActive = isActive === 'true';

        const found = await Course.find(filter)
            .populate('faculty', 'name email')
            .populate('createdBy', 'name')
            .sort({ year: -1, semester: 1, courseCode: 1 });

        const counts = await Enrollment.aggregate([
            { $match: { status: 'approved' } },
            { $group: { _id: '$course', count: { $sum: 1 } } }
        ]);
        const countOf = new Map(counts.map(c => [String(c._id), c.count]));
        const courses = found.map(course => ({
            ...course.toObject(),
            enrolledCount: countOf.get(String(course._id)) || 0
        }));

        // For students, also include enrollment status
        if (req.user.role === 'student') {
            const enrollments = await Enrollment.find({
                student: req.user._id,
                course: { $in: courses.map(c => c._id) }
            }).select('course status');

            const enrollmentMap = {};
            enrollments.forEach(e => {
                enrollmentMap[e.course.toString()] = e.status;
            });

            const coursesWithEnrollment = courses.map(course => {
                const courseObj = { ...course };
                courseObj.myEnrollmentStatus = enrollmentMap[course._id.toString()] || null;
                return courseObj;
            });

            return res.json({
                success: true,
                count: coursesWithEnrollment.length,
                data: coursesWithEnrollment
            });
        }

        res.json({
            success: true,
            count: courses.length,
            data: courses
        });
    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  All authenticated users
exports.getCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('faculty', 'name email')
            .populate('createdBy', 'name');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        const courseObj = course.toObject();

        // Add enrollment count
        const enrolledCount = await Enrollment.countDocuments({
            course: course._id,
            status: 'approved'
        });
        courseObj.enrolledCount = enrolledCount;

        // For students, add their enrollment status
        if (req.user.role === 'student') {
            const enrollment = await Enrollment.findOne({
                student: req.user._id,
                course: course._id
            });
            courseObj.myEnrollmentStatus = enrollment ? enrollment.status : null;
        }

        res.json({
            success: true,
            data: courseObj
        });
    } catch (error) {
        console.error('Get course error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Admin only
exports.updateCourse = async (req, res) => {
    try {
        let course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // If faculty is being changed, verify the new faculty
        if (req.body.faculty && req.body.faculty !== course.faculty.toString()) {
            const facultyUser = await User.findById(req.body.faculty);
            if (!facultyUser || facultyUser.role !== 'faculty') {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid faculty assignment'
                });
            }
        }

        course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                returnDocument: 'after',
                runValidators: true
            }
        ).populate('faculty', 'name email');

        res.json({
            success: true,
            message: 'Course updated successfully',
            data: course
        });
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Admin only
exports.deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if there are approved enrollments
        const approvedEnrollments = await Enrollment.countDocuments({
            course: course._id,
            status: 'approved'
        });

        if (approvedEnrollments > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete course with approved enrollments. Consider deactivating instead.'
            });
        }

        // Delete all pending/rejected enrollments
        await Enrollment.deleteMany({ course: course._id });

        await course.deleteOne();

        res.json({
            success: true,
            message: 'Course deleted successfully'
        });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

// @desc    Get courses by faculty
// @route   GET /api/courses/faculty/:facultyId
// @access  Faculty (own courses), Admin (all)
exports.getCoursesByFaculty = async (req, res) => {
    try {
        // Faculty can only view their own courses
        if (req.user.role === 'faculty' && req.user._id.toString() !== req.params.facultyId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const courses = await Course.find({ 
            faculty: req.params.facultyId,
            isActive: true 
        })
        .populate('faculty', 'name email')
        .sort({ year: -1, semester: 1 });

        res.json({
            success: true,
            count: courses.length,
            data: courses
        });
    } catch (error) {
        console.error('Get faculty courses error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error'
        });
    }
};

module.exports = exports;
