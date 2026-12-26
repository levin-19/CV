/**
 * Create Sample Users (Faculty and Student)
 * For testing CRUD operations and admin functionality
 */

const mongoose = require('mongoose');
const User = require('../models/User');
const FacultyProfile = require('../models/FacultyProfile');
const { hashPassword } = require('../utils/passwordHelper');
require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });

const PASSWORD = process.env.SAMPLE_PASSWORD;
if (!PASSWORD || PASSWORD.length < 8) {
    console.error('Set SAMPLE_PASSWORD (8 or more characters) in .env first.');
    process.exit(1);
}

// MongoDB Connection
const connectDB = async () => {
    try {
        await mongoose.connect(require('../config/db').getMongoUri());
        console.log('✓ MongoDB connected');
    } catch (error) {
        console.error('✗ MongoDB connection error:', error);
        process.exit(1);
    }
};

// Create Sample Users
const createSampleUsers = async () => {
    try {
        console.log('\n🌱 Creating sample users...\n');

        // Sample Faculty User
        const existingFaculty = await User.findOne({ email: 'faculty.sample@university.edu' });
        if (existingFaculty) {
            console.log('⚠️  Sample faculty already exists. Skipping...');
        } else {
            const hashedPassword = await hashPassword(PASSWORD);
            const facultyUser = await User.create({
                name: 'Dr. Sarah Johnson',
                email: 'faculty.sample@university.edu',
                password: hashedPassword,
                role: 'faculty',
                department: 'Computer Science',
                isActive: true
            });

            // Create faculty profile
            await FacultyProfile.create({
                userId: facultyUser._id,
                fullName: 'Dr. Sarah Johnson',
                department: 'Computer Science',
                designation: 'Associate Professor',
                universityEmail: 'faculty.sample@university.edu',
                contactNumber: '+1-555-0123',
                officeLocation: 'CS Building, Room 301',
                officeHours: 'Mon-Fri: 2:00 PM - 4:00 PM',
                bio: 'Dr. Sarah Johnson is an Associate Professor in the Computer Science department with expertise in Data Structures, Algorithms, and Machine Learning. She has been teaching for over 10 years.',
                specialization: 'Data Science & Machine Learning',
                education: 'Ph.D. in Computer Science from MIT',
                experience: '10+ years in academia and research',
                researchInterests: 'Machine Learning, Data Mining, AI Ethics',
                publicationCount: 25
            });

            console.log('✓ Sample Faculty created:');
            console.log(`   Email: faculty.sample@university.edu`);
            console.log(`   Password: the SAMPLE_PASSWORD from .env`);
            console.log(`   Name: Dr. Sarah Johnson`);
            console.log(`   Role: faculty\n`);
        }

        // Sample Student User
        const existingStudent = await User.findOne({ email: 'student.sample@university.edu' });
        if (existingStudent) {
            console.log('⚠️  Sample student already exists. Skipping...');
        } else {
            const hashedPassword = await hashPassword(PASSWORD);
            const studentUser = await User.create({
                name: 'John Smith',
                email: 'student.sample@university.edu',
                password: hashedPassword,
                role: 'student',
                department: 'Computer Science',
                isActive: true
            });

            console.log('✓ Sample Student created:');
            console.log(`   Email: student.sample@university.edu`);
            console.log(`   Password: the SAMPLE_PASSWORD from .env`);
            console.log(`   Name: John Smith`);
            console.log(`   Role: student\n`);
        }

        console.log('✅ Sample users created successfully!');
        console.log('\n📝 Login Credentials Summary:');
        console.log('─────────────────────────────────────────────────');
        console.log('FACULTY:');
        console.log('  Email: faculty.sample@university.edu');
        console.log('  Password: the SAMPLE_PASSWORD from .env');
        console.log('\nSTUDENT:');
        console.log('  Email: student.sample@university.edu');
        console.log('  Password: the SAMPLE_PASSWORD from .env');
        console.log('─────────────────────────────────────────────────\n');

    } catch (error) {
        console.error('✗ Error creating sample users:', error);
        throw error;
    }
};

// Main execution
const main = async () => {
    try {
        await connectDB();
        await createSampleUsers();
        console.log('✓ Script completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('✗ Script failed:', error);
        process.exit(1);
    }
};

// Run the script
main();
