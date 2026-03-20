import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Exam from '../models/Exam.js';
import ScheduleTask from '../models/ScheduleTask.js';
import Resource from '../models/Resource.js';
import { addDays, subDays } from 'date-fns';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Exam.deleteMany({});
    await ScheduleTask.deleteMany({});
    await Resource.deleteMany({});

    // Create Test User
    const user = await User.create({
      name: 'Test Student',
      email: 'test@example.com',
      password: 'password123',
      streak: 5,
      preferences: {
        studyHoursPerDay: 4,
        preferredStudyTime: 'morning'
      }
    });

    // Create Sample Exams
    const exam1 = await Exam.create({
      userId: user._id,
      title: 'Data Structures & Algorithms',
      subject: 'Computer Science',
      examDate: addDays(new Date(), 15),
      examType: 'university',
      topics: [
        { name: 'Binary Trees', status: 'completed', estimatedHours: 4 },
        { name: 'Graph Theory', status: 'in_progress', estimatedHours: 6 },
        { name: 'Dynamic Programming', status: 'not_started', estimatedHours: 8 }
      ]
    });

    const exam2 = await Exam.create({
      userId: user._id,
      title: 'Database Management Systems',
      subject: 'Computer Science',
      examDate: addDays(new Date(), 22),
      examType: 'university',
      topics: [
        { name: 'SQL Queries', status: 'completed', estimatedHours: 3 },
        { name: 'Normalization', status: 'not_started', estimatedHours: 4 }
      ]
    });

    // Create Sample Tasks
    await ScheduleTask.create([
      {
        userId: user._id,
        examId: exam1._id,
        topicName: 'Binary Trees',
        taskTitle: 'Study Graph Traversals (BFS/DFS)',
        description: 'Review vertex visiting and edge exploring algorithms.',
        taskType: 'study',
        dueDate: new Date(),
        estimatedMinutes: 90,
        status: 'pending'
      },
      {
        userId: user._id,
        examId: exam1._id,
        topicName: 'Graph Theory',
        taskTitle: 'Graph Theory Practice Problems',
        description: 'Solve 5 problems from LeetCode regarding Graphs.',
        taskType: 'practice',
        dueDate: new Date(),
        estimatedMinutes: 120,
        status: 'pending'
      },
      {
        userId: user._id,
        examId: exam2._id,
        topicName: 'SQL Normalization',
        taskTitle: 'SQL Normalization Video',
        description: 'Watch 1NF, 2NF, 3NF explanation videos.',
        taskType: 'study',
        dueDate: addDays(new Date(), 1),
        estimatedMinutes: 60,
        status: 'pending'
      }
    ]);

    // Create Sample Resources
    await Resource.create([
      {
        userId: user._id,
        title: 'DSA Cheat Sheet',
        type: 'link',
        url: 'https://cheatsheets.com/dsa',
        subject: 'DSA',
        isFavorite: true
      },
      {
        userId: user._id,
        title: 'DBMS Textbook PDF',
        type: 'pdf',
        url: '/uploads/sample-dbms.pdf',
        subject: 'DBMS'
      }
    ]);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seed();
