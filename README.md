# 🌌 TaskFlow: Nebula Glass Edition

TaskFlow is a premium, student-centric task management ecosystem built with a stunning **Nebula Glass** aesthetic. It combines modern glassmorphism design with a robust Node.js backend to provide an elegant, focused productivity experience.

![Nebula Glass Aesthetic](https://img.shields.io/badge/Aesthetic-Nebula%20Glass-8B5CF6?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-Node.js%20|%20Express%20|%20MongoDB-06B6D4?style=for-the-badge)

---

## ✨ The Vision
TaskFlow was designed to elevate the student workflow. Instead of generic lists, TaskFlow provides a "productivity universe" where tasks are organized by urgency, priority, and category, all wrapped in a vibrant, interactive dark-themed interface.

## 🚀 Key Features

### 📊 Intelligent Dashboard
- **Real-time Stats**: Track total tasks, pending items, overdue alerts, and completed goals.
- **Dynamic Progress Bar**: Visualize your overall productivity percentage with a glowing gradient indicator.
- **Due Soon View**: Instantly see your top 5 most urgent tasks.

### 📝 Task Management (CRUD)
- **All Tasks View**: A comprehensive list with high-performance filtering (All, Pending, Completed, High Priority).
- **Search System**: Find any task instantly by title or description.
- **Rich Task Creation**: Add deadlines, priority levels (Low, Medium, High), and academic categories (Assignment, Exam, Project, Lab, etc.).

### 🔒 Secure Ecosystem
- **JWT Authentication**: Secure user sessions with JSON Web Tokens.
- **Email Recovery**: Forgot your password? Receive a 6-digit verification code directly to your inbox via Gmail integration.
- **Encrypted Data**: All passwords are salted and hashed using `bcrypt`.

---

## 🛠️ Technical Stack

- **Frontend**: 
  - Semantic HTML5
  - Vanilla CSS3 (Custom Design Tokens & Glassmorphism)
  - Pure JavaScript (Vanilla JS)
- **Backend**: 
  - Node.js & Express.js
- **Database**: 
  - MongoDB Atlas (Cloud)
- **Security**: 
  - JWT (Authentication)
  - Bcrypt (Encryption)
- **Communication**: 
  - Nodemailer (Email Service)

---

## 📂 Project Structure

```text
├── taskflow/              # Frontend Assets
│   ├── css/               # Nebula Glass Design System
│   ├── js/                # Frontend Logic & API Integration
│   ├── pages/             # App Views (Dashboard, Tasks, Auth)
│   └── index.html         # Login / Welcome Gate
├── server.js              # Node.js Backend & API Routes
├── models/                # Mongoose Schemas (User, Task)
├── config/                # Database Configuration
└── package.json           # Project Dependencies
```

---

## ⚡ Setup & Installation

The project is configured for **instant execution**. All necessary credentials and configurations are hardcoded for evaluation purposes, meaning no `.env` setup is required.

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.

### 2. Install Dependencies
Navigate to the project root and run:
```bash
npm install
```

### 3. Start the Universe
Run the server:
```bash
node server.js
```
The server will start on `http://localhost:5001`.

### 4. Open the App
Simply open `taskflow/index.html` in your favorite modern browser.

---

## 🎨 Design Philosophy: Nebula Glass
The **Nebula Glass** system is built on four core pillars:
1. **Glassmorphism**: Subtle backgrounds with 12px-15px backdrop blurs and 1px semi-transparent borders.
2. **Vibrant Gradients**: A core palette of Violet (`#8B5CF6`), Cyan (`#06B6D4`), and Amber (`#F59E0B`).
3. **Typography**: Using the `Outfit` font for a modern, geometric look and `Playfair Display` for premium headings.
4. **Micro-animations**: Smooth transitions (0.3s cubic-bezier) and hover states that make the interface feel alive.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/register` | Create a new student account |
| POST | `/login` | Authenticate and get JWT token |
| GET | `/tasks` | Fetch all tasks for the current user |
| POST | `/tasks` | Create a new productivity task |
| PUT | `/tasks/:id` | Update task details or status |
| DELETE | `/tasks/:id` | Remove a task from the universe |

---
