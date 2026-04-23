const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Upload = require('../models/Upload');
const { protect } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type = req.body.type || 'report';
    const dir = path.join(__dirname, '../uploads', type + 's');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only PDF and image files allowed'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/uploads
router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const { type } = req.body;
    if (!['certificate', 'report'].includes(type)) return res.status(400).json({ success: false, message: 'Invalid upload type' });
    const lastUpload = await Upload.findOne({ userId: req.user._id, type }).sort({ version: -1 });
    const version = lastUpload ? lastUpload.version + 1 : 1;
    const fileUrl = `/uploads/${type}s/${req.file.filename}`;
    const uploadDoc = await Upload.create({ userId: req.user._id, type, fileName: req.file.filename, originalName: req.file.originalname, fileUrl, fileSize: req.file.size, mimeType: req.file.mimetype, version });
    res.status(201).json({ success: true, upload: uploadDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/uploads
router.get('/', protect, async (req, res) => {
  try {
    const { type, userId } = req.query;
    let query = {};
    if (req.user.role === 'admin' && userId) query.userId = userId;
    else if (req.user.role === 'student') query.userId = req.user._id;
    if (type) query.type = type;
    const uploads = await Upload.find(query).sort({ uploadedAt: -1 }).populate('reviewedBy', 'name');
    res.json({ success: true, uploads });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/uploads/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const upload = await Upload.findOne({ _id: req.params.id, userId: req.user._id });
    if (!upload) return res.status(404).json({ success: false, message: 'Upload not found' });
    const filePath = path.join(__dirname, '..', upload.fileUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await Upload.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Upload deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
