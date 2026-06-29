import Deed from '../models/Deed.js';
import { filterSpam, evaluateDeed } from '../services/geminiService.js';

export async function getPendingDeeds(req, res) {
  try {
    const userId = req.user.userId;
    // Tìm các việc tốt ở trạng thái Pending mà user này là người giúp đỡ (F0)
    const pendingDeeds = await Deed.find({ f0_id: userId, status: 'Pending' })
      .populate('f1_id', 'nickname avatar_url');
    res.json(pendingDeeds);
  } catch (error) {
    console.error('getPendingDeeds error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy danh sách việc tốt chờ báo cáo.' });
  }
}

export async function getCompletedDeeds(req, res) {
  try {
    const userId = req.user.userId;
    // Lấy việc tốt đã hoàn thành liên quan đến user
    const deeds = await Deed.find({
      $or: [{ f0_id: userId }, { f1_id: userId }],
      status: 'Completed'
    })
    .populate('f0_id', 'nickname avatar_url')
    .populate('f1_id', 'nickname avatar_url')
    .sort({ updatedAt: -1 });

    res.json(deeds);
  } catch (error) {
    console.error('getCompletedDeeds error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi lấy lịch sử việc tốt.' });
  }
}

export async function submitDeedReport(req, res) {
  try {
    const { deedId } = req.params;
    const { message, image_url } = req.body;
    const userId = req.user.userId;

    const deed = await Deed.findById(deedId);
    if (!deed) {
      return res.status(404).json({ message: 'Không tìm thấy bản ghi việc tốt.' });
    }

    if (deed.f0_id.toString() !== userId) {
      return res.status(403).json({ message: 'Bạn không có quyền báo cáo cho việc tốt này.' });
    }

    if (deed.status === 'Completed') {
      return res.status(400).json({ message: 'Việc tốt này đã được báo cáo trước đó.' });
    }

    let aiResult = { is_valid: true, score: 7, category: 'Cộng đồng', feedback: 'Cảm ơn đóng góp của bạn!' };

    // Tích hợp kiểm duyệt và đánh giá bằng Gemini AI nếu có điền thông điệp
    if (message && message.trim().length > 0) {
      const spamCheck = await filterSpam(message);
      if (spamCheck.is_spam) {
        return res.status(400).json({ 
          message: `Nội dung bị từ chối do spam hoặc không phù hợp: ${spamCheck.reason || 'Nội dung không liên quan đến việc tốt.'}` 
        });
      }

      const evalCheck = await evaluateDeed(message);
      if (!evalCheck.is_valid) {
        return res.status(400).json({
          message: `Nội dung hành động chưa hợp lệ: ${evalCheck.feedback || 'Vui lòng mô tả việc tốt cụ thể hơn.'}`
        });
      }
      aiResult = evalCheck;
    }

    deed.message = message || '';
    deed.image_url = image_url || '';
    deed.status = 'Completed';
    deed.ai_score = aiResult.score;
    deed.ai_category = aiResult.category;
    deed.ai_feedback = aiResult.feedback;

    await deed.save();

    res.json({
      message: 'Báo cáo việc tốt thành công!',
      deed
    });
  } catch (error) {
    console.error('submitDeedReport error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi gửi báo cáo việc tốt.' });
  }
}
