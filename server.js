const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// In-memory "database"
let tasks = [
  { id: 1, title: "Learn Express.js", completed: false },
  { id: 2, title: "Build the todo API", completed: false },
];
let nextId = 3;

const findTask = (id) => tasks.find((t) => t.id === Number(id));

// GET /tasks - retrieve all tasks
app.get("/tasks", (req, res) => {
  res.status(200).json(tasks);
});

// GET /tasks/:id - retrieve a specific task
app.get("/tasks/:id", (req, res) => {
  const task = findTask(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.status(200).json(task);
});

// POST /tasks - create a new task
app.post("/tasks", (req, res) => {
  const { title, completed = false } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const task = { id: nextId++, title: title.trim(), completed: Boolean(completed) };
  tasks.push(task);
  res.status(201).json(task);
});

// PUT /tasks/:id - update an entire task (all fields required)
app.put("/tasks/:id", (req, res) => {
  const task = findTask(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const { title, completed } = req.body;
  if (typeof title !== "string" || !title.trim() || typeof completed !== "boolean") {
    return res
      .status(400)
      .json({ error: "PUT requires 'title' (string) and 'completed' (boolean)" });
  }
  task.title = title.trim();
  task.completed = completed;
  res.status(200).json(task);
});

// PATCH /tasks/:id - update part of a task
app.patch("/tasks/:id", (req, res) => {
  const task = findTask(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const { title, completed } = req.body;
  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Title must be a non-empty string" });
    }
    task.title = title.trim();
  }
  if (completed !== undefined) {
    if (typeof completed !== "boolean") {
      return res.status(400).json({ error: "Completed must be a boolean" });
    }
    task.completed = completed;
  }
  res.status(200).json(task);
});

// DELETE /tasks/:id - delete a task
app.delete("/tasks/:id", (req, res) => {
  const index = tasks.findIndex((t) => t.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Task not found" });
  const [deleted] = tasks.splice(index, 1);
  res.status(200).json({ message: "Task deleted", task: deleted });
});

app.listen(PORT, () => {
  console.log(`todo-manager-api running at http://localhost:${PORT}`);
});