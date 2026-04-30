TaskFlow Project Report: Building a Better Student Planner

1. Why I Built TaskFlow
As a student, I always find it hard to keep track of assignments, labs, and exams across different subjects. I wanted to build something that wasn't just a boring to-do list, but a space that actually looks cool and makes you want to get things done. I call this the "Nebula Glass" theme. It's designed for students like me who spend late nights working and need a dark, easy-on-the-eyes interface that still feels modern.

Detailed Discussion:
I really focused on making this for university life. Most planners are too bright and simple, but I wanted a "universe" feel. As you can see in my Dashboard image (Image 4), I used a dark background with a deep violet accent. This is much better when you're studying late at night. I also made sure the layout was clear so I don't get confused between different tasks for different classes.

2. Setting Up the HTML Structure
When I started the project, I wanted to keep the HTML as clean as possible. I used a sidebar layout because it's the easiest way to navigate between the dashboard and the full task list. I used semantic tags like <nav> and <main> to keep things organized. For the task forms, I decided to use a modal popup (an overlay). This way, you don't have to leave the page just to add a quick task.

Example of the Modal Structure:
<div class="modal-overlay" id="task-modal">
  <div class="modal">
    <div class="modal-header">
      <h2 id="modal-title">Add New Task</h2>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
  </div>
</div>

Detailed Discussion:
For the structure, I didn't want to have too many separate pages for everything. That's why I used the modal popup. If you look at the "Add New Task" image (Image 2), you can see the modal in action. It's just a div that sits on top of the dashboard. I used the "modal-overlay" class to dim the background so the user only looks at the form. It makes the app feel much faster and "clear" because you stay on the same page while adding a task.

3. Styling and Design (The "Nebula Glass" Look)
This was the most fun part for me. I wanted a "glass" look, so I used a lot of backdrop-filter: blur. I didn't want just plain blue or red colors, so I created a set of CSS variables with gradients and subtle shadows. I chose the 'Outfit' font for the interface because it looks really clean and geometric.

CSS Variables and Card Styles:
:root {
  --glass-bg: rgba(17, 25, 40, 0.75);
  --border: rgba(255, 255, 255, 0.12);
  --primary: #8B5CF6; 
}

.task-card {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--border);
  border-radius: 16px;
  transition: 0.3s ease;
}

Detailed Discussion:
I spent a lot of time on the CSS because I wanted the "Nebula" vibe. The backdrop-filter is what gives it that glass look. In the Dashboard image (Image 4), you can see the cards have a slightly transparent look. I also added a transition to the task-card so when you hover over it, it moves slightly or changes color. I fixed the priorities and categories colors too because in Image 2 you can see they are now very clear against the dark background, unlike before when they were white on white.

4. Frontend Logic and API Communication
I wrote all the frontend logic in plain JavaScript. The most important part is how the app talks to the server to get and save tasks.

The apiFetch Function:
async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
  
  try {
    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'API Error');
    return data;
  } catch (error) {
    console.warn("Network error:", error.message);
    throw error;
  }
}

The Task CRUD Helper Functions:
async function apiGetTasks() {
  return await apiFetch('/tasks');
}

async function apiUpdateTask(id, updates) {
  return await apiFetch(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  });
}

async function apiDeleteTask(id) {
  return await apiFetch(`/tasks/${id}`, { method: 'DELETE' });
}

Detailed Discussion:
The apiFetch function is the "brain" of my frontend. Every time I need to get tasks or log in, I use it. It automatically adds the user's security token (JWT) to the request. I also wrote apiUpdateTask and apiDeleteTask as helpers. The delete function sends a "DELETE" request so when you click the trash icon, the task is gone from the database forever. I used the "JSON.stringify" to turn my JavaScript object into a format the server understands.

5. Dynamic UI Updates and Badges
I wanted the app to feel alive, so I added functions to update the sidebar numbers automatically.

The updateBadge Function:
function updateBadge() {
  const count = tasks.filter(t => !t.completed).length;
  const badge = document.getElementById('all-tasks-badge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

Detailed Discussion:
This function is what makes the sidebar in Image 4 show the numbers next to "All Tasks". It counts how many tasks are not completed yet. I used a filter on the tasks array to get the pending ones. I also added a check so if there are 0 tasks, the badge just disappears. This keeps the UI clean and "clear" just like I wanted.

6. Backend Server and Database (Node.js & MongoDB)
The backend is built with Node.js and Express. It connects to the database and handles user security.

The Database Connection (db.js):
const connectDB = async (uri) => {
  try {
    const conn = await mongoose.connect(uri || process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

The Auth Middleware:
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Access denied' });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

Detailed Discussion:
In my server, I setup the "nodes" (Node.js) to connect to the "databases" (MongoDB). The connectDB function takes the hardcoded link I put in server.js and starts the connection. I also used the "cors()" package so my frontend can talk to the server without being blocked by browser security. The authMiddleware is like a gatekeeper. It checks the JWT token that my apiFetch function sends. If the token is good, it lets the user access their tasks.

7. Backend Task Handlers
I wrote routes to handle all the database actions for tasks.

The Task GET and DELETE Routes:
app.get('/tasks', authMiddleware, async (req, res) => {
  const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(tasks.map(t => {
    const obj = t.toObject();
    obj.id = obj._id.toString();
    return obj;
  }));
});

app.delete('/tasks/:id', authMiddleware, async (req, res) => {
  await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  res.json({ success: true });
});

Detailed Discussion:
The GET route is what sends all the tasks to the frontend. I used .sort({ createdAt: -1 }) so the newest tasks show up first. I also converted the MongoDB _id to a simple "id" so it's easier to use in my JavaScript. The DELETE route makes sure you can only delete your own tasks by checking the "user: req.user.id" field. This is important for privacy.

8. User Auth and Password Reset
I created routes for joining, logging in, and fixing forgotten passwords.

The Password Reset Logic:
app.post('/send-verification-code', async (req, res) => {
  const { email } = req.body;
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  verificationCodes[email] = { code, expiry: Date.now() + 600000 };
  
  await transporter.sendMail({ from: GMAIL_EMAIL, to: email, subject: 'Reset Code', text: `Code: ${code}` });
  res.json({ success: true });
});

app.post('/update-password', async (req, res) => {
  const { email, token, newPassword } = req.body;
  const user = await User.findOne({ email, resetToken: token });
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  user.resetToken = undefined;
  await user.save();
  res.json({ success: true });
});

Detailed Discussion:
The password reset flow is shown in Image 5 and Image 3. When you enter your email (Image 5), the server sends a code. I used a "transporter" with Nodemailer to send real emails via Gmail. After the user verifies the code, they use the update-password route to set a new password. I used bcrypt again to encrypt the new password before saving it to the database. It makes the system very secure.

9. Session Management and Logout
I built a clean way for users to end their session and see their progress.

The handleLogout Function:
function handleLogout() {
  const user = getCurrentUser();
  if (user) {
    window.location.href = 'logout.html';
  } else {
    clearCurrentUser();
    window.location.href = '../index.html';
  }
}

Detailed Discussion:
This function is what happens when you click the power icon in the sidebar (Image 4). If a user is logged in, it takes them to a special logout.html page. I updated this page to have a sparkle icon and a purple theme to match the Nebula Glass look. It shows a summary of their tasks before they officially sign out. It makes the exit feel much more premium than just a simple redirect.

10. Real Problems I Faced
One big issue was the failed fetch errors. When the server was offline, the app would break. I fixed this by adding try-catch blocks so it handles the network failure and just shows an empty list instead of crashing.

Another problem was the dropdown menus in Image 2. In dark mode, the white text on a white background made them invisible. I fixed the CSS to make the options have a dark background. Now they are very clear.

11. My Info
- GitHub: [Put your username here]
- Repo Link: [Put your repo link here]

12. Final Thoughts
This project helped me learn how to connect everything together using "nodes" and "databases". I'm really proud of the Nebula Glass theme and how all the functions work together to make a smooth experience for students.
