import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Tree from '../models/Tree.js';
import Trophy from '../models/Trophy.js';
import Deed from '../models/Deed.js';
import { generateMatureTree } from '../services/geminiService.js';

// Tạo mã giới thiệu ngẫu nhiên
function generateReferralCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'SEED-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function register(req, res) {
  try {
    const { nickname, password, avatar_url, invited_by, visitorId } = req.body;

    if (!nickname || !password || !avatar_url || !visitorId) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin đăng ký.' });
    }

    // Kiểm tra tên người dùng đã tồn tại chưa
    const existingUser = await User.findOne({ nickname: nickname.trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'Nickname này đã được sử dụng. Vui lòng chọn tên khác.' });
    }

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);
    const myCode = generateReferralCode();

    let inviter = null;
    let targetTree = null;
    let treeCompletedNotify = false;
    let startNewTree = false;

    // Xử lý mã giới thiệu nếu có
    if (invited_by) {
      inviter = await User.findOne({ my_referral_code: invited_by.trim() });
      if (!inviter) {
        return res.status(400).json({ message: 'Mã giới thiệu không tồn tại.' });
      }

      if (inviter.invites_used >= 3) {
        return res.status(400).json({ message: 'Mã giới thiệu này đã đạt giới hạn 3 lượt sử dụng.' });
      }

      // Tìm cây của người mời
      targetTree = await Tree.findById(inviter.tree_id);
      if (targetTree) {
        if (targetTree.status === 'Completed') {
          // Người thứ 11 hoặc cây đã hoàn thành -> Bắt đầu một cây mới
          startNewTree = true;
          treeCompletedNotify = true;
        }
      } else {
        startNewTree = true;
      }
    } else {
      startNewTree = true;
    }

    // Tạo user mới trước để có ID
    const newUser = new User({
      nickname: nickname.trim(),
      password: hashedPassword,
      avatar_url,
      my_referral_code: myCode,
      invited_by: invited_by ? invited_by.trim() : null,
      visitorId
    });

    if (startNewTree) {
      // Bắt đầu một cây mới
      const newTree = new Tree({
        root_user_id: newUser._id,
        status: 'Active',
        node_count: 1,
        visitor_ids: [visitorId]
      });
      await newTree.save();
      
      newUser.tree_id = newTree._id;
      await newUser.save();

      // Nếu có người mời, tăng lượt invites_used của người mời
      if (inviter) {
        inviter.invites_used += 1;
        await inviter.save();

        // Tạo Deed ở trạng thái Pending
        const newDeed = new Deed({
          f0_id: inviter._id,
          f1_id: newUser._id,
          status: 'Pending'
        });
        await newDeed.save();
      }
    } else {
      // Tham gia vào cây đang hoạt động của người mời
      newUser.tree_id = targetTree._id;
      await newUser.save();

      inviter.invites_used += 1;
      await inviter.save();

      // Tạo Deed ở trạng thái Pending
      const newDeed = new Deed({
        f0_id: inviter._id,
        f1_id: newUser._id,
        status: 'Pending'
      });
      await newDeed.save();

      // Thêm visitorId và tăng node_count
      if (!targetTree.visitor_ids.includes(visitorId)) {
        targetTree.visitor_ids.push(visitorId);
      }
      targetTree.node_count += 1;

      // Kiểm tra cây hoàn thành (đủ 10 người)
      if (targetTree.node_count >= 10) {
        targetTree.status = 'Completed';
        
        // Gọi Gemini để chọn cây cổ thụ
        const treeInfo = await generateMatureTree();
        targetTree.tree_type = treeInfo.tree_type;
        targetTree.tree_image_url = treeInfo.tree_image_url;

        // Tạo Trophy (Icon chiến tích)
        const trophy = new Trophy({
          tree_id: targetTree._id,
          tree_type: targetTree.tree_type,
          tree_image_url: targetTree.tree_image_url,
          visitor_ids: targetTree.visitor_ids
        });
        await trophy.save();

        // Tự hủy dữ liệu ảnh và nội dung việc tốt của cây đó để giải phóng DB
        const treeUserIds = await User.find({ tree_id: targetTree._id }).select('_id');
        const ids = treeUserIds.map(u => u._id);
        
        // Xóa ảnh và lời nhắn trong các deeds liên quan
        await Deed.updateMany(
          { f1_id: { $in: ids } },
          { $set: { image_url: '', message: '[Nội dung đã được dọn dẹp để bảo vệ môi trường cơ sở dữ liệu]' } }
        );
      }

      await targetTree.save();
    }

    // Ký token
    const token = jwt.sign(
      { userId: newUser._id, nickname: newUser.nickname },
      process.env.JWT_SECRET || 'SECRET_SOWING_SEEDS_123',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Đăng ký tài khoản thành công!',
      token,
      user: {
        _id: newUser._id,
        nickname: newUser.nickname,
        avatar_url: newUser.avatar_url,
        my_referral_code: newUser.my_referral_code,
        invited_by: newUser.invited_by,
        invites_used: newUser.invites_used,
        tree_id: newUser.tree_id
      },
      treeCompletedNotify
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi đăng ký.' });
  }
}

export async function login(req, res) {
  try {
    const { nickname, password } = req.body;

    if (!nickname || !password) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ nickname và mật khẩu.' });
    }

    const user = await User.findOne({ nickname: nickname.trim() });
    if (!user) {
      return res.status(401).json({ message: 'Nickname hoặc mật khẩu không đúng.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Nickname hoặc mật khẩu không đúng.' });
    }

    const token = jwt.sign(
      { userId: user._id, nickname: user.nickname },
      process.env.JWT_SECRET || 'SECRET_SOWING_SEEDS_123',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Đăng nhập thành công!',
      token,
      user: {
        _id: user._id,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        my_referral_code: user.my_referral_code,
        invited_by: user.invited_by,
        invites_used: user.invites_used,
        tree_id: user.tree_id
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi đăng nhập.' });
  }
}
