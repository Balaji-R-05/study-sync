# 📚 StudySync — The AI Academic Command Center

### *Sync Your Studies. Master Your Future.*

StudySync is a comprehensive academic planning and placement preparation portal designed to help students navigate the high-pressure environment of university exams and career hunting. Powered by **Google Gemini 2.0**, it transforms static syllabuses into dynamic, intelligent career roadmaps.

---

## 🚀 Key Features

### 🎙️ AI Interview Simulator (Hero Feature)
Don't just study for interviews—live them. Our real-time simulator uses Gemini AI to act as a senior technical interviewer. Get instant feedback on your answers, a performance score, and "Model Answers" to learn from.

### 📅 Intelligent Study Scheduler
Input your exam date and topics, and watch StudySync generate a day-by-day study plan. It intelligently prioritizes high-weightage topics and builds in revision cycles automatically.

### 🗺️ Placement Command Center
Generate custom DSA, Aptitude, and Soft Skills roadmaps tailored to your specific target role (e.g., Software Engineer, Data Scientist) and your available preparation timeline.

### 🧠 Mental Readiness Check-In
A student's mental state is as important as their notes. Track your confidence levels per topic and your overall mood. StudySync provides AI-driven readiness scores and advice to help you manage pre-exam stress.

---

## 🛠️ Tech Stack

- **Frontend:** React 18 + Vite, Tailwind CSS v4, Lucide Icons, Recharts (Data Viz)
- **Backend:** Node.js + Express (REST API)
- **Database:** MongoDB 7 + Mongoose ODM
- **AI Engine:** Google Gemini 2.0 (Generative AI SDK)
- **DevOps:** Docker (Containerized DB), node-cron (Automated Tasks)

---

## 🛠️ Quick Start (Docker)

Get the Full Stack running in under 2 minutes:

1.  **Clone & Configure:**
    ```bash
    git clone https://github.com/yourusername/studysync
    cd studysync
    ```
2.  **Environmental Variables:**
    Create a `.env` in the `server/` directory and add your `GEMINI_API_KEY`.
3.  **Launch Full Stack:**
    ```bash
    docker compose up -d
    ```
4.  **Access:**
    - **Frontend (App):** `http://localhost` (Port 80)
    - **Backend (API):** `http://localhost:5000`
    - **Database UI:** `http://localhost:8081`

---

## 📁 Repository Structure
*Condensed for clarity. Detailed tree available in [misc.md](./misc.md).*

```
studysync/
├── client/          # Vite + React Frontend (React 18)
├── server/          # Express + Node.js Backend (Node 20)
├── compose.yaml     # Full-stack Docker Orchestration
└── README.md
```