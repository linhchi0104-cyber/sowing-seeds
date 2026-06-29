import React from 'react';

// Thành phần node đơn lẻ trong cây phả hệ
const TreeNode = ({ node, isRoot = false }) => {
  if (!node) return null;

  const hasChildren = node.children && node.children.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      {/* Node Card */}
      <div 
        className="glass-card" 
        style={{
          padding: '8px 12px',
          borderRadius: '12px',
          border: isRoot ? '2px solid #ff9800' : '1.5px solid #2e7d32',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          minWidth: '85px',
          maxWidth: '110px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.06)',
          zIndex: 2,
          position: 'relative',
          backgroundColor: isRoot ? '#fffcf5' : '#ffffff'
        }}
      >
        {isRoot && (
          <span style={{ 
            position: 'absolute', 
            top: '-10px', 
            background: '#ff9800', 
            color: 'white', 
            fontSize: '9px', 
            fontWeight: 'bold', 
            padding: '2px 6px', 
            borderRadius: '10px',
            textTransform: 'uppercase'
          }}>
            Khởi Nguyên
          </span>
        )}
        <img 
          src={node.avatar_url} 
          alt={node.nickname} 
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid #e8f5e9'
          }}
        />
        <div style={{ 
          fontSize: '11px', 
          fontWeight: '600', 
          color: '#1e293b', 
          textAlign: 'center',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          width: '100%'
        }}>
          {node.nickname}
        </div>
        <div style={{ fontSize: '9px', color: '#64748b' }}>
          Đã mời: {node.invites_used}/3
        </div>
      </div>

      {/* Rẽ nhánh con */}
      {hasChildren && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {/* Đường line dọc từ cha đi xuống */}
          <div style={{
            width: '2px',
            height: '15px',
            backgroundColor: '#2e7d32',
            zIndex: 1
          }}></div>

          {/* Container các con xếp hàng ngang */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            position: 'relative',
            gap: '8px',
            width: '100%'
          }}>
            {/* Đường line ngang nối các con */}
            {node.children.length > 1 && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: `${100 / (node.children.length * 2)}%`,
                right: `${100 / (node.children.length * 2)}%`,
                height: '2px',
                backgroundColor: '#2e7d32',
                zIndex: 1
              }}></div>
            )}

            {node.children.map((child, idx) => (
              <div key={child.my_referral_code || idx} style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                flex: 1
              }}>
                {/* Đường line dọc ngắn nối từ line ngang vào đầu con */}
                <div style={{
                  width: '2px',
                  height: '10px',
                  backgroundColor: '#2e7d32',
                  zIndex: 1
                }}></div>
                <TreeNode node={child} isRoot={false} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function TreeMap({ hierarchy }) {
  if (!hierarchy) {
    return (
      <div style={{ 
        padding: '30px 10px', 
        textAlign: 'center', 
        color: '#64748b', 
        fontSize: '14px',
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px dashed #cbd5e1'
      }}>
        🌱 Cây của bạn chưa có nhánh nào. Hãy chia sẻ mã giới thiệu của bạn để gieo những hạt mầm đầu tiên!
      </div>
    );
  }

  return (
    <div style={{ 
      overflowX: 'auto', 
      padding: '20px 5px', 
      display: 'flex', 
      justifyContent: 'center',
      alignItems: 'flex-start',
      minHeight: '260px',
      backgroundColor: '#f8fafc',
      borderRadius: '16px',
      border: '1px solid #e2e8f0',
      width: '100%'
    }}>
      <div style={{ minWidth: 'max-content', padding: '10px' }}>
        <TreeNode node={hierarchy} isRoot={true} />
      </div>
    </div>
  );
}
