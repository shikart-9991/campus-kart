import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProfileHero from '../components/profile/ProfileHero';
import ListingGrid from '../components/listings/ListingGrid';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { id } = useParams();
  const [profileUser, setProfileUser] = useState(null);
  const [listings, setListings]       = useState([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/listings/user/${id}`),
    ])
      .then(([listData]) => {
        setListings(listData.data.listings);
        // Derive user from first listing's seller field
        if (listData.data.listings.length > 0) {
          setProfileUser(listData.data.listings[0].seller);
        }
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="loading-page"><div className="spinner" /></div>;
  }

  if (!profileUser && listings.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state" style={{ paddingTop: 80 }}>
            <div className="empty-state-icon">👤</div>
            <h3>User not found</h3>
            <Link to="/browse" className="btn btn-navy" style={{ marginTop: 16 }}>Back to Browse</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {profileUser && (
        <ProfileHero user={profileUser} isOwner={false} />
      )}

      <div className="page" style={{ paddingTop: 0 }}>
        <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
          <div className="sec-head">
            <h2 className="sec-title">
              {profileUser ? `${profileUser.firstName}'s Listings` : 'Listings'}
            </h2>
            <span style={{ fontSize: 13, color: '#8B8DA0' }}>
              {listings.filter((l) => l.status === 'active').length} active
            </span>
          </div>
          <ListingGrid
            listings={listings.filter((l) => l.status === 'active')}
            loading={false}
            cols={3}
            emptyIcon="📦"
            emptyTitle="No active listings"
            emptyMsg="This seller has no active listings right now."
          />
        </div>
      </div>
    </div>
  );
}
