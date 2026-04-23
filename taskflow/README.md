# TaskFlow — Student Task Manager

A clean, fully functional student planner built with HTML, CSS, and JavaScript.

---

## 📁 Folder Structure

```
taskflow/
│
├── index.html              ← Login / Register page (start here)
│
├── pages/
│   ├── dashboard.html      ← Main dashboard (stats + due soon)
│   ├── tasks.html          ← All tasks with filter & search
│   ├── upcoming.html       ← Tasks due in the next 7 days
│   └── completed.html      ← Finished tasks
│
├── css/
│   ├── style.css           ← Global variables, buttons, cards, modals
│   ├── auth.css            ← Login / register page styles
│   └── dashboard.css       ← Sidebar, layout, stats, filters
│
└── js/
    ├── storage.js          ← Data layer (localStorage — swap for API later)
    ├── auth.js             ← Login & register logic
    ├── tasks.js            ← Shared task utilities (used on all pages)
    ├── dashboard.js        ← Dashboard page logic
    ├── tasks-page.js       ← All Tasks page logic
    ├── upcoming-page.js    ← Upcoming page logic
    └── completed-page.js   ← Completed page logic
```

---

## 🚀 How to Run

1. Open the `taskflow/` folder in **VS Code**
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **"Open with Live Server"**
4. Register an account and start adding tasks!

> **Note:** Opening HTML files directly via `file://` may cause issues with
> relative paths. Always use Live Server or a local server.

---

## 🛠 Technologies Used

| File type | Language | Purpose |
|-----------|----------|---------|
| `.html`   | HTML     | Page structure |
| `.css`    | CSS      | Styling & layout |
| `.js`     | JavaScript | Logic & interactivity |

---

## 🔌 Upgrading to a Real Backend

The `js/storage.js` file is the **only file you need to change** to connect a
PHP/Laravel backend. Replace each function with a `fetch()` call:

```js
// BEFORE (localStorage)
function getTasks(email) {
  return JSON.parse(localStorage.getItem('tf_tasks_' + email) || '[]');
}

// AFTER (PHP API)
async function getTasks(email) {
  const res = await fetch('/api/tasks?email=' + email);
  return await res.json();
}
```

### Suggested API Endpoints

| Method | URL | Action |
|--------|-----|--------|
| POST   | `/api/register` | Create user |
| POST   | `/api/login`    | Authenticate user |
| GET    | `/api/tasks`    | Get all tasks for user |
| POST   | `/api/tasks`    | Create new task |
| PUT    | `/api/tasks/{id}` | Update task |
| DELETE | `/api/tasks/{id}` | Delete task |

### MySQL Tables

```sql
CREATE TABLE users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(100) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,  -- use password_hash() in PHP
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  deadline    DATE,
  priority    ENUM('low','medium','high') DEFAULT 'medium',
  category    VARCHAR(50),
  done        TINYINT(1) DEFAULT 0,
  completed_at DATETIME,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## ✅ Features

- User registration & login (with session)
- Add, edit, delete tasks
- Mark tasks as complete / incomplete
- Filter by status and priority
- Live search
- Overdue detection & colour-coded badges
- Progress bar
- Responsive sidebar layout
- Toast notifications
- Keyboard shortcuts (Enter to submit, Esc to close)
