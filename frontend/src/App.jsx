import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { 
  Leaf, 
  User, 
  Share2, 
  Map, 
  History, 
  Award, 
  PlusCircle, 
  CheckCircle2, 
  Info, 
  ToggleLeft, 
  ToggleRight, 
  Sparkles,
  LogOut,
  Image as ImageIcon
} from 'lucide-react';
import TreeMap from './components/TreeMap';

// Avatars mẫu để đăng ký nhanh
const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&h=150&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80'
];

// Ảnh việc tốt mẫu để báo cáo nhanh
const PRESET_DEED_IMAGES = [
  'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1574607383476-f517f220d398?auto=format&fit=crop&w=500&q=80'
];

// Huy hiệu danh hiệu dựa trên số cây
const BADGE_MILESTONES = [
  { count: 5, name: 'Hạt Mầm Thức Tỉnh', icon: '🌱', color: '#81c784' },
  { count: 10, name: 'Cây Con Kiên Cường', icon: '🌿', color: '#4db6ac' },
  { count: 20, name: 'Tán Lá Che Phủ', icon: '🌳', color: '#4fc3f7' },
  { count: 50, name: 'Rừng Xanh Gắn Kết', icon: '🌲', color: '#7986cb' },
  { count: 100, name: 'Vị Thần Phương Nam', icon: '🏵️', color: '#ba68c8' },
  { count: 200, name: 'Đại Ngàn Vĩnh Hằng', icon: '👑', color: '#ffb74d' },
  { count: 500, name: 'Hơi Thở Trái Đất', icon: '🌍', color: '#ff8a65' }
];

export default function App() {
  const [visitorId, setVisitorId] = useState('');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('seed_token') || '');
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'forest', 'history'
  
  // Auth state
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [refCodeInput, setRefCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // App Data state
  const [myTree, setMyTree] = useState(null);
  const [pendingDeeds, setPendingDeeds] = useState([]);
  const [completedDeeds, setCompletedDeeds] = useState([]);
  const [forestData, setForestData] = useState({ trophies: [], personalCount: 0 });
  const [forestInsights, setForestInsights] = useState(null);
  const [filterMyFootprint, setFilterMyFootprint] = useState(false);

  // Deed Reporting form state
  const [activeReportDeedId, setActiveReportDeedId] = useState(null);
  const [deedMessage, setDeedMessage] = useState('');
  const [deedImage, setDeedImage] = useState(PRESET_DEED_IMAGES[0]);
  const [customDeedImageUrl, setCustomDeedImageUrl] = useState('');
  const [reportingError, setReportingError] = useState('');
  const [reportingSuccess, setReportingSuccess] = useState('');
  const [isSubmittingDeed, setIsSubmittingDeed] = useState(false);

  // Lấy hoặc khởi tạo visitorId
  useEffect(() => {
    let vid = localStorage.getItem('sowing_seeds_visitor_id');
    if (!vid) {
      vid = 'device_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('sowing_seeds_visitor_id', vid);
    }
    setVisitorId(vid);

    // Phát hiện referral code từ URL (?ref=SEED-XYZ)
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setRefCodeInput(ref.toUpperCase());
      setIsLoginTab(false); // Chuyển sang tab đăng ký
    }
  }, []);

  // Lấy dữ liệu người dùng khi token thay đổi
  useEffect(() => {
    if (token) {
      localStorage.setItem('seed_token', token);
      fetchUserData();
    } else {
      localStorage.removeItem('seed_token');
      setUser(null);
    }
  }, [token]);

  // Tự động tải lại dữ liệu khi đổi tab
  useEffect(() => {
    if (user) {
      if (activeTab === 'home') {
        fetchTreeData();
        fetchPendingDeeds();
      } else if (activeTab === 'forest') {
        fetchForestData();
        fetchForestInsights();
      } else if (activeTab === 'history') {
        fetchCompletedDeeds();
      }
    }
  }, [activeTab, user]);

  const fetchUserData = async () => {
    try {
      // Phục hồi thông tin người dùng bằng cách fetch tree hoặc giả lập.
      // Vì JWT chứa payload, ta có thể tạm lấy user từ localStorage hoặc gọi API cây để lấy thông tin mới nhất
      const res = await fetch('/api/trees/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        handleLogout();
      } else {
        const data = await res.json();
        // Cập nhật thông tin User dựa trên dữ liệu mới
        // (Mock lấy lại nickname/code từ token decode)
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          _id: payload.userId,
          nickname: payload.nickname,
          // Đọc thêm từ cây phả hệ
          my_referral_code: data.hierarchy ? data.hierarchy.my_referral_code : 'SEED-XXXXXX',
          invites_used: data.hierarchy ? data.hierarchy.invites_used : 0,
          avatar_url: data.hierarchy ? data.hierarchy.avatar_url : PRESET_AVATARS[0]
        });
        setMyTree(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTreeData = async () => {
    try {
      const res = await fetch('/api/trees/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setMyTree(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPendingDeeds = async () => {
    try {
      const res = await fetch('/api/deeds/pending', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPendingDeeds(data);
      if (data.length > 0 && !activeReportDeedId) {
        setActiveReportDeedId(data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCompletedDeeds = async () => {
    try {
      const res = await fetch('/api/deeds/completed', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setCompletedDeeds(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchForestData = async () => {
    try {
      const res = await fetch(`/api/trees/forest?visitorId=${visitorId}`);
      const data = await res.json();
      setForestData(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchForestInsights = async () => {
    try {
      const res = await fetch('/api/trees/insights');
      const data = await res.json();
      setForestInsights(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!nickname.trim() || !password.trim()) {
      setErrorMsg('Vui lòng nhập nickname và mật khẩu.');
      return;
    }

    const endpoint = isLoginTab ? '/api/auth/login' : '/api/auth/register';
    const payload = isLoginTab 
      ? { nickname, password }
      : { 
          nickname, 
          password, 
          avatar_url: selectedAvatar, 
          invited_by: refCodeInput || null,
          visitorId
        };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || 'Có lỗi xảy ra.');
        return;
      }

      setToken(data.token);
      setSuccessMsg(data.message);
      
      // Nếu đăng ký có nảy mầm thành công cây 10 người
      if (data.treeCompletedNotify) {
        alert('Cây cũ đã hoàn thiện! Bạn được trao một Hạt Mầm Khởi Nguyên mới.');
      }
      
      // Reset form
      setNickname('');
      setPassword('');
      setRefCodeInput('');
      
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 }
      });

    } catch (err) {
      setErrorMsg('Không thể kết nối đến server.');
    }
  };

  const handleDeedReportSubmit = async (e) => {
    e.preventDefault();
    setReportingError('');
    setReportingSuccess('');
    setIsSubmittingDeed(true);

    const finalImageUrl = customDeedImageUrl.trim() || deedImage;

    try {
      const res = await fetch(`/api/deeds/${activeReportDeedId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: deedMessage,
          image_url: finalImageUrl
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setReportingError(data.message || 'Lỗi gửi báo cáo.');
        setIsSubmittingDeed(false);
        return;
      }

      setReportingSuccess('Báo cáo việc tốt của bạn đã được ghi nhận thành công!');
      setDeedMessage('');
      setCustomDeedImageUrl('');
      
      // Kích hoạt pháo hoa chúc mừng
      confetti({
        particleCount: 150,
        spread: 80,
        colors: ['#4caf50', '#ff9800', '#ffffff']
      });

      // Tải lại các báo cáo còn chờ
      fetchPendingDeeds();
      fetchTreeData();
      
      setTimeout(() => {
        setReportingSuccess('');
        setActiveReportDeedId(null);
      }, 3000);

    } catch (err) {
      setReportingError('Lỗi kết nối khi gửi báo cáo.');
    } finally {
      setIsSubmittingDeed(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setActiveTab('home');
  };

  const copyInviteLink = () => {
    const inviteLink = `${window.location.origin}?ref=${user.my_referral_code}`;
    navigator.clipboard.writeText(inviteLink);
    alert(`Đã sao chép link mời của bạn:\n${inviteLink}`);
  };

  // Render trang Auth nếu chưa đăng nhập
  if (!user) {
    return (
      <div className="animate-fade-in" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100vh', textAlign: 'center' }}>
        
        {/* Brand Header */}
        <div style={{ marginBottom: '24px' }}>
          <div className="animate-float" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-primary-light)', padding: '16px', borderRadius: '50%', marginBottom: '12px' }}>
            <Leaf size={44} color="var(--color-primary)" />
          </div>
          <h1 style={{ marginBottom: '4px' }}>Sowing Seeds</h1>
          <p style={{ color: 'var(--color-primary-dark)', fontWeight: '600' }}>Lan Tỏa Hạt Mầm Việc Tốt</p>
        </div>

        {/* Auth Box */}
        <div className="glass-card">
          {/* Tab Selector */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', marginBottom: '20px' }}>
            <button 
              onClick={() => { setIsLoginTab(true); setErrorMsg(''); }}
              style={{ flex: 1, padding: '10px', background: 'none', border: 'none', font: 'inherit', fontWeight: '600', borderBottom: isLoginTab ? '3px solid var(--color-primary)' : 'none', color: isLoginTab ? 'var(--color-primary)' : 'var(--color-text-muted)' }}
            >
              Đăng nhập
            </button>
            <button 
              onClick={() => { setIsLoginTab(false); setErrorMsg(''); }}
              style={{ flex: 1, padding: '10px', background: 'none', border: 'none', font: 'inherit', fontWeight: '600', borderBottom: !isLoginTab ? '3px solid var(--color-primary)' : 'none', color: !isLoginTab ? 'var(--color-primary)' : 'var(--color-text-muted)' }}
            >
              Đăng ký hạt mầm
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleAuthSubmit}>
            {errorMsg && (
              <div style={{ padding: '10px', background: '#ffebee', color: '#c62828', borderRadius: '8px', fontSize: '13px', marginBottom: '14px', textAlign: 'left' }}>
                ⚠️ {errorMsg}
              </div>
            )}
            {successMsg && (
              <div style={{ padding: '10px', background: '#e8f5e9', color: '#2e7d32', borderRadius: '8px', fontSize: '13px', marginBottom: '14px', textAlign: 'left' }}>
                ✓ {successMsg}
              </div>
            )}

            {!isLoginTab && refCodeInput && (
              <div style={{ padding: '10px', background: '#e8f5e9', borderLeft: '4px solid var(--color-primary)', borderRadius: '4px', fontSize: '13px', color: 'var(--color-primary-dark)', marginBottom: '16px', textAlign: 'left' }}>
                🌱 <strong>Bạn đang được mời bởi mã: {refCodeInput}</strong>. Hãy tham gia để cùng nảy mầm cây!
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Tên biệt danh (Nickname)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Nhập nickname của bạn..."
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mật khẩu</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Nhập mật khẩu bảo mật..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {!isLoginTab && (
              <>
                <div className="form-group" style={{ textAlign: 'left' }}>
                  <label className="form-label">Chọn ảnh đại diện Avatar</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '8px' }}>
                    {PRESET_AVATARS.map((avUrl, index) => (
                      <img 
                        key={index}
                        src={avUrl}
                        alt={`Preset ${index}`}
                        onClick={() => setSelectedAvatar(avUrl)}
                        style={{
                          width: '100%',
                          aspectRatio: '1',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          cursor: 'pointer',
                          border: selectedAvatar === avUrl ? '3px solid var(--color-primary)' : '2px solid transparent',
                          transform: selectedAvatar === avUrl ? 'scale(1.1)' : 'scale(1)',
                          transition: 'var(--transition-smooth)'
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Mã giới thiệu Referral (Nếu có)</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Ví dụ: SEED-XYZ123"
                    value={refCodeInput}
                    onChange={(e) => setRefCodeInput(e.target.value.toUpperCase())}
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-accent" style={{ marginTop: '10px' }}>
              {isLoginTab ? 'Bắt đầu ngay' : 'Đăng ký gieo mầm'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- MAIN LAYOUT ---
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      
      {/* Header */}
      <header style={{ padding: '16px 20px', background: 'white', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Leaf color="var(--color-primary)" size={24} />
          <div>
            <h2 style={{ fontSize: '18px', lineHeight: 1.2 }}>Lan Tỏa Hạt Mầm</h2>
            <p style={{ fontSize: '10px' }}>Sowing Seeds Network</p>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          style={{ background: 'none', border: 'none', color: '#c62828', display: 'flex', alignItems: 'center', gap: '4px', font: 'inherit', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}
        >
          <LogOut size={16} /> Đăng xuất
        </button>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '20px 16px 40px 16px', overflowY: 'auto' }}>
        
        {/* --- TAB 1: HOME --- */}
        {activeTab === 'home' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* User Profile Summary */}
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <img 
                src={user.avatar_url} 
                alt={user.nickname} 
                style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid var(--color-primary)', objectFit: 'cover' }}
              />
              <div style={{ flex: 1, textAlign: 'left' }}>
                <h3 style={{ fontSize: '18px', color: 'var(--color-primary-dark)' }}>Chào {user.nickname}!</h3>
                <p style={{ fontSize: '12px' }}>Mã của tôi: <strong>{user.my_referral_code}</strong></p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                  <span style={{ fontSize: '11px', background: 'var(--color-primary-light)', color: 'var(--color-primary-dark)', padding: '2px 8px', borderRadius: '10px', fontWeight: '600' }}>
                    Lượt mời còn lại: {3 - user.invites_used}/3
                  </span>
                </div>
              </div>
            </div>

            {/* Referral QR Code */}
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: '12px' }}>🌱 Gieo Hạt Mầm Tiếp Theo</h3>
              
              <div style={{ display: 'inline-block', background: 'white', padding: '12px', borderRadius: '12px', border: '1px solid var(--color-border)', marginBottom: '12px' }}>
                <QRCodeSVG 
                  value={`${window.location.origin}?ref=${user.my_referral_code}`}
                  size={140}
                  level="M"
                  includeMargin={false}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button onClick={copyInviteLink} className="btn btn-accent">
                  <Share2 size={16} /> Sao chép link mời
                </button>
                <p style={{ fontSize: '11px', fontStyle: 'italic', marginTop: '4px' }}>
                  F1 quét mã này để tham gia. Khi F1 đăng ký thành công, bạn sẽ nhận thông báo nảy mầm và mở khóa form làm việc tốt.
                </p>
              </div>
            </div>

            {/* UNLOCKED DEED FORM */}
            {pendingDeeds.length > 0 && activeReportDeedId && (
              <div className="glass-card" style={{ border: '2px solid var(--color-accent)', background: '#fff9f0', animation: 'pulse 3s infinite' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-hover)', marginBottom: '12px' }}>
                  <Sparkles size={20} />
                  <h3 style={{ color: 'var(--color-accent-hover)' }}>Hạt Mầm Đã Nảy Mầm!</h3>
                </div>
                
                {pendingDeeds.map(d => d._id === activeReportDeedId && (
                  <p key={d._id} style={{ color: 'var(--color-text-dark)', marginBottom: '12px', fontSize: '13px', textAlign: 'left' }}>
                    Chúc mừng! Hạt mầm <strong>{d.f1_id.nickname}</strong> đã đăng ký thành công qua mã giới thiệu của bạn. 
                    Hãy kể lại hành động tốt đẹp mà bạn đã giúp đỡ họ để hoàn thiện hồ sơ việc tốt này.
                  </p>
                ))}

                <form onSubmit={handleDeedReportSubmit}>
                  {reportingError && (
                    <div style={{ padding: '8px', background: '#ffebee', color: '#c62828', borderRadius: '6px', fontSize: '12px', marginBottom: '10px', textAlign: 'left' }}>
                      ⚠️ {reportingError}
                    </div>
                  )}
                  {reportingSuccess && (
                    <div style={{ padding: '8px', background: '#e8f5e9', color: '#2e7d32', borderRadius: '6px', fontSize: '12px', marginBottom: '10px', textAlign: 'left' }}>
                      ✓ {reportingSuccess}
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Mô tả hành động của bạn (Sẽ được AI Gemini chấm điểm)</label>
                    <textarea 
                      className="form-input" 
                      rows="3"
                      placeholder="Ví dụ: Tôi đã giúp bà cụ xách đồ qua đường và hướng dẫn đi xe buýt an toàn..."
                      value={deedMessage}
                      onChange={(e) => setDeedMessage(e.target.value)}
                      style={{ resize: 'none', height: '80px', fontFamily: 'inherit' }}
                    ></textarea>
                  </div>

                  {/* Preset Deed Images Selection */}
                  <div className="form-group" style={{ textAlign: 'left' }}>
                    <label className="form-label">Chọn ảnh minh họa hoặc nhập link ảnh</label>
                    <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px 0', marginBottom: '8px' }}>
                      {PRESET_DEED_IMAGES.map((imgUrl, idx) => (
                        <img 
                          key={idx}
                          src={imgUrl}
                          alt="Deed illustration"
                          onClick={() => { setDeedImage(imgUrl); setCustomDeedImageUrl(''); }}
                          style={{
                            height: '50px',
                            width: '70px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            border: (deedImage === imgUrl && !customDeedImageUrl) ? '3px solid var(--color-primary)' : '1px solid var(--color-border)',
                            flexShrink: 0
                          }}
                        />
                      ))}
                    </div>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Hoặc dán URL ảnh khác vào đây..."
                      value={customDeedImageUrl}
                      onChange={(e) => setCustomDeedImageUrl(e.target.value)}
                      style={{ padding: '8px 12px', fontSize: '12px' }}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={isSubmittingDeed}
                    style={{ width: '100%' }}
                  >
                    {isSubmittingDeed ? 'Đang chấm điểm AI...' : 'Gửi báo cáo việc tốt'}
                  </button>
                </form>
              </div>
            )}

            {/* Tree Map Display */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>🌳 Sơ đồ Cây Lan Tỏa</h3>
                {myTree && (
                  <span style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '600' }}>
                    Độ lớn: {myTree.node_count}/10 hạt mầm
                  </span>
                )}
              </div>
              
              <TreeMap hierarchy={myTree?.hierarchy} />

              <div style={{ display: 'flex', gap: '6px', background: '#f8fafc', padding: '10px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <Info size={16} color="var(--color-text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <p style={{ fontSize: '11px', textAlign: 'left' }}>
                  Cây của bạn sẽ nảy mầm tối đa 10 thành viên. Khi đạt đủ 10 người, cây sẽ <strong>Trưởng Thành</strong> và biến thành Cây Cổ Thụ vĩnh cửu trong khu rừng, giúp bạn và đồng đội nhận <strong>Icon Chiến Tích</strong>!
                </p>
              </div>
            </div>

          </div>
        )}

        {/* --- TAB 2: KHU RỪNG LAN TỎA (FOREST) --- */}
        {activeTab === 'forest' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* AI Insights & Stats Card */}
            {forestInsights && (
              <div className="glass-card" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)', border: '1px solid #a5d6a7', textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary-dark)', marginBottom: '8px' }}>
                  <Sparkles size={18} />
                  <strong>Góc Nhìn Cộng Đồng (Gemini AI)</strong>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {forestInsights.keywords.map((kw, i) => (
                    <span key={i} style={{ background: 'white', color: 'var(--color-primary-dark)', fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: '12px', border: '1px solid #81c784' }}>
                      #{kw}
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: '13px', color: '#1b5e20', fontWeight: '500', marginBottom: '4px' }}>
                  <strong>Xu hướng:</strong> {forestInsights.trend}
                </p>
                <p style={{ fontSize: '12px', color: '#2e7d32' }}>
                  {forestInsights.summary}
                </p>
              </div>
            )}

            {/* Badges Milestones */}
            <div className="glass-card">
              <h3 style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Award color="var(--color-accent)" /> 
                Huy Hiệu Danh Hiệu Thiết Bị ({forestData.personalCount} cây)
              </h3>
              
              <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
                {BADGE_MILESTONES.map((badge, index) => {
                  const isUnlocked = forestData.personalCount >= badge.count;
                  return (
                    <div 
                      key={index} 
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isUnlocked ? '#ffffff' : '#f1f5f9',
                        border: isUnlocked ? `2px solid ${badge.color}` : '1.5px dashed #cbd5e1',
                        borderRadius: '16px',
                        padding: '10px',
                        minWidth: '95px',
                        flexShrink: 0,
                        opacity: isUnlocked ? 1 : 0.6,
                        boxShadow: isUnlocked ? '0 4px 10px rgba(0,0,0,0.05)' : 'none'
                      }}
                    >
                      <span style={{ fontSize: '28px', marginBottom: '4px' }}>
                        {badge.icon}
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: isUnlocked ? '#1e293b' : '#64748b', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {badge.name}
                      </span>
                      <span style={{ fontSize: '9px', color: isUnlocked ? 'var(--color-primary)' : '#94a3b8', marginTop: '2px', fontWeight: '500' }}>
                        Mốc: {badge.count} Cây
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trophies Forest Gallery */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>🌲 Rừng Chiến Tích Cộng Đồng</h3>
                <button 
                  onClick={() => setFilterMyFootprint(!filterMyFootprint)}
                  style={{
                    background: 'none',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    font: 'inherit',
                    fontWeight: '600',
                    fontSize: '13px',
                    color: filterMyFootprint ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {filterMyFootprint ? <ToggleRight size={28} color="var(--color-primary)" /> : <ToggleLeft size={28} />}
                  Dấu ấn của tôi
                </button>
              </div>

              {forestData.trophies.length === 0 ? (
                <div style={{ padding: '40px 10px', textAlign: 'center', background: 'white', borderRadius: '16px', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                  🌳 Rừng hiện tại chưa có cổ thụ nào. Hãy cùng hoàn thiện cây của bạn để ghi dấu lên khu rừng!
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  {forestData.trophies.map((trophy) => {
                    const isMyContribution = trophy.visitor_ids.includes(visitorId);
                    const shouldDim = filterMyFootprint && !isMyContribution;

                    return (
                      <div 
                        key={trophy._id}
                        className="glass-card"
                        style={{
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          opacity: shouldDim ? 0.35 : 1,
                          transform: shouldDim ? 'scale(0.95)' : 'scale(1)',
                          border: isMyContribution ? '2.5px solid #ff9800' : '1px solid var(--color-border)',
                          background: isMyContribution ? '#fffcf5' : '#ffffff',
                          transition: 'var(--transition-smooth)'
                        }}
                      >
                        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '10px', aspectRatio: '1.2' }}>
                          <img 
                            src={trophy.tree_image_url} 
                            alt={trophy.tree_type} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          {isMyContribution && (
                            <span style={{ position: 'absolute', bottom: '4px', right: '4px', background: '#ff9800', color: 'white', fontSize: '8px', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                              DẤU ẤN CỦA TÔI
                            </span>
                          )}
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {trophy.tree_type}
                          </h4>
                          <p style={{ fontSize: '10px', marginTop: '2px' }}>
                            {trophy.visitor_ids.length} Hạt Mầm
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* --- TAB 3: HISTORY (VIỆC TỐT ĐÃ LÀM) --- */}
        {activeTab === 'history' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3>📜 Nhật Ký Việc Tốt Lan Tỏa</h3>

            {completedDeeds.length === 0 ? (
              <div style={{ padding: '40px 10px', textAlign: 'center', background: 'white', borderRadius: '16px', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                🍂 Bạn chưa ghi nhận báo cáo việc tốt nào. Hãy lan tỏa hạt mầm để tạo dấu ấn tốt đẹp!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {completedDeeds.map((deed) => (
                  <div key={deed._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
                    
                    {/* Header: F0 giúp F1 */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <img 
                          src={deed.f0_id.avatar_url} 
                          alt={deed.f0_id.nickname} 
                          style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1.5px solid var(--color-primary)', objectFit: 'cover' }}
                        />
                        <span style={{ fontSize: '14px', color: '#cbd5e1', margin: '0 4px' }}>➜</span>
                        <img 
                          src={deed.f1_id.avatar_url} 
                          alt={deed.f1_id.nickname} 
                          style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1.5px solid #64748b', objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b' }}>
                          {deed.f0_id.nickname} giúp đỡ {deed.f1_id.nickname}
                        </div>
                        <div style={{ fontSize: '9px', color: '#94a3b8' }}>
                          {new Date(deed.updatedAt).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                      
                      {deed.ai_score && (
                        <div style={{ background: '#e8f5e9', border: '1px solid #81c784', borderRadius: '8px', padding: '2px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: '8px', color: '#2e7d32', fontWeight: 'bold', textTransform: 'uppercase' }}>Điểm AI</span>
                          <span style={{ fontSize: '13px', color: '#1b5e20', fontWeight: '800' }}>{deed.ai_score}/10</span>
                        </div>
                      )}
                    </div>

                    {/* Content Section */}
                    {deed.image_url && (
                      <img 
                        src={deed.image_url} 
                        alt="Deed Evidence" 
                        style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                    )}

                    <div>
                      <p style={{ color: '#334155', fontSize: '13px', fontStyle: deed.message.includes('dọn dẹp') ? 'italic' : 'normal' }}>
                        "{deed.message || 'Không có mô tả chi tiết'}"
                      </p>
                    </div>

                    {/* AI Feedback Banner */}
                    {deed.ai_feedback && (
                      <div style={{ background: '#f8fafc', borderLeft: '3px solid #81c784', padding: '6px 10px', borderRadius: '4px', fontSize: '11px', color: '#475569' }}>
                        💡 <strong>Gemini AI ({deed.ai_category}):</strong> {deed.ai_feedback}
                      </div>
                    )}

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Bottom Nav Bar */}
      <nav className="bottom-nav">
        <button 
          onClick={() => setActiveTab('home')}
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <Leaf />
          <span>Hạt mầm</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('forest')}
          className={`nav-item ${activeTab === 'forest' ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <Map />
          <span>Khu rừng</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('history')}
          className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <History />
          <span>Việc tốt</span>
        </button>
      </nav>

    </div>
  );
}
