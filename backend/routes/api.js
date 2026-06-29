import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { register, login } from '../controllers/authController.js';
import { getPendingDeeds, getCompletedDeeds, submitDeedReport } from '../controllers/deedController.js';
import { getMyTree, getForest, getForestInsights } from '../controllers/treeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Cấu hình lưu trữ ảnh cục bộ bằng Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Giới hạn 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận các định dạng file ảnh (jpg, png, webp, gif)!'));
    }
  }
});

// Route tải hình ảnh lên (Avatar / Ảnh việc tốt)
router.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Vui lòng chọn một file ảnh để tải lên.' });
    }
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi tải ảnh lên server.' });
  }
});

// APIs Xác thực tài khoản
router.post('/auth/register', register);
router.post('/auth/login', login);

// APIs Việc tốt (Deeds) - yêu cầu đăng nhập
router.get('/deeds/pending', protect, getPendingDeeds);
router.get('/deeds/completed', protect, getCompletedDeeds);
router.put('/deeds/:deedId', protect, submitDeedReport);

// APIs Cây & Khu rừng
router.get('/trees/my', protect, getMyTree);
router.get('/trees/forest', getForest);
router.get('/trees/insights', getForestInsights);

export default router;
