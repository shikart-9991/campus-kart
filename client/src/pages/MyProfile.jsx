import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ProfileHero from '../components/profile/ProfileHero';
import MyListingsTab from '../components/profile/MyListingsTab';
import OrdersTab from '../components/profile/OrdersTab';
import SettingsTab from '../components/profile/SettingsTab';
import DemandCard from '../components/demands/DemandCard';
import { useOrders } from '../hooks/useData';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

const TABS = [
  { id: 'listings', label: '📦 My Listings' },
  { id: 'orders',   label: '🛍 Orders'      },
  { id: 'demands',  label: '📋 My Demands'  },
  { id: 'settings', label: '⚙️ Settings'    },
];

export default function MyProfile() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('listings');
  const [myDemands, setMyDemands] = useState([]);
  const [demandsLoading, setDemandsLoading] = useState(false);

  // Load demands when tab is selected
  useEffect(() => {
    if (activeTab !== 'demands') return;
    setDemandsLoading(true);
    api.get('/demands/my')
      .then(({ data }) => setMyDemands(data.demands))
      .catch(() => toast.error('Failed to load demands'))
      .finally(() => setDemandsLoading(false));
  }, [activeTab]);

  if (!user) return null;

  return (
    <div>
      <ProfileHero
        user={user}
        isOwner={true}
        onAvatarUpdate={updateUser}
      />

      {/* Tab bar */}
      <div style={S.tabBar}>
        <div className="container" style={{ display: 'flex', gap: 0 }}>
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              style={{ ...S.tab, ...(activeTab === id ? S.tabActive : {}) }}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="page" style={{ paddingTop: 0 }}>
        <div className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
          {activeTab === 'listings' && <MyListingsTab userId={user._id} />}
          {activeTab === 'orders'   && <OrdersTab />}
          {activeTab === 'demands'  && (
            demandsLoading ? (
              <div className="loading-page" style={{ minHeight: 200 }}><div className="spinner" /></div>
            ) : myDemands.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <h3>No demands posted yet</h3>
                <p>Head to the Demand Board to post what you're looking for.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
                {myDemands.map((d) => (
                  <DemandCard
                    key={d._id}
                    demand={d}
                    onStatusChange={(id, status) =>
                      setMyDemands((prev) => prev.map((x) => x._id === id ? { ...x, status } : x))
                    }
                    onDelete={(id) => setMyDemands((prev) => prev.filter((x) => x._id !== id))}
                  />
                ))}
              </div>
            )
          )}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </div>
  );
}

const S = {
  tabBar: {
    background: '#FFF',
    borderBottom: '1px solid #E8E8F0',
    position: 'sticky', top: 56, zIndex: 80,
  },
  tab: {
    padding: '14px 18px', border: 'none',
    background: 'transparent', color: '#8B8DA0',
    fontSize: 13, fontWeight: 600, cursor: 'pointer',
    fontFamily: "'DM Sans',sans-serif",
    borderBottom: '2px solid transparent',
    transition: 'all .15s', whiteSpace: 'nowrap',
  },
  tabActive: { color: '#E8940F', borderBottomColor: '#F5A623' },
};
