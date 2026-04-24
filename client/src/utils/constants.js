export const CATEGORIES = [
  { label: 'Books & Notes', icon: '📚' },
  { label: 'Electronics',   icon: '💻' },
  { label: 'Furniture',     icon: '🪑' },
  { label: 'Gaming',        icon: '🎮' },
  { label: 'Vehicles',      icon: '🚲' },
  { label: 'Clothing',      icon: '👗' },
  { label: 'Lab Tools',     icon: '🔬' },
  { label: 'Sports',        icon: '⚽' },
  { label: 'Stationery',    icon: '✏️' },
  { label: 'Other',         icon: '📦' },
];

export const CONDITIONS = [
  'New', 'Used - Like New', 'Used - Good', 'Used - Fair',
];

export const COLLEGES = [
  'IIT Kanpur',
  'HBTU Kanpur',
  'CSJM University',
  'GLA University',
  'Amity University',
  'BBAU Lucknow',
  'Other',
  'Shri Ramswaroop Memorial College of Engineering and Management',
  'Babu Banarasi Das Goyal Institute of Technology',
];

export const LISTING_TYPES = [
  { value: 'sell', label: 'Sell' },
  { value: 'rent', label: 'Rent Out' },
  { value: 'both', label: 'Both' },
];

export const RENT_PERIODS = [
  { value: 'per day',   label: 'Per Day' },
  { value: 'per week',  label: 'Per Week' },
  { value: 'per month', label: 'Per Month' },
];

export const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt',  label: 'Oldest First' },
  { value: 'price',      label: 'Price: Low → High' },
  { value: '-price',     label: 'Price: High → Low' },
  { value: '-views',     label: 'Most Viewed' },
];

export const getCategoryIcon = (cat) =>
  CATEGORIES.find((c) => c.label === cat)?.icon ?? '📦';

export const formatPrice = (price, period) => {
  const formatted = `₹${Number(price).toLocaleString('en-IN')}`;
  return period ? `${formatted}/${period.replace('per ', '')}` : formatted;
};

export const timeAgo = (date) => {
  const diff = Date.now() - new Date(date);
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)   return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export const PRICE_RANGES = [
  { label: 'Under ₹500',   min: 0,    max: 500   },
  { label: '₹500 – ₹2k',  min: 500,  max: 2000  },
  { label: '₹2k – ₹10k',  min: 2000, max: 10000 },
  { label: 'Above ₹10k',  min: 10000, max: undefined },
];
