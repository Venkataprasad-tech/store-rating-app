import { useEffect, useState } from 'react';
import API from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import './OwnerDashboard.css';

const OwnerDashboard = () => {
  const [storeData, setStoreData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storeRes = await API.get('/stores/my-store');
        setStoreData(storeRes.data.store);

        const ratingsRes = await API.get('/ratings/my-store');
        setRatings(ratingsRes.data.ratings);
        setAverageRating(ratingsRes.data.average_rating);
        setTotalRatings(ratingsRes.data.total_ratings);
      } catch (err) {
        setError('Failed to load store data.');
      }
    };

    fetchData();
  }, []);

  const renderStars = (rating) => {
    const filled = Math.round(rating);
    return '★'.repeat(filled) + '☆'.repeat(5 - filled);
  };

  const columns = [
    { key: 'name', label: 'User Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => (
        <span style={{ color: '#f5a623', fontWeight: '600', fontSize: '15px' }}>
          {'★'.repeat(row.rating)}{'☆'.repeat(5 - row.rating)}
          <span style={{ color: '#555', fontSize: '12px', marginLeft: '6px' }}>
            ({row.rating}/5)
          </span>
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Rated On',
      sortable: true,
      render: (row) =>
        new Date(row.created_at).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    },
  ];

  return (
    <div className="owner-dashboard-page">
      <h2>My Store Dashboard</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {!storeData ? (
        <p>Loading store details...</p>
      ) : (
        <>
          <div className="owner-store-info">
            <div>
              <h3>{storeData.name}</h3>
              <p>{storeData.email}</p>
              <p>{storeData.address || '—'}</p>
            </div>
            <div className="avg-rating-box">
              <div className="rating-number">
                {averageRating || '—'}
              </div>
              <div className="rating-stars">
                {averageRating ? renderStars(averageRating) : '☆☆☆☆☆'}
              </div>
              <div className="rating-label">Average Rating</div>
            </div>
          </div>

          <div className="ratings-section">
            <h3>User Ratings</h3>
            <p className="total-ratings-text">
              Total ratings received: <span>{totalRatings}</span>
            </p>
            <SortableTable columns={columns} data={ratings} />
          </div>
        </>
      )}
    </div>
  );
};

export default OwnerDashboard;