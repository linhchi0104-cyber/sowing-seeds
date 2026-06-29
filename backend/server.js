import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import apiRoutes from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Lấy __dirname trong ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Kết nối Cơ sở dữ liệu
connectDB();

// Cấu hình Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cung cấp thư mục uploads tĩnh để truy xuất file ảnh
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Cấu hình routes chính
app.use('/api', apiRoutes);

// Serve Frontend static files in production
const frontendDist = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDist));

// Wildcard route to serve index.html for React Router / SPA frontend
app.get('*', (req, res) => {
  const indexHtmlPath = path.join(frontendDist, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    res.sendFile(indexHtmlPath);
  } else {
    res.json({ message: 'Sowing Seeds API is running... (Frontend build is missing)' });
  }
});

// Lắng nghe server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
