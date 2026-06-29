import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
let genAI = null;
let model = null;

if (API_KEY && API_KEY !== 'YOUR_GEMINI_API_KEY') {
  try {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  } catch (error) {
    console.error('Failed to initialize Gemini API:', error.message);
  }
}

// Danh sách ảnh cây cổ thụ tuyệt đẹp trên Unsplash để AI chọn lựa
const TREE_IMAGES = [
  {
    type: 'Sequoia',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80'
  },
  {
    type: 'Baobab',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80'
  },
  {
    type: 'Ancient Oak',
    url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1000&q=80'
  },
  {
    type: 'Golden Ginkgo',
    url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1000&q=80'
  },
  {
    type: 'Magical Tree',
    url: 'https://images.unsplash.com/photo-1498889444388-e67d7a409135?auto=format&fit=crop&w=1000&q=80'
  }
];

export async function filterSpam(message) {
  if (!model) {
    // Mock response nếu không có API Key
    const isSpam = message.toLowerCase().includes('mua') || 
                   message.toLowerCase().includes('bán') || 
                   message.toLowerCase().includes('qc') || 
                   message.toLowerCase().includes('http');
    return {
      is_spam: isSpam,
      reason: isSpam ? 'Phát hiện từ khóa quảng cáo hoặc tin rác' : ''
    };
  }

  const prompt = `Bạn là bộ lọc kiểm duyệt nội dung. Hãy đánh giá nội dung sau: '${message}'.
Trả về JSON duy nhất:
{"is_spam": boolean, "reason": "ngắn gọn nếu có"}.
Nếu là rác, quảng cáo, hoặc nội dung không liên quan đến việc tốt, hãy đánh dấu is_spam: true.`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    });
    return JSON.parse(result.response.text());
  } catch (error) {
    console.error('Gemini filterSpam error:', error);
    return { is_spam: false, reason: 'Lỗi hệ thống kiểm duyệt' };
  }
}

export async function evaluateDeed(message) {
  if (!model) {
    // Mock response nếu không có API Key
    const isInvalid = message.length < 5;
    return {
      is_valid: !isInvalid,
      score: isInvalid ? 1 : Math.floor(Math.random() * 4) + 7, // 7-10
      category: 'Cộng đồng & Chia sẻ',
      feedback: isInvalid ? 'Hành động quá ngắn, cần viết chi tiết hơn.' : 'Hành động của bạn rất thiết thực và nhân văn!'
    };
  }

  const prompt = `Bạn là chuyên gia cộng đồng. Hãy đánh giá hành động: '${message}'.
Tiêu chuẩn: Tính cụ thể, tính nhân văn, tính tác động xã hội.
Trả về JSON duy nhất:
{"is_valid": boolean, "score": 1-10, "category": "tên danh mục", "feedback": "lời khuyên ngắn gọn"}.
Nếu hành động không rõ ràng hoặc mang tính hư cấu, is_valid: false.`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    });
    return JSON.parse(result.response.text());
  } catch (error) {
    console.error('Gemini evaluateDeed error:', error);
    return { is_valid: true, score: 7, category: 'Khác', feedback: 'Cảm ơn bạn đã đóng góp việc tốt!' };
  }
}

export async function getCommunityInsight(deedsList) {
  if (!model) {
    return {
      trend: 'Giúp đỡ hàng xóm và bảo vệ môi trường',
      keywords: ['Yêu thương', 'Sẻ chia', 'Môi trường'],
      summary: 'Cộng đồng đang tích cực tham gia các hoạt động giúp đỡ những người xung quanh và dọn dẹp vệ sinh. Tinh thần đoàn kết đang lan tỏa mạnh mẽ.'
    };
  }

  const deedsJsonStr = JSON.stringify(deedsList.map(d => ({ message: d.message })));
  const prompt = `Bạn là chuyên gia phân tích dữ liệu việc tốt. Dựa trên danh sách các việc tốt sau: '${deedsJsonStr}', hãy:
1. Phân loại xu hướng hoạt động nổi bật nhất.
2. Đưa ra 3 từ khóa tích cực nhất.
3. Tóm tắt ngắn gọn tác động cộng đồng trong 2 câu.
Trả về định dạng JSON duy nhất như sau:
{
  "trend": "Xu hướng nổi bật",
  "keywords": ["từ khóa 1", "từ khóa 2", "từ khóa 3"],
  "summary": "Tóm tắt tác động..."
}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    });
    return JSON.parse(result.response.text());
  } catch (error) {
    console.error('Gemini getCommunityInsight error:', error);
    return {
      trend: 'Lan tỏa việc tử tế',
      keywords: ['Kết nối', 'Tử tế', 'Hy vọng'],
      summary: 'Các việc tốt đã kết nối những người xa lạ lại gần nhau hơn, tạo động lực phát triển mạng lưới hạt mầm xanh.'
    };
  }
}

export async function generateMatureTree() {
  const imageListStr = JSON.stringify(TREE_IMAGES);
  
  if (!model) {
    // Chọn ngẫu nhiên một cây trong danh sách
    const randomTree = TREE_IMAGES[Math.floor(Math.random() * TREE_IMAGES.length)];
    const names = {
      'Sequoia': 'Cây Sequoia Khổng Lồ (General Sherman)',
      'Baobab': 'Cây Bao-báp Đại Ngàn Châu Phi',
      'Ancient Oak': 'Cây Sồi Thiên Niên Kỷ Angel',
      'Golden Ginkgo': 'Cây Bạch Quả Vàng Cổ Tự',
      'Magical Tree': 'Cây Cổ Thụ Thần Thoại Wisteria'
    };
    return {
      tree_type: names[randomTree.type] || 'Cây Cổ Thụ Cây Đời',
      tree_image_url: randomTree.url
    };
  }

  const prompt = `Hãy chọn một cây cổ thụ nổi tiếng thực tế trên thế giới (ví dụ: cây bao báp châu Phi, cây sequoia, cây sồi thiên niên kỷ, cây bạch quả cổ tự...).
Trả về JSON duy nhất với cấu trúc sau:
{
  "tree_type": "Tên cụ thể của cây cổ thụ (kèm quốc gia/địa danh)",
  "tree_image_url": "Đường dẫn ảnh khớp nhất được chọn từ danh sách"
}
Danh sách ảnh có sẵn bạn bắt buộc phải chọn 1 trong số đó:
${imageListStr}`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    });
    return JSON.parse(result.response.text());
  } catch (error) {
    console.error('Gemini generateMatureTree error:', error);
    const randomTree = TREE_IMAGES[0];
    return {
      tree_type: 'Cây Sồi Cổ Thụ Đại Ngàn',
      tree_image_url: randomTree.url
    };
  }
}
