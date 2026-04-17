# 🌍 WorldSpin (GeoOrbit)

An interactive geography learning platform that combines **AI-powered quizzes**, **spaced repetition**, and a **3D globe interface** to improve long-term retention of country knowledge.

🔗 **Live Demo:** https://world-spin.vercel.app/

---

## 🚀 Overview

WorldSpin helps users learn geography efficiently by combining:
- Adaptive quizzes
- Memory-based review scheduling
- Visual exploration through a 3D globe

The system prioritizes **what the user is most likely to forget**, reinforcing weak areas using data-driven recommendations.

---

## 🧠 Key Features

### 🎯 AI-Powered Quiz System
- Dynamic quiz generation based on user history
- Supports multiple question types: flags, capitals, regions
- Personalized question selection using past performance

### 🔁 Spaced Repetition Engine
- Implements interval-based review scheduling
- Prioritizes:
  - Due items (ready for review)
  - Weak concepts (low accuracy)
  - Recently incorrect answers
- Inspired by SM-2 principles (used in Anki)

### 🤖 LLM-Based Feedback System
- Generates personalized explanations for incorrect answers
- Pipeline includes:
  - Prompt engineering with strict output constraints
  - Response validation (structure + quality checks)
  - Multi-model fallback for reliability
- Ensures consistent feedback even under model failures

### 🌐 3D Globe Visualization
- Built with **Three.js**
- Renders all countries interactively
- Allows users to track visited countries and learning progress

### 📊 Learning Analytics Dashboard
- Tracks:
  - Accuracy
  - Mastery levels (new / learning / review / mastered)
  - Answer streaks
  - Performance by question type
- Provides insight into learning patterns and weaknesses

---

## 🏗️ System Design Highlights

- **Candidate Generation + Ranking Engine**
  - Selects quiz items using:
    - Due date (spaced repetition)
    - Accuracy (weakness detection)
    - Recency of mistakes
  - Uses weighted scoring to balance learning efficiency

- **Robust AI Pipeline**
  - Validates LLM outputs against strict schema
  - Detects low-quality or generic responses
  - Falls back to alternative models or rule-based generation

- **Frontend Architecture**
  - Built with **Next.js + TypeScript**
  - Modular structure using reusable components and hooks
  - State-driven UI for session handling and quiz flow

---

## 🛠️ Tech Stack

**Frontend**
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Three.js

**Backend / Logic**
- Node.js (API routes)
- Custom quiz + recommendation engine
- Spaced repetition scheduler

**AI Integration**
- OpenRouter (multi-model LLM access)
- Prompt engineering + validation pipeline

---

## ⚙️ Key Engineering Challenges

- Designing a **balanced quiz selection algorithm** that avoids repetition while reinforcing weak knowledge
- Handling **unreliable LLM outputs** through validation and fallback mechanisms
- Maintaining **smooth performance** in a real-time 3D environment
- Ensuring **consistent UX** across quiz sessions, reviews, and analytics

---

## 📌 Future Improvements

- User authentication and progress sync
- More advanced recommendation models
- Expanded dataset (cities, landmarks, etc.)
- Mobile optimization

---

## 👤 Author

Developed by Mariam Mohamed  
Computer Science & Engineering @ GUC

---

## ⭐ Notes

This project focuses on combining **software engineering principles** with **AI-driven learning systems**, emphasizing reliability, performance, and user-centric design.

## 📄 License
MIT License
