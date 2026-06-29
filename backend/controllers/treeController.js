import User from '../models/User.js';
import Tree from '../models/Tree.js';
import Trophy from '../models/Trophy.js';
import Deed from '../models/Deed.js';
import { getCommunityInsight } from '../services/geminiService.js';

// Hàm đệ quy xây dựng cấu trúc cây phả hệ JSON
async function buildTreeHierarchy(userCode) {
  const user = await User.findOne({ my_referral_code: userCode })
    .select('nickname avatar_url my_referral_code invites_used');
  
  if (!user) return null;

  // Tìm tất cả F1 được mời bởi user này
  const children = await User.find({ invited_by: userCode });
  const childrenData = [];

  for (const child of children) {
    const childNode = await buildTreeHierarchy(child.my_referral_code);
    if (childNode) {
      childrenData.push(childNode);
    }
  }

  return {
    nickname: user.nickname,
    avatar_url: user.avatar_url,
    my_referral_code: user.my_referral_code,
    invites_used: user.invites_used,
    children: childrenData
  };
}

export async function getMyTree(req, res) {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
    }

    if (!user.tree_id) {
      return res.json({ message: 'Bạn chưa thuộc về cây lan tỏa nào.', tree: null });
    }

    const tree = await Tree.findById(user.tree_id);
    if (!tree) {
      return res.status(404).json({ message: 'Không tìm thấy thông tin cây.' });
    }

    // Tìm F0 gốc của cây này
    const rootUser = await User.findById(tree.root_user_id);
    if (!rootUser) {
      return res.status(404).json({ message: 'Không tìm thấy nút gốc của cây.' });
    }

    // Xây dựng cây phả hệ bắt đầu từ rootUser
    const hierarchy = await buildTreeHierarchy(rootUser.my_referral_code);

    res.json({
      tree_id: tree._id,
      status: tree.status,
      node_count: tree.node_count,
      tree_type: tree.tree_type,
      tree_image_url: tree.tree_image_url,
      hierarchy
    });
  } catch (error) {
    console.error('getMyTree error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy dữ liệu cây lan tỏa.' });
  }
}

export async function getForest(req, res) {
  try {
    const { visitorId } = req.query;

    // Lấy toàn bộ Icon Chiến Tích đã hoàn thiện
    const trophies = await Trophy.find().sort({ createdAt: -1 });

    // Tính thành tích cá nhân dựa trên visitorId
    let personalCount = 0;
    if (visitorId) {
      personalCount = await Trophy.countDocuments({ visitor_ids: visitorId });
    }

    res.json({
      trophies,
      personalCount
    });
  } catch (error) {
    console.error('getForest error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi tải khu rừng chiến tích.' });
  }
}

export async function getForestInsights(req, res) {
  try {
    // Lấy 20 việc tốt hoàn thành gần nhất để phân tích bằng AI
    const deeds = await Deed.find({ status: 'Completed' })
      .select('message')
      .limit(20)
      .sort({ updatedAt: -1 });

    if (deeds.length === 0) {
      return res.json({
        trend: 'Bắt đầu gieo mầm hạt giống',
        keywords: ['Khởi đầu', 'Lan tỏa', 'Tử tế'],
        summary: 'Khu rừng hiện tại chưa ghi nhận việc tốt nào được báo cáo. Hãy là người đầu tiên gieo mầm hạt tốt lành!'
      });
    }

    const insights = await getCommunityInsight(deeds);
    res.json(insights);
  } catch (error) {
    console.error('getForestInsights error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi phân tích Insights.' });
  }
}
