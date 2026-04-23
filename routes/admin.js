const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const Upload = require('../models/Upload');
const Remark = require('../models/Remark');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/admin/students
router.get('/students', protect, adminOnly, async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    let query = { role: 'student' };
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { rollNo: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    const total = await User.countDocuments(query);
    const students = await User.find(query).select('-password').skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 });
    const studentsWithStats = await Promise.all(students.map(async (s) => {
      const tasks = await Task.find({ userId: s._id });
      const uploads = await Upload.find({ userId: s._id });
      const pendingUploads = uploads.filter(u => u.status === 'pending').length;
      return { ...s.toObject(), taskStats: { total: tasks.length, completed: tasks.filter(t => t.completed).length }, uploadCount: uploads.length, pendingUploads };
    }));
    res.json({ success: true, students: studentsWithStats, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/student/:id
router.get('/student/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-password');
    if (!student || student.role !== 'student') return res.status(404).json({ success: false, message: 'Student not found' });
    const tasks = await Task.find({ userId: req.params.id }).sort({ date: -1 });
    const uploads = await Upload.find({ userId: req.params.id }).sort({ uploadedAt: -1 });
    const remarks = await Remark.find({ userId: req.params.id }).sort({ date: -1 });
    res.json({ success: true, student, tasks, uploads, remarks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/approve/:uploadId
router.put('/approve/:uploadId', protect, adminOnly, async (req, res) => {
  try {
    const { status, feedback } = req.body;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    const upload = await Upload.findByIdAndUpdate(req.params.uploadId, { status, feedback, reviewedBy: req.user._id, reviewedAt: Date.now() }, { new: true });
    if (!upload) return res.status(404).json({ success: false, message: 'Upload not found' });
    // Create auto-remark
    await Remark.create({ userId: upload.userId, message: `Your ${upload.type} "${upload.originalName}" has been ${status}. ${feedback ? 'Feedback: ' + feedback : ''}`, givenBy: req.user._id, givenByName: req.user.name, type: status === 'approved' ? 'approval' : 'rejection' });
    res.json({ success: true, upload });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ completed: true });
    const pendingUploads = await Upload.countDocuments({ status: 'pending' });
    const totalUploads = await Upload.countDocuments();
    res.json({ success: true, stats: { totalStudents, totalTasks, completedTasks, pendingUploads, totalUploads, completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
