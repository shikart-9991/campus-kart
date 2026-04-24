// NEW FILE: client/src/components/common/PaymentBadge.jsx
// Shows payment status with icon. Drop this anywhere an order is displayed.

import React from 'react';

const CONFIG = {
  paid:      { bg: 'rgba(34,197,94,0.1)',   color: '#166534', icon: '✅', label: 'Paid'        },
  unpaid:    { bg: 'rgba(245,166,35,0.1)',  color: '#92400e', icon: '⏳', label: 'Unpaid'      },
  initiated: { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af', icon: '🔄', label: 'Processing'  },
  failed:    { bg: 'rgba(239,68,68,0.1)',   color: '#991b1b', icon: '❌', label: 'Failed'      },
  refunded:  { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B', icon: '↩️', label: 'Refunded'    },
};

export default function PaymentBadge({ status, method, size = 'sm' }) {
  const cfg = CONFIG[status] ?? CONFIG.unpaid;
  const fontSize = size === 'sm' ? 11 : 13;

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      borderRadius: 20, fontSize,
      fontWeight: 700, background: cfg.bg, color: cfg.color,
    }}>
      {cfg.icon} {cfg.label}
      {method === 'razorpay' && status === 'paid' && (
        <span style={{ fontSize: 9, opacity: 0.7, marginLeft: 2 }}>· Razorpay</span>
      )}
    </span>
  );
}
