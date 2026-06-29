import jwt from 'jsonwebtoken';

export function protect(req, res, next) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'SECRET_SOWING_SEEDS_123');
      req.user = decoded;
      next();
    } catch (error) {
      console.error('Token authentication error:', error);
      res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn.' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Không tìm thấy token xác thực.' });
  }
}
