const express = require('express');
const router = express.Router();
const Remark = require('../models/Remark');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/remarks
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { userId, message, type } = req.body;
    if (!userId || !message) return res.status(400).json({ success: false, message: 'User ID and message required' });
    const remark = await Remark.create({ userId, message, givenBy: req.user._id, givenByName: req.user.name, type: type || 'feedback' });
    res.status(201).json({ success: true, remark });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/remarks (student gets own, admin can query by userId)
router.get('/', protect, async (req, res) => {
  try {
    const { userId } = req.query;
    let query = {};
    if (req.user.role === 'admin' && userId) query.userId = userId;
    else query.userId = req.user._id;
    const remarks = await Remark.find(query).sort({ date: -1 });
    res.json({ success: true, remarks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/remarks/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Remark.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All remarks marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/remarks/unread-count
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Remark.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
