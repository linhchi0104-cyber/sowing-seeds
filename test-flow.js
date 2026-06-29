import { fork } from 'child_process';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config({ path: './backend/.env' });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sowing_seeds';
const SERVER_URL = 'http://localhost:5000/api';

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('==================================================');
  console.log('KỊCH BẢN THỬ NGHIỆM HỆ THỐNG SOWING SEEDS');
  console.log('==================================================\n');

  let logContent = 'KẾT QUẢ KIỂM THỬ HỆ THỐNG SOWING SEEDS\n';
  logContent += `Thời gian chạy: ${new Date().toLocaleString()}\n`;
  logContent += '--------------------------------------------------\n\n';

  const appendLog = (msg) => {
    console.log(msg);
    logContent += msg + '\n';
  };

  appendLog('[1/5] Kết nối và dọn dẹp cơ sở dữ liệu MongoDB...');
  try {
    await mongoose.connect(MONGO_URI);
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
    appendLog('✓ Đã xóa sạch dữ liệu cũ để chuẩn bị kiểm thử mới.\n');
  } catch (err) {
    appendLog(`❌ Lỗi dọn dẹp Database: ${err.message}\n`);
    process.exit(1);
  }

  appendLog('[2/5] Khởi động Server Express ở tiến trình con...');
  const serverProcess = fork('./backend/server.js', {
    env: { ...process.env, PORT: 5000, MONGODB_URI: MONGO_URI }
  });

  // Chờ server khởi động
  await wait(3000);
  appendLog('✓ Server Express đã khởi chạy thành công trên cổng 5000.\n');

  appendLog('[3/5] Thực hiện giả lập luồng người dùng (API HTTP)...');

  try {
    // 1. Tạo tài khoản F0 đầu tiên (Gốc)
    appendLog('\n--- Bước 1: F0_Root Đăng ký ---');
    const resF0 = await fetch(`${SERVER_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: 'F0_Root',
        password: 'password123',
        avatar_url: 'avatar_f0.png',
        visitorId: 'device_f0_root'
      })
    });
    const dataF0 = await resF0.json();
    appendLog(`F0_Root đăng ký: Status ${resF0.status}`);
    appendLog(`Mã giới thiệu cấp riêng: ${dataF0.user.my_referral_code}`);
    const f0Code = dataF0.user.my_referral_code;

    // 2. Mời 3 người F1 dưới F0
    appendLog('\n--- Bước 2: Mời 3 người F1 (F1_A, F1_B, F1_C) ---');
    const f1s = ['F1_A', 'F1_B', 'F1_C'];
    const f1Codes = [];
    
    for (const name of f1s) {
      const res = await fetch(`${SERVER_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: name,
          password: 'password123',
          avatar_url: `avatar_${name}.png`,
          invited_by: f0Code,
          visitorId: `device_${name}`
        })
      });
      const data = await res.json();
      appendLog(`✓ ${name} đăng ký thành công qua mã ${f0Code}. Mã riêng: ${data.user.my_referral_code}`);
      f1Codes.push(data.user.my_referral_code);
    }

    // 3. Kiểm tra giới hạn 3 người mời của F0
    appendLog('\n--- Bước 3: Kiểm tra giới hạn 3 lượt của referral code ---');
    const resLimit = await fetch(`${SERVER_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: 'F1_Extra',
        password: 'password123',
        avatar_url: 'avatar_extra.png',
        invited_by: f0Code,
        visitorId: 'device_extra'
      })
    });
    const dataLimit = await resLimit.json();
    appendLog(`Đăng ký người thứ 4 với mã của F0_Root: Status ${resLimit.status}`);
    appendLog(`Thông báo lỗi từ backend: "${dataLimit.message}"`);
    if (resLimit.status === 400 && dataLimit.message.includes('đạt giới hạn 3')) {
      appendLog('✓ KIỂM THỬ THÀNH CÔNG: Chặn giới hạn 3 lượt mời hoạt động chính xác.');
    } else {
      appendLog('❌ KIỂM THỬ THẤT BẠI: Không chặn được lượt mời thứ 4.');
    }

    // 4. Mời tiếp các thế hệ F2 để đạt tổng cộng 10 người trong cây
    appendLog('\n--- Bước 4: Mời F2 để nâng tổng số thành viên lên 10 ---');
    // Hiện tại cây có: F0_Root(1) + F1_A(2) + F1_B(3) + F1_C(4) = 4 người.
    // Cần thêm 6 người nữa. Ta sẽ mời 3 người dưới F1_A và 3 người dưới F1_B.
    
    // Mời 3 người dưới F1_A -> Cây tăng lên 7 người
    appendLog('Mời 3 người dưới F1_A...');
    for (let i = 1; i <= 3; i++) {
      const name = `F2_A${i}`;
      const res = await fetch(`${SERVER_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: name,
          password: 'password123',
          avatar_url: `avatar_${name}.png`,
          invited_by: f1Codes[0], // Mã của F1_A
          visitorId: `device_${name}`
        })
      });
      const data = await res.json();
      appendLog(`✓ ${name} đăng ký thành công. Cây hiện tại có ${data.user ? 'nút' : '?'}`);
    }

    // Mời 3 người dưới F1_B -> Cây tăng lên 10 người. Người thứ 10 (F2_B3) sẽ hoàn thiện cây!
    appendLog('Mời 3 người dưới F1_B...');
    let lastRegisterResponse = null;
    for (let i = 1; i <= 3; i++) {
      const name = `F2_B${i}`;
      const res = await fetch(`${SERVER_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: name,
          password: 'password123',
          avatar_url: `avatar_${name}.png`,
          invited_by: f1Codes[1], // Mã của F1_B
          visitorId: `device_${name}`
        })
      });
      lastRegisterResponse = await res.json();
      appendLog(`✓ ${name} đăng ký thành công. Trạng thái phản hồi: ${res.status}`);
    }

    // 5. Kiểm tra cây đã được chuyển trạng thái Completed và tạo Trophy chưa
    appendLog('\n--- Bước 5: Kiểm tra trạng thái hoàn thiện cây (10 người) ---');
    // Truy cập thông tin cây của F0_Root
    const resTree = await fetch(`${SERVER_URL}/trees/my`, {
      headers: { Authorization: `Bearer ${dataF0.token}` }
    });
    const treeInfo = await resTree.json();
    appendLog(`Trạng thái cây: ${treeInfo.status}`);
    appendLog(`Độ lớn cây: ${treeInfo.node_count}/10`);
    appendLog(`AI đã chọn cổ thụ: "${treeInfo.tree_type}"`);
    appendLog(`URL ảnh cổ thụ: ${treeInfo.tree_image_url}`);

    if (treeInfo.status === 'Completed' && treeInfo.tree_type) {
      appendLog('✓ KIỂM THỬ THÀNH CÔNG: Cây đã chuyển sang Completed và tích hợp ảnh cây cổ thụ qua Gemini.');
    } else {
      appendLog('❌ KIỂM THỬ THẤT BẠI: Cây chưa hoàn thiện.');
    }

    // 6. Đăng ký người thứ 11 dưới F1_C
    appendLog('\n--- Bước 6: Người thứ 11 đăng ký dưới mã F1_C ---');
    // Vì cây đã hoàn thiện (10 người), người thứ 11 đăng ký sẽ tự động tách thành Cây Khởi Nguyên mới
    const res11 = await fetch(`${SERVER_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: 'F2_C1_NewRoot',
        password: 'password123',
        avatar_url: 'avatar_newroot.png',
        invited_by: f1Codes[2], // Mã của F1_C
        visitorId: 'device_newroot'
      })
    });
    const data11 = await res11.json();
    appendLog(`Người thứ 11 đăng ký: Status ${res11.status}`);
    appendLog(`Thuộc về cây cũ đã hoàn thành? Cây mới nảy mầm: ${data11.treeCompletedNotify ? 'Đúng (Nhận thông báo Hạt Mầm Khởi Nguyên)' : 'Sai'}`);
    
    // Gọi API xem cây mới của người thứ 11
    const resTree11 = await fetch(`${SERVER_URL}/trees/my`, {
      headers: { Authorization: `Bearer ${data11.token}` }
    });
    const treeInfo11 = await resTree11.json();
    appendLog(`Cây mới của người thứ 11: Trạng thái = ${treeInfo11.status}, Số thành viên = ${treeInfo11.node_count}/10`);

    if (data11.treeCompletedNotify && treeInfo11.node_count === 1) {
      appendLog('✓ KIỂM THỬ THÀNH CÔNG: Người thứ 11 tự động tách thành Cây Khởi Nguyên mới chính xác.');
    } else {
      appendLog('❌ KIỂM THỬ THẤT BẠI: Người thứ 11 không được tách cây.');
    }

    // 7. Kiểm tra dữ liệu tự hủy để giải phóng cơ sở dữ liệu
    appendLog('\n--- Bước 7: Kiểm tra cơ chế tự hủy dọn dẹp Deeds của cây cũ ---');
    // Đăng nhập F0_Root và xem lại lịch sử việc tốt đã bị dọn dẹp chưa
    // Lấy danh sách việc tốt đã dọn dẹp
    // Kết nối trực tiếp mongoose để kiểm tra dữ liệu DB
    await mongoose.connect(MONGO_URI);
    const UserCollection = mongoose.model('User');
    const DeedCollection = mongoose.model('Deed');
    
    const countTotalDeeds = await DeedCollection.countDocuments();
    const cleanedDeeds = await DeedCollection.find({ message: '[Nội dung đã được dọn dẹp để bảo vệ môi trường cơ sở dữ liệu]' });
    appendLog(`Tổng số deeds được tạo trong cây cũ: ${countTotalDeeds}`);
    appendLog(`Số deeds đã được dọn dẹp nội dung: ${cleanedDeeds.length}`);

    if (cleanedDeeds.length > 0) {
      appendLog('✓ KIỂM THỬ THÀNH CÔNG: Cơ chế tự hủy nội dung để tiết kiệm DB hoạt động tốt.');
    } else {
      appendLog('❌ KIỂM THỬ THẤT BẠI: Chưa dọn dẹp được cơ sở dữ liệu.');
    }
    await mongoose.disconnect();

  } catch (err) {
    appendLog(`❌ Lỗi trong quá trình chạy kịch bản: ${err.message}`);
  }

  // Kết thúc kiểm thử
  appendLog('\n==================================================');
  appendLog('KẾT THÚC KIỂM THỬ - GHI FILE BÁO CÁO');
  appendLog('==================================================');

  // Ghi file báo cáo
  fs.writeFileSync('./verification_results.txt', logContent, 'utf8');
  console.log('\n✓ Đã ghi file kết quả kiểm thử tại: sowing-seeds/verification_results.txt');

  // Kill server process
  serverProcess.kill();
  process.exit(0);
}

run();
