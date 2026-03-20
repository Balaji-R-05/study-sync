# 📚 StudySync — Centralized Academic Resource & Study Planning Portal
### Complete MVP Build Guide for Agents

> **Stack:** React 18 + Vite · Node.js/Express · MongoDB (Docker) · Google Gemini 1.5 Flash · Tailwind CSS
> **Goal:** A fully working MVP where students can plan exams, organize resources, generate AI study schedules, and track preparation progress.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Rationale](#2-tech-stack--rationale)
3. [Complete Folder Structure](#3-complete-folder-structure)
4. [Prerequisites](#4-prerequisites)
5. [MongoDB Setup via Docker](#5-mongodb-setup-via-docker)
6. [Environment Variables](#6-environment-variables)
7. [Database Schemas](#7-database-schemas)
8. [Backend API — Express Server](#8-backend-api--express-server)
9. [Gemini LLM Integration](#9-gemini-llm-integration)
10. [Frontend — React + Vite](#10-frontend--react--vite)
11. [Feature Implementation Guide](#11-feature-implementation-guide)
12. [API Reference](#12-api-reference)
13. [Running the Full Stack](#13-running-the-full-stack)
14. [MVP Checklist](#14-mvp-checklist)

---

## 1. Project Overview

StudySync is a centralized academic command center. Students input their exam dates and syllabuses, and the platform:

- Generates a structured day-by-day study schedule using **Gemini LLM**
- Provides a **Resource Hub** to bookmark/upload study materials per topic
- Shows a **Progress Tracker** with visual syllabus completion
- Runs **Readiness Check-Ins** that auto-reprioritize weak topics
- Sends **deadline alerts** when exam dates are close

### Core MVP Screens

| Screen | Route | Purpose |
|--------|-------|---------|
| Dashboard | `/` | Overview: today's tasks, streaks, upcoming exams |
| Exams | `/exams` | Add/manage exam entries with dates & syllabuses |
| Schedule | `/schedule` | AI-generated timetable; mark tasks done |
| Resources | `/resources` | Upload PDFs, link URLs, tag by subject/topic |
| Progress | `/progress` | Syllabus completion charts, readiness scores |
| Check-In | `/checkin` | Weekly self-assessment per topic |
| Placement | `/placement` | DSA + Aptitude + HR prep mode |

---

## 2. Tech Stack & Rationale

### Frontend
- **React 18 + Vite** — fast dev server, HMR, plain JSX (no framework overhead)
- **React Router v6** — client-side routing with `<BrowserRouter>` and `<Routes>`
- **Tailwind CSS** — utility-first, rapid UI
- **Recharts** — progress charts and heatmaps
- **React Hook Form** — form handling and validation
- **Axios** — HTTP client with interceptors for auth headers
- **date-fns** — date arithmetic for schedule generation
- **Context API** — global auth state (no Redux needed for MVP)

### Backend
- **Node.js + Express** — REST API server (fully decoupled from React frontend)
- **Mongoose** — MongoDB ODM with schema validation
- **Multer + AWS S3 / local disk** — file upload handling
- **node-cron** — scheduled jobs (daily reminders, streak updates)
- **jsonwebtoken + bcryptjs** — auth

### Database
- **MongoDB 7** running in **Docker** via `docker-compose`
- **MongoDB Compass** optional for GUI inspection

### AI
- **Google Gemini 1.5 Flash** via `@google/generative-ai` SDK
  - Schedule generation
  - Topic breakdown suggestions
  - Readiness gap analysis
  - Study tip generation

---

## 3. Complete Folder Structure

```
studysync/
├── docker-compose.yml              # MongoDB + Mongo Express containers
├── .env                            # Root env (shared secrets)
│
├── server/                         # Express backend
│   ├── package.json
│   ├── .env                        # Server-specific env
│   ├── src/
│   │   ├── index.js                # Entry point
│   │   ├── config/
│   │   │   ├── db.js               # Mongoose connection
│   │   │   └── gemini.js           # Gemini client setup
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Exam.js
│   │   │   ├── Topic.js
│   │   │   ├── ScheduleTask.js
│   │   │   ├── Resource.js
│   │   │   ├── CheckIn.js
│   │   │   └── StudySession.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── exam.routes.js
│   │   │   ├── schedule.routes.js
│   │   │   ├── resource.routes.js
│   │   │   ├── checkin.routes.js
│   │   │   ├── progress.routes.js
│   │   │   └── gemini.routes.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── exam.controller.js
│   │   │   ├── schedule.controller.js
│   │   │   ├── resource.controller.js
│   │   │   ├── checkin.controller.js
│   │   │   ├── progress.controller.js
│   │   │   └── gemini.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── upload.middleware.js
│   │   │   └── errorHandler.js
│   │   ├── services/
│   │   │   ├── gemini.service.js   # All LLM calls live here
│   │   │   ├── schedule.service.js # Schedule generation logic
│   │   │   └── cron.service.js     # Streak + reminder jobs
│   │   └── utils/
│   │       ├── dateHelpers.js
│   │       └── responseHelper.js
│   └── uploads/                    # Local file storage (dev only)
│
└── client/                         # React + Vite frontend
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    ├── .env
    ├── public/
    └── src/
        ├── main.jsx                 # Vite entry point
        ├── App.jsx                  # Root with Router + AuthProvider
        ├── api/
        │   └── axios.js             # Axios instance with JWT interceptor
        ├── context/
        │   └── AuthContext.jsx      # Global auth state via Context API
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Exams.jsx
        │   ├── ExamDetail.jsx
        │   ├── Schedule.jsx
        │   ├── Resources.jsx
        │   ├── Progress.jsx
        │   ├── CheckIn.jsx
        │   ├── Placement.jsx
        │   ├── Login.jsx
        │   └── Register.jsx
        ├── components/
        │   ├── layout/
        │   │   ├── Sidebar.jsx
        │   │   ├── Header.jsx
        │   │   ├── AppLayout.jsx    # Wraps protected pages with sidebar
        │   │   └── MobileNav.jsx
        │   ├── dashboard/
        │   │   ├── TodayTasks.jsx
        │   │   ├── ExamCountdown.jsx
        │   │   ├── StreakCard.jsx
        │   │   └── ReadinessGauge.jsx
        │   ├── exams/
        │   │   ├── ExamCard.jsx
        │   │   ├── ExamForm.jsx
        │   │   └── TopicList.jsx
        │   ├── schedule/
        │   │   ├── WeekView.jsx
        │   │   ├── TaskCard.jsx
        │   │   └── GenerateModal.jsx
        │   ├── resources/
        │   │   ├── ResourceCard.jsx
        │   │   ├── UploadForm.jsx
        │   │   └── FilterBar.jsx
        │   ├── progress/
        │   │   ├── SyllabusRing.jsx
        │   │   ├── HeatmapGrid.jsx
        │   │   └── TopicTable.jsx
        │   ├── checkin/
        │   │   └── ConfidenceSlider.jsx
        │   └── ui/                  # Shared primitives (Modal, Button, Spinner)
        │       ├── Modal.jsx
        │       ├── Button.jsx
        │       ├── Spinner.jsx
        │       └── Badge.jsx
        └── hooks/
            ├── useExams.js
            ├── useSchedule.js
            ├── useProgress.js
            └── useAuth.js
```

---

## 4. Prerequisites

Install these before starting:

```bash
# Node.js 20+
node --version   # must be >= 20.0.0

# Docker & Docker Compose
docker --version
docker compose version

# npm comes with Node.js — no extra install needed
npm --version   # must be >= 9.0.0
```

Get your API key:
- Go to https://aistudio.google.com/app/apikey
- Create a new key — copy it for `.env`

---

## 5. MongoDB Setup via Docker

### `docker-compose.yml` — place at project root

```yaml
version: "3.8"

services:
  mongodb:
    image: mongo:7.0
    container_name: studysync-mongo
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: studysync_admin
      MONGO_INITDB_ROOT_PASSWORD: studysync_secret_2024
      MONGO_INITDB_DATABASE: studysync
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
      - ./mongo-init.js:/docker-entrypoint-initdb.d/mongo-init.js:ro
    networks:
      - studysync-net

  mongo-express:
    image: mongo-express:1.0.2
    container_name: studysync-mongo-ui
    restart: unless-stopped
    depends_on:
      - mongodb
    environment:
      ME_CONFIG_MONGODB_ADMINUSERNAME: studysync_admin
      ME_CONFIG_MONGODB_ADMINPASSWORD: studysync_secret_2024
      ME_CONFIG_MONGODB_URL: mongodb://studysync_admin:studysync_secret_2024@mongodb:27017/
      ME_CONFIG_BASICAUTH: false
    ports:
      - "8081:8081"
    networks:
      - studysync-net

volumes:
  mongo_data:
    driver: local

networks:
  studysync-net:
    driver: bridge
```

### `mongo-init.js` — database initializer

```javascript
// This runs once when MongoDB container first starts
db = db.getSiblingDB('studysync');

db.createUser({
  user: 'studysync_user',
  pwd: 'studysync_user_pass',
  roles: [{ role: 'readWrite', db: 'studysync' }]
});

// Create initial indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.exams.createIndex({ userId: 1, examDate: 1 });
db.scheduletasks.createIndex({ userId: 1, dueDate: 1 });
db.resources.createIndex({ userId: 1, subject: 1 });
db.checkins.createIndex({ userId: 1, createdAt: -1 });

print('✅ MongoDB studysync database initialized');
```

### Start MongoDB

```bash
# From project root
docker compose up -d

# Verify containers are running
docker compose ps

# View MongoDB logs
docker compose logs mongodb

# Access Mongo Express UI (browser)
# http://localhost:8081

# Stop containers (data persists in volume)
docker compose down

# Stop AND delete all data
docker compose down -v
```

### Connection Strings

```
# From host machine (backend server)
mongodb://studysync_user:studysync_user_pass@localhost:27017/studysync

# From inside Docker network (container-to-container)
mongodb://studysync_user:studysync_user_pass@mongodb:27017/studysync
```

---

## 6. Environment Variables

### `/server/.env`

```env
# Server
NODE_ENV=development
PORT=5000

# MongoDB
MONGO_URI=mongodb://studysync_user:studysync_user_pass@localhost:27017/studysync

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production_min_32_chars
JWT_EXPIRES_IN=7d

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key_from_aistudio

# File Upload (local dev)
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10

# CORS
CLIENT_URL=http://localhost:5173
```

### `/client/.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=StudySync
```

---

## 7. Database Schemas

### `server/src/models/User.js`

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false  // never returned in queries by default
  },
  avatar: { type: String, default: null },
  streak: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: null },
  totalStudyMinutes: { type: Number, default: 0 },
  preferences: {
    studyHoursPerDay: { type: Number, default: 4 },
    preferredStudyTime: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'night'],
      default: 'morning'
    },
    weekendStudy: { type: Boolean, default: true },
    notifications: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

### `server/src/models/Exam.js`

```javascript
const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  estimatedHours: { type: Number, default: 2 },
  completedHours: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  confidenceScore: { type: Number, min: 0, max: 5, default: 0 },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }]
});

const examSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Exam title is required'],
    trim: true,
    maxlength: 200
  },
  subject: { type: String, required: true, trim: true },
  examDate: { type: Date, required: [true, 'Exam date is required'] },
  examType: {
    type: String,
    enum: ['university', 'placement', 'certification', 'competitive', 'other'],
    default: 'university'
  },
  topics: [topicSchema],
  totalEstimatedHours: { type: Number, default: 0 },
  completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
  readinessScore: { type: Number, default: 0, min: 0, max: 100 },
  scheduleGenerated: { type: Boolean, default: false },
  notes: { type: String, maxlength: 1000 },
  color: { type: String, default: '#0891B2' }  // for UI differentiation
}, {
  timestamps: true
});

// Auto-compute completion percentage before save
examSchema.pre('save', function(next) {
  if (this.topics && this.topics.length > 0) {
    const completed = this.topics.filter(t => t.status === 'completed').length;
    this.completionPercentage = Math.round((completed / this.topics.length) * 100);
    this.totalEstimatedHours = this.topics.reduce((sum, t) => sum + t.estimatedHours, 0);
  }
  next();
});

module.exports = mongoose.model('Exam', examSchema);
```

### `server/src/models/ScheduleTask.js`

```javascript
const mongoose = require('mongoose');

const scheduleTaskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  topicName: { type: String, required: true },
  taskTitle: { type: String, required: true },
  description: { type: String },
  taskType: {
    type: String,
    enum: ['study', 'revision', 'practice', 'mock_test', 'rest'],
    default: 'study'
  },
  dueDate: { type: Date, required: true, index: true },
  startTime: { type: String },   // "09:00"
  endTime: { type: String },     // "11:00"
  estimatedMinutes: { type: Number, default: 60 },
  actualMinutes: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'skipped'],
    default: 'pending'
  },
  completedAt: { type: Date, default: null },
  aiGenerated: { type: Boolean, default: false },
  order: { type: Number, default: 0 }  // ordering within a day
}, {
  timestamps: true
});

// Index for fetching today's tasks efficiently
scheduleTaskSchema.index({ userId: 1, dueDate: 1, status: 1 });

module.exports = mongoose.model('ScheduleTask', scheduleTaskSchema);
```

### `server/src/models/Resource.js`

```javascript
const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  description: { type: String, maxlength: 1000 },
  type: {
    type: String,
    enum: ['pdf', 'link', 'note', 'video', 'code', 'other'],
    required: true
  },
  url: { type: String },            // for links and videos
  filePath: { type: String },       // for uploaded files
  fileName: { type: String },
  fileSize: { type: Number },       // bytes
  subject: { type: String, required: true, trim: true },
  topic: { type: String, trim: true },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    default: null
  },
  tags: [{ type: String, lowercase: true }],
  isFavorite: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

resourceSchema.index({ userId: 1, subject: 1, topic: 1 });

module.exports = mongoose.model('Resource', resourceSchema);
```

### `server/src/models/CheckIn.js`

```javascript
const mongoose = require('mongoose');

const topicRatingSchema = new mongoose.Schema({
  topicName: { type: String, required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  confidenceScore: { type: Number, min: 1, max: 5, required: true },
  // 1=Not started, 2=Barely, 3=Okay, 4=Good, 5=Very confident
  notes: { type: String, maxlength: 500 }
}, { _id: false });

const checkInSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  weekNumber: { type: Number },  // ISO week
  year: { type: Number },
  topicRatings: [topicRatingSchema],
  overallMood: {
    type: String,
    enum: ['stressed', 'okay', 'good', 'confident'],
    default: 'okay'
  },
  aiInsight: { type: String },   // Gemini-generated analysis text
  priorityTopics: [{ type: String }]  // AI-suggested focus areas
}, {
  timestamps: true
});

checkInSchema.index({ userId: 1, year: 1, weekNumber: 1 }, { unique: true });

module.exports = mongoose.model('CheckIn', checkInSchema);
```

### `server/src/models/StudySession.js`

```javascript
const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScheduleTask' },
  topicName: { type: String },
  durationMinutes: { type: Number, required: true, min: 1 },
  startedAt: { type: Date, required: true },
  endedAt: { type: Date, required: true },
  sessionDate: { type: Date, required: true },  // date-only for heatmap queries
  sessionType: {
    type: String,
    enum: ['pomodoro', 'free', 'timed'],
    default: 'free'
  }
}, {
  timestamps: true
});

// Heatmap query index
studySessionSchema.index({ userId: 1, sessionDate: 1 });

module.exports = mongoose.model('StudySession', studySessionSchema);
```

---

## 8. Backend API — Express Server

### `server/src/index.js` — Entry Point

```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { startCronJobs } = require('./services/cron.service');

// Route imports
const authRoutes = require('./routes/auth.routes');
const examRoutes = require('./routes/exam.routes');
const scheduleRoutes = require('./routes/schedule.routes');
const resourceRoutes = require('./routes/resource.routes');
const checkinRoutes = require('./routes/checkin.routes');
const progressRoutes = require('./routes/progress.routes');
const geminiRoutes = require('./routes/gemini.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/checkins', checkinRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/gemini', geminiRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  startCronJobs();
});
```

### `server/src/config/db.js`

```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 7+ doesn't need these options but good practice
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

// Handle unexpected disconnections
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting reconnect...');
});

module.exports = connectDB;
```

### `server/src/middleware/auth.middleware.js`

```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

module.exports = { protect };
```

### `server/src/middleware/errorHandler.js`

```javascript
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(e => e.message).join(', ');
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  console.error(`[${statusCode}] ${message}`);
  res.status(statusCode).json({ success: false, message, ...(process.env.NODE_ENV === 'development' && { stack: err.stack }) });
};

module.exports = errorHandler;
```

### `server/src/controllers/auth.controller.js`

```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN
});

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, streak: user.streak }
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Update streak
    const today = new Date().toDateString();
    const lastActive = user.lastActiveDate?.toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (lastActive === yesterday) {
      user.streak += 1;
    } else if (lastActive !== today) {
      user.streak = 1;
    }
    user.lastActiveDate = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, streak: user.streak }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
```

### `server/src/controllers/exam.controller.js`

```javascript
const Exam = require('../models/Exam');

// GET /api/exams
exports.getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({ userId: req.user._id }).sort({ examDate: 1 });
    res.json({ success: true, data: exams });
  } catch (error) { next(error); }
};

// POST /api/exams
exports.createExam = async (req, res, next) => {
  try {
    const exam = await Exam.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// GET /api/exams/:id
exports.getExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.id, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// PUT /api/exams/:id
exports.updateExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// PATCH /api/exams/:examId/topics/:topicId
exports.updateTopic = async (req, res, next) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.examId, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

    const topic = exam.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });

    Object.assign(topic, req.body);
    await exam.save();
    res.json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// DELETE /api/exams/:id
exports.deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, message: 'Exam deleted' });
  } catch (error) { next(error); }
};
```

### `server/src/controllers/schedule.controller.js`

```javascript
const ScheduleTask = require('../models/ScheduleTask');
const StudySession = require('../models/StudySession');
const { generateScheduleWithGemini } = require('../services/gemini.service');

// GET /api/schedule?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
exports.getSchedule = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { userId: req.user._id };

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
    }

    const tasks = await ScheduleTask.find(query)
      .populate('examId', 'title subject color')
      .sort({ dueDate: 1, order: 1 });

    res.json({ success: true, data: tasks });
  } catch (error) { next(error); }
};

// POST /api/schedule/generate  — calls Gemini
exports.generateSchedule = async (req, res, next) => {
  try {
    const { examId, preferences } = req.body;
    const Exam = require('../models/Exam');

    const exam = await Exam.findOne({ _id: examId, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

    // Delete old AI-generated tasks for this exam
    await ScheduleTask.deleteMany({ examId, userId: req.user._id, aiGenerated: true });

    // Generate with Gemini
    const tasks = await generateScheduleWithGemini(exam, req.user, preferences);

    // Bulk insert generated tasks
    const insertedTasks = await ScheduleTask.insertMany(
      tasks.map(t => ({ ...t, userId: req.user._id, examId, aiGenerated: true }))
    );

    // Mark exam as having a schedule
    await Exam.findByIdAndUpdate(examId, { scheduleGenerated: true });

    res.status(201).json({ success: true, data: insertedTasks, count: insertedTasks.length });
  } catch (error) { next(error); }
};

// PATCH /api/schedule/:taskId/complete
exports.completeTask = async (req, res, next) => {
  try {
    const task = await ScheduleTask.findOneAndUpdate(
      { _id: req.params.taskId, userId: req.user._id },
      { status: 'completed', completedAt: new Date(), actualMinutes: req.body.actualMinutes },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Log study session
    if (req.body.actualMinutes > 0) {
      const sessionDate = new Date(task.dueDate);
      sessionDate.setHours(0, 0, 0, 0);
      await StudySession.create({
        userId: req.user._id,
        examId: task.examId,
        taskId: task._id,
        topicName: task.topicName,
        durationMinutes: req.body.actualMinutes,
        startedAt: new Date(),
        endedAt: new Date(),
        sessionDate
      });
    }

    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};
```

---

## 9. Gemini LLM Integration

### `server/src/config/gemini.js`

```javascript
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use Flash for speed and cost efficiency in MVP
const getModel = () => genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 4096,
  }
});

module.exports = { getModel };
```

### `server/src/services/gemini.service.js` — Core LLM Logic

This file contains all prompts and Gemini calls. Each function is a standalone LLM call.

```javascript
const { getModel } = require('../config/gemini');
const { differenceInDays, format, addDays } = require('date-fns');

/**
 * FEATURE 1: Generate a full study schedule for an exam
 * Returns an array of task objects ready for DB insertion
 */
exports.generateScheduleWithGemini = async (exam, user, preferences = {}) => {
  const model = getModel();
  const today = new Date();
  const daysUntilExam = differenceInDays(new Date(exam.examDate), today);
  const studyHoursPerDay = preferences.studyHoursPerDay || user.preferences?.studyHoursPerDay || 4;
  const weekendStudy = preferences.weekendStudy ?? user.preferences?.weekendStudy ?? true;

  const topicsText = exam.topics.map((t, i) =>
    `${i + 1}. ${t.name} (estimated ${t.estimatedHours}h, priority: ${t.priority})`
  ).join('\n');

  const prompt = `
You are an expert academic study planner. Generate a structured daily study schedule.

EXAM DETAILS:
- Subject: ${exam.subject}
- Exam Title: ${exam.title}
- Exam Date: ${format(new Date(exam.examDate), 'yyyy-MM-dd')}
- Days until exam: ${daysUntilExam}
- Topics to cover:
${topicsText}

STUDENT PREFERENCES:
- Study hours per day: ${studyHoursPerDay}
- Weekend study: ${weekendStudy}
- Preferred time: ${user.preferences?.preferredStudyTime || 'morning'}

RULES:
1. Allocate more time to high-priority topics
2. Include revision sessions in the last 20% of days
3. Add a mock test task 2 days before exam
4. Keep task duration between 45-120 minutes
5. Day before exam: only light revision, no new topics
6. Distribute topics across days logically (related topics together)

OUTPUT FORMAT (respond ONLY with valid JSON, no markdown):
{
  "tasks": [
    {
      "topicName": "string",
      "taskTitle": "string (action-oriented, e.g. 'Study Binary Trees')",
      "description": "string (what exactly to do in this session)",
      "taskType": "study|revision|practice|mock_test|rest",
      "dueDate": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "estimatedMinutes": number,
      "order": number
    }
  ]
}

Generate tasks from ${format(today, 'yyyy-MM-dd')} to ${format(new Date(exam.examDate), 'yyyy-MM-dd')}.
Only output the JSON object, nothing else.
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  // Strip markdown code fences if present
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(clean);

  // Convert date strings to Date objects
  return parsed.tasks.map(task => ({
    ...task,
    dueDate: new Date(task.dueDate)
  }));
};

/**
 * FEATURE 2: Analyze check-in results and suggest priority topics
 */
exports.analyzeCheckIn = async (checkInData, upcomingExams) => {
  const model = getModel();

  const topicRatingsText = checkInData.topicRatings.map(r =>
    `- ${r.topicName}: ${r.confidenceScore}/5`
  ).join('\n');

  const examsText = upcomingExams.map(e =>
    `- ${e.title} on ${format(new Date(e.examDate), 'MMM dd')}`
  ).join('\n');

  const prompt = `
You are an academic advisor analyzing a student's weekly self-assessment.

STUDENT CONFIDENCE RATINGS (1=Not started, 5=Very confident):
${topicRatingsText}

UPCOMING EXAMS:
${examsText}

OVERALL MOOD: ${checkInData.overallMood}

Analyze this data and respond ONLY with valid JSON:
{
  "insight": "2-3 sentence personalized insight about their preparation status",
  "priorityTopics": ["topic1", "topic2", "topic3"],
  "suggestion": "One specific, actionable study tip for this week",
  "readinessScore": number between 0-100
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
};

/**
 * FEATURE 3: Suggest topics when student creates an exam
 */
exports.suggestTopics = async (subject, examType) => {
  const model = getModel();

  const prompt = `
A student is preparing for a ${examType} exam in "${subject}".

Suggest a comprehensive list of topics they should cover.
Respond ONLY with valid JSON:
{
  "topics": [
    {
      "name": "Topic Name",
      "estimatedHours": number,
      "priority": "high|medium|low"
    }
  ]
}

Include 8-15 topics. Prioritize based on typical exam weightage.
Only output the JSON, nothing else.
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
};

/**
 * FEATURE 4: Generate a study tip for a specific topic
 */
exports.getStudyTip = async (topicName, subject) => {
  const model = getModel();

  const prompt = `
Give a practical, specific study tip for a student learning "${topicName}" in ${subject}.
Keep it to 2-3 sentences. Be direct and actionable. No fluff.
`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

/**
 * FEATURE 5: Generate placement prep roadmap
 */
exports.generatePlacementRoadmap = async (targetCompanies, timelineDays, currentLevel) => {
  const model = getModel();

  const prompt = `
Create a placement preparation roadmap for a student.

TARGET: ${targetCompanies.join(', ')}
TIMELINE: ${timelineDays} days
CURRENT LEVEL: ${currentLevel} (beginner/intermediate/advanced)

Respond ONLY with valid JSON:
{
  "phases": [
    {
      "name": "Phase name",
      "duration": "X weeks",
      "focus": ["topic1", "topic2"],
      "dailyGoal": "What to do daily",
      "resources": ["resource1", "resource2"]
    }
  ],
  "dailySchedule": {
    "dsa": "X hours",
    "aptitude": "X hours",
    "projects": "X hours"
  },
  "keyMilestones": ["milestone1", "milestone2"]
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
};
```

### `server/src/routes/gemini.routes.js`

```javascript
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const geminiCtrl = require('../controllers/gemini.controller');

router.use(protect);

router.post('/suggest-topics', geminiCtrl.suggestTopics);
router.post('/study-tip', geminiCtrl.getStudyTip);
router.post('/placement-roadmap', geminiCtrl.placementRoadmap);

module.exports = router;
```

### `server/src/controllers/gemini.controller.js`

```javascript
const geminiService = require('../services/gemini.service');

exports.suggestTopics = async (req, res, next) => {
  try {
    const { subject, examType } = req.body;
    if (!subject) return res.status(400).json({ success: false, message: 'subject is required' });

    const data = await geminiService.suggestTopics(subject, examType || 'university');
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

exports.getStudyTip = async (req, res, next) => {
  try {
    const { topicName, subject } = req.body;
    const tip = await geminiService.getStudyTip(topicName, subject);
    res.json({ success: true, data: { tip } });
  } catch (error) { next(error); }
};

exports.placementRoadmap = async (req, res, next) => {
  try {
    const { targetCompanies, timelineDays, currentLevel } = req.body;
    const data = await geminiService.generatePlacementRoadmap(
      targetCompanies || ['Product-based companies'],
      timelineDays || 90,
      currentLevel || 'intermediate'
    );
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
```

---

## 10. Frontend — React + Vite

### `client/src/api/axios.js`

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('studysync_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('studysync_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### `client/src/context/AuthContext.jsx`

```jsx
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('studysync_token');
    if (token) {
      api.get('/auth/me')
        .then(({ data }) => setUser(data.user))
        .catch(() => localStorage.removeItem('studysync_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('studysync_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('studysync_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('studysync_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

### `client/src/App.jsx`

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';

// Pages
import Dashboard   from './pages/Dashboard';
import Exams       from './pages/Exams';
import ExamDetail  from './pages/ExamDetail';
import Schedule    from './pages/Schedule';
import Resources   from './pages/Resources';
import Progress    from './pages/Progress';
import CheckIn     from './pages/CheckIn';
import Placement   from './pages/Placement';
import Login       from './pages/Login';
import Register    from './pages/Register';

// Guard: redirect to /login if not authenticated
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes — wrapped in sidebar layout */}
          <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            <Route index          element={<Dashboard />} />
            <Route path="exams"   element={<Exams />} />
            <Route path="exams/:id" element={<ExamDetail />} />
            <Route path="schedule"  element={<Schedule />} />
            <Route path="resources" element={<Resources />} />
            <Route path="progress"  element={<Progress />} />
            <Route path="checkin"   element={<CheckIn />} />
            <Route path="placement" element={<Placement />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

### `client/src/main.jsx`

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';  // Tailwind base styles

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### `client/index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>StudySync — Academic Planning Portal</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### `client/vite.config.js`

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls to backend in dev — avoids CORS issues
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
```

> **Proxy tip:** With this Vite proxy, you can set `VITE_API_URL=/api` in `.env` and all API calls hit `localhost:5173/api/*` in dev, which Vite forwards to Express. No CORS headers needed during development.

### `client/tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0891B2',
          dark:    '#065A82',
          light:   '#CFFAFE',
        },
      },
    },
  },
  plugins: [],
};
```

### `client/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### `client/src/hooks/useExams.js`

```javascript
import { useState, useEffect } from 'react';
import api from '../api/axios';

export function useExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/exams');
      setExams(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const createExam = async (payload) => {
    const { data } = await api.post('/exams', payload);
    setExams(prev => [...prev, data.data]);
    return data.data;
  };

  const updateExam = async (id, payload) => {
    const { data } = await api.put(`/exams/${id}`, payload);
    setExams(prev => prev.map(e => e._id === id ? data.data : e));
    return data.data;
  };

  const deleteExam = async (id) => {
    await api.delete(`/exams/${id}`);
    setExams(prev => prev.filter(e => e._id !== id));
  };

  useEffect(() => { fetchExams(); }, []);

  return { exams, loading, error, createExam, updateExam, deleteExam, refetch: fetchExams };
}
```

### `client/src/components/layout/AppLayout.jsx`

```jsx
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useState } from 'react';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar — fixed on desktop, drawer on mobile */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Outlet renders the matched child route page */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

### `client/src/components/layout/Sidebar.jsx`

```jsx
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/',          label: 'Dashboard',  icon: '🏠' },
  { to: '/exams',     label: 'My Exams',   icon: '📋' },
  { to: '/schedule',  label: 'Schedule',   icon: '📅' },
  { to: '/resources', label: 'Resources',  icon: '📚' },
  { to: '/progress',  label: 'Progress',   icon: '📊' },
  { to: '/checkin',   label: 'Check-In',   icon: '✅' },
  { to: '/placement', label: 'Placement',  icon: '🚀' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed md:static inset-y-0 left-0 z-30
        w-64 bg-slate-900 text-white flex flex-col
        transform transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="p-5 border-b border-slate-700">
          <h1 className="text-xl font-bold text-cyan-400">📚 StudySync</h1>
          <p className="text-xs text-slate-400 mt-1">{user?.name}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                 ${isActive
                   ? 'bg-cyan-600 text-white font-medium'
                   : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                 }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Streak + Logout */}
        <div className="p-4 border-t border-slate-700">
          <div className="text-sm text-slate-400 mb-3">
            🔥 {user?.streak || 0} day streak
          </div>
          <button
            onClick={logout}
            className="w-full text-left text-sm text-slate-400 hover:text-red-400 transition-colors"
          >
            → Logout
          </button>
        </div>
      </aside>
    </>
  );
}
```

---

## 11. Feature Implementation Guide

Follow this order when building. Each feature builds on the previous.

---

### Phase 1 — Auth & Foundation (Day 1-2)

**Backend:**
1. Implement `auth.controller.js` register + login
2. Create `auth.routes.js` with POST `/register` and `/login`
3. Add `protect` middleware
4. Test with curl or Postman

**Frontend:**
1. Build `/auth/login` and `/auth/register` pages with forms
2. Store JWT in `localStorage` on success
3. Create `useAuth` hook
4. Add `ProtectedRoute` wrapper component
5. Build `Sidebar` and `Header` layout components

**Verify:** Can register, login, get JWT, and see the dashboard skeleton.

---

### Phase 2 — Exam Management (Day 2-3)

**Backend:**
1. Implement all `exam.controller.js` methods
2. Wire `exam.routes.js` with protect middleware
3. Implement `updateTopic` endpoint for individual topic status

**Frontend:**
1. Build `/exams` page — list all exams with countdown badge
2. Build "Add Exam" modal/form:
   - Fields: title, subject, examDate, examType, color
   - After save, show "Add Topics" step
   - **Add Gemini button:** "Suggest Topics with AI" → calls `POST /api/gemini/suggest-topics`
3. Topic list with checkboxes to select/deselect suggested topics
4. Build exam detail page `/exams/:id` using `useParams()` from React Router — show topic list with status toggles

**Verify:** Create exam, get AI topic suggestions, add topics, see completion %.

---

### Phase 3 — AI Schedule Generator (Day 3-4)

**Backend:**
1. Complete `gemini.service.js` `generateScheduleWithGemini` function
2. Implement `schedule.controller.js` `generateSchedule` endpoint
3. Implement `getSchedule` with date filtering
4. Implement `completeTask` with session logging

**Frontend:**
1. Build `/schedule` page with week view
2. "Generate Schedule" button → opens modal asking for preferences
3. Show loading state while Gemini generates (can take 3-8 seconds)
4. Display tasks grouped by day
5. Each task card: checkmark to complete, shows time slots
6. Mark complete → opens "How many minutes did you actually study?" dialog

**Verify:** Generate schedule for an exam, see tasks spread across days, complete tasks.

---

### Phase 4 — Resource Hub (Day 4-5)

**Backend:**
1. Add Multer middleware for file uploads
2. Implement `resource.controller.js` CRUD
3. Add file serving from `/uploads` static route

**Frontend:**
1. Build `/resources` page with grid layout
2. Left sidebar filter by subject/topic/type
3. "Add Resource" modal:
   - Type selector (PDF, Link, Note, Video, Code)
   - For PDF: file upload input
   - For Link/Video: URL input
   - Subject and topic selectors (pulled from existing exams)
   - Tags input
4. Resource cards with preview, favorite toggle, view count
5. Search bar for title/tag search

**Verify:** Upload a PDF, add a link, filter by subject.

---

### Phase 5 — Progress Tracker (Day 5-6)

**Backend:**
1. Implement `progress.controller.js`:
   ```
   GET /api/progress/summary → { totalTopics, completed, percentage, studyMinutesThisWeek }
   GET /api/progress/heatmap?year=2024 → daily study minutes for past year
   GET /api/progress/by-exam → per-exam completion breakdown
   ```
2. Aggregate StudySession data for heatmap
3. Calculate readiness scores from topics + check-ins

**Frontend:**
1. Build `/progress` page
2. **Summary cards row:** Total study hours, Current streak, Topics completed, Overall readiness
3. **Syllabus completion rings:** One donut chart per exam (using Recharts `PieChart`)
4. **Study heatmap:** GitHub-style grid (52 weeks × 7 days), color intensity = study minutes
5. **Topic table:** Per-exam topic list with status, confidence, completion

**Heatmap component tip:** Use a CSS grid with 365 cells. Color cells using Tailwind opacity classes based on `minutes / maxMinutes` ratio.

---

### Phase 6 — Weekly Check-In (Day 6-7)

**Backend:**
1. Implement `checkin.controller.js`:
   ```
   POST /api/checkins → create check-in, call Gemini for analysis
   GET /api/checkins → list past check-ins
   GET /api/checkins/latest → most recent check-in
   ```
2. After saving ratings, call `geminiService.analyzeCheckIn`
3. Store AI insight and priority topics in the document

**Frontend:**
1. Build `/checkin` page
2. If check-in done this week: show results from last check-in (AI insight + priority topics)
3. If not done: show check-in form:
   - Collect all exam topics from active exams
   - For each topic: 5-star confidence slider
   - Overall mood selector (4 options with emojis)
4. Submit → show loading → display AI-generated insight card
5. Priority topics shown as highlighted action items

---

### Phase 7 — Placement Mode (Day 7-8)

**Backend:**
1. Implement `POST /api/gemini/placement-roadmap`
2. Store roadmap in a simple `PlacementPlan` model (optional, can be stateless)

**Frontend:**
1. Build `/placement` page with tabs: DSA · Aptitude · HR · Mock Tests
2. "Generate Roadmap" form: target companies, days available, current level
3. Display generated roadmap as phases with timeline
4. DSA tab: curated resource links (LeetCode, GFG, NeetCode)
5. Aptitude tab: link to IndiaBix, AptitudeQuestions.com
6. HR tab: common question list with tips from Gemini

---

## 12. API Reference

### Auth
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| POST | `/api/auth/register` | ❌ | `{ name, email, password }` |
| POST | `/api/auth/login` | ❌ | `{ email, password }` |
| GET | `/api/auth/me` | ✅ | — |

### Exams
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| GET | `/api/exams` | ✅ | — |
| POST | `/api/exams` | ✅ | `{ title, subject, examDate, examType, topics[], color }` |
| GET | `/api/exams/:id` | ✅ | — |
| PUT | `/api/exams/:id` | ✅ | partial exam fields |
| PATCH | `/api/exams/:examId/topics/:topicId` | ✅ | `{ status, confidenceScore }` |
| DELETE | `/api/exams/:id` | ✅ | — |

### Schedule
| Method | Endpoint | Auth | Body / Query |
|--------|----------|------|------|
| GET | `/api/schedule` | ✅ | `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` |
| POST | `/api/schedule/generate` | ✅ | `{ examId, preferences }` |
| PATCH | `/api/schedule/:taskId/complete` | ✅ | `{ actualMinutes }` |
| PATCH | `/api/schedule/:taskId/skip` | ✅ | — |
| DELETE | `/api/schedule/:taskId` | ✅ | — |

### Resources
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| GET | `/api/resources` | ✅ | `?subject=&topic=&type=&search=` |
| POST | `/api/resources` | ✅ | `{ title, type, url/file, subject, topic, tags }` |
| PUT | `/api/resources/:id` | ✅ | partial fields |
| PATCH | `/api/resources/:id/favorite` | ✅ | — |
| DELETE | `/api/resources/:id` | ✅ | — |

### Check-Ins
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| GET | `/api/checkins` | ✅ | — |
| GET | `/api/checkins/latest` | ✅ | — |
| POST | `/api/checkins` | ✅ | `{ topicRatings[], overallMood }` |

### Progress
| Method | Endpoint | Auth | Query |
|--------|----------|------|-------|
| GET | `/api/progress/summary` | ✅ | — |
| GET | `/api/progress/heatmap` | ✅ | `?year=2024` |
| GET | `/api/progress/by-exam` | ✅ | — |

### Gemini
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| POST | `/api/gemini/suggest-topics` | ✅ | `{ subject, examType }` |
| POST | `/api/gemini/study-tip` | ✅ | `{ topicName, subject }` |
| POST | `/api/gemini/placement-roadmap` | ✅ | `{ targetCompanies[], timelineDays, currentLevel }` |

---

## 13. Running the Full Stack

### Step 1 — Start MongoDB

```bash
# From project root
docker compose up -d

# Verify
docker compose ps
# Should show: studysync-mongo (running) and studysync-mongo-ui (running)

# Optional: open Mongo Express
open http://localhost:8081
```

### Step 2 — Install & Start Backend

```bash
cd server
npm install

# Install key packages explicitly (if not using package.json)
npm install express mongoose dotenv cors helmet morgan bcryptjs jsonwebtoken \
            multer node-cron date-fns @google/generative-ai express-rate-limit

npm install -D nodemon

# Start dev server
npm run dev
# Server runs on http://localhost:5000

# Verify
curl http://localhost:5000/api/health
# → { "status": "ok", "timestamp": "..." }
```

### Step 3 — Install & Start Frontend

```bash
cd client

# Scaffold a new Vite + React project (if starting from scratch)
npm create vite@latest . -- --template react
# OR with pnpm:
# pnpm create vite . --template react

# Install dependencies
npm install

# Install additional packages
npm install axios date-fns recharts react-hook-form react-router-dom lucide-react

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start dev server (with Vite proxy forwarding /api → Express)
npm run dev
# Frontend runs on http://localhost:5173
```

### Step 4 — Add package.json scripts

**`server/package.json`:**
```json
{
  "name": "studysync-server",
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js"
  }
}
```

**`client/package.json`** (Vite scaffold generates this, but verify these scripts exist):
```json
{
  "name": "studysync-client",
  "scripts": {
    "dev":     "vite",
    "build":   "vite build",
    "preview": "vite preview"
  }
}
```

### Step 5 — Test the full flow

```bash
# 1. Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Student","email":"test@test.com","password":"password123"}'

# 2. Login and save token
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}' | jq -r '.token')

# 3. Create an exam
curl -X POST http://localhost:5000/api/exams \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Data Structures Final",
    "subject": "Computer Science",
    "examDate": "2025-04-30",
    "examType": "university",
    "topics": [
      {"name": "Arrays & Strings", "estimatedHours": 4, "priority": "high"},
      {"name": "Linked Lists", "estimatedHours": 3, "priority": "high"},
      {"name": "Trees & Graphs", "estimatedHours": 6, "priority": "high"},
      {"name": "Dynamic Programming", "estimatedHours": 8, "priority": "medium"}
    ]
  }'

# 4. Get AI topic suggestions
curl -X POST http://localhost:5000/api/gemini/suggest-topics \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"subject":"Operating Systems","examType":"university"}'
```

---

## 14. MVP Checklist

Use this to track what's done before calling the MVP complete.

### Backend
- [ ] MongoDB connecting via Docker
- [ ] User registration and login with JWT
- [ ] Exam CRUD with nested topic management
- [ ] Topic status updates (not_started → in_progress → completed)
- [ ] Gemini schedule generation endpoint working
- [ ] Schedule tasks stored in DB and retrievable by date range
- [ ] Task completion updates StudySession log
- [ ] Resource CRUD with file upload support
- [ ] Check-in endpoint with Gemini analysis
- [ ] Progress summary and heatmap aggregation endpoints
- [ ] Error handling middleware returning consistent JSON
- [ ] CORS configured for frontend origin

### Frontend
- [ ] Register and Login pages functional
- [ ] JWT persisted and attached to API requests
- [ ] Dashboard showing today's tasks, streak, upcoming exams
- [ ] Exam creation with AI topic suggestion
- [ ] Topic list with status toggles
- [ ] Schedule page showing week view with tasks
- [ ] "Generate Schedule" calls backend Gemini endpoint
- [ ] Task completion with actual-time dialog
- [ ] Resource upload (PDF) and link-add working
- [ ] Resource grid filterable by subject/type
- [ ] Progress page with exam completion rings
- [ ] Study heatmap (last 3 months minimum)
- [ ] Check-in form with slider ratings
- [ ] AI insight displayed after check-in submission
- [ ] Responsive layout (mobile sidebar toggle)

### AI / Gemini
- [ ] Schedule generation produces valid parseable JSON
- [ ] Topic suggestion on exam creation works
- [ ] Check-in analysis returns insight + priority topics
- [ ] Placement roadmap generation works
- [ ] Errors from Gemini gracefully caught and surfaced to user

### Infrastructure
- [ ] Docker Compose starts MongoDB and Mongo Express cleanly
- [ ] Data persists after `docker compose down` (volume mounted)
- [ ] `.env` files documented and never committed to git
- [ ] `.gitignore` excludes: `node_modules/`, `.env*`, `uploads/`, `*.log`

---

## Notes for the Agent

1. **Always wrap Gemini calls in try/catch.** The API can time out or return malformed JSON. If parsing fails, retry once before returning a 500.

2. **Gemini JSON parsing tip:**
   ```javascript
   const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
   try {
     return JSON.parse(clean);
   } catch {
     // Log the raw text and throw a clean error
     console.error('Gemini returned unparseable JSON:', text);
     throw new Error('AI response was invalid. Please try again.');
   }
   ```

3. **MongoDB connection retry:** If `connectDB` fails on first try (Docker still starting), add a 2-second delay and retry loop.

4. **File uploads in dev:** Use local disk (`./uploads/`). For production, swap Multer `diskStorage` for `multer-s3` with an S3 bucket.

5. **Schedule generation can be slow (3-10s).** Add a loading spinner with message like "Gemini is building your plan..." on the frontend.

6. **Rate limiting:** Add `express-rate-limit` on Gemini routes to prevent abuse — limit to 10 requests per minute per user.

7. **Date handling:** Always store dates as UTC in MongoDB. Use `date-fns` on the frontend, never manual string arithmetic.

8. **Index creation:** The `mongo-init.js` creates indexes at startup. If adding new indexes later, run them manually or via a migration script — don't rely on Mongoose `autoIndex` in production.
