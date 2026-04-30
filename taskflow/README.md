# 🎨 TaskFlow Frontend Assets

This directory contains the client-side code for TaskFlow, including the **Nebula Glass** design system and the API integration logic.

## 📂 Assets Overview

- **`index.html`**: The entry point. Handles user authentication (Sign In / Register).
- **`pages/`**: Contains the core application views:
  - `dashboard.html`: High-level overview, statistics, and urgent tasks.
  - `tasks.html`: The central task hub with advanced filtering and search.
  - `upcoming.html`: Focused view for tasks due within 7 days.
  - `completed.html`: Archive of finished productivity goals.
  - `logout.html`: The "Ready for a break?" session termination page.
- **`css/`**: The styling engine.
  - `style.css`: Global design tokens, typography, glassmorphism utilities, and common components (buttons, cards, modals).
  - `dashboard.css`: Layout engine for the persistent sidebar and dashboard grid.
  - `auth.css`: Styles for the login/register hero and form cards.
- **`js/`**:
  - `storage.js`: The API bridge. Connects the frontend to the Node.js backend.
  - `tasks.js`: Shared utility functions for task rendering and date logic.

## 🛠 Setup for Development

1. Ensure the **Backend Server** is running (`node server.js` in the root).
2. Use **Live Server** (VS Code Extension) to open `index.html`.
3. All requests are routed through `js/storage.js` to `http://localhost:5001`.

## 🌌 Design Tokens

| Property | Value |
| :--- | :--- |
| **Primary (Violet)** | `#8B5CF6` |
| **Secondary (Cyan)** | `#06B6D4` |
| **Background (Deep)** | `#02040A` |
| **Glass Blur** | `12px` |
| **Glass Border** | `rgba(255, 255, 255, 0.125)` |

---

*For full project documentation and installation instructions, please refer to the [Main README](../README.md).*
