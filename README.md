# FocusFlow - Full-Stack Task & Pomodoro Manager

FocusFlow is a full-stack web application designed to help users manage tasks efficiently and stay focused using the Pomodoro technique. It combines task management, a focus timer, and daily productivity stats in a sleek, responsive interface.

---

## Features

- **Task Management (CRUD)**: Add, complete, delete tasks with persistent storage.  
- **Pomodoro Timer**: Focus and break sessions with a customizable timer.  
- **Task Estimate**: Set estimated minutes per task for better planning.  
- **Filters**: View all, pending, or completed tasks.  
- **Daily Stats**: Track total tasks, completed tasks, and focus sessions.  
- **Dark Mode**: Toggle between light and dark themes, with preference saved.  
- **File-based storage**: Tasks persist using `tasks.json`.

---

## Tech Stack

- **Frontend**: HTML, CSS, Vanilla JS  
- **Backend**: Node.js, Express  
- **Storage**: JSON file (`tasks.json`)  
- **Tools**: npm, CORS, Nodemon (for development)

---

## Installation & Usage
```bash
1. Clone the repository:


git clone https://github.com/<your-username>/FocusFlow.git
cd FocusFlow

2. Install dependencies:
npm install

3.Run the backend server:
node server.js

4.Open your browser and go to:
http://localhost:3000

Start adding tasks, use the Pomodoro timer, and track your productivity!