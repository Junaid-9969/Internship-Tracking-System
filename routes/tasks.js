const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

// GET /api/tasks
router.get('/', protect, async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;
    let query = { userId: req.user.role === 'admin' && userId ? userId : req.user._id };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate + 'T23:59:59');
    }
    const tasks = await Task.find(query).sort({ date: -1 });
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    res.json({ success: true, tasks, stats: { total, completed, pending: total - completed, percentage: total ? Math.round((completed / total) * 100) : 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/tasks
router.post('/', protect, async (req, res) => {
  try {
    const { date, taskDescription, priority } = req.body;
    if (!date || !taskDescription) return res.status(400).json({ success: false, message: 'Date and task description required' });
    const task = await Task.create({ userId: req.user._id, date, taskDescription, priority });
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/tasks/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    const updated = await Task.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true });
    res.json({ success: true, task: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/tasks/analytics
router.get('/analytics/weekly', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const weeks = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));
      const tasks = await Task.find({ userId, date: { $gte: dayStart, $lte: dayEnd } });
      weeks.push({ date: dayStart.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), total: tasks.length, completed: tasks.filter(t => t.completed).length });
    }
    res.json({ success: true, data: weeks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
