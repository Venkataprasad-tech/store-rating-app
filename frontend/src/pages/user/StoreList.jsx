import { useEffect, useState } from 'react';
import API from '../../api/axios';
import './StoreList.css';

const StarSelector = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= (hovered || value) ? 'filled' : ''}`}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const StoreCard = ({ store, onRatingUpdate }) => {
  const [selectedRating, setSelectedRating] = useState(
    store.user_rating || 0
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const hasRated = store.user_rating !== null && store.user_rating !== undefined;

  const handleSubmit = async () => {
    if (!selectedRating) return;
    setLoading(true);
    setMessage('');
    try {
      if (hasRated) {
        await API.put('/ratings', {
          store_id: store.id,
          rating: selectedRating,
        });
        setMessage('Rating updated!');
      } else {
        await API.post('/ratings', {
          store_id: store.id,
          rating: selectedRating,
        });
        setMessage('Rating submitted!');
      }
      setIsError(false);
      onRatingUpdate();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to submit rating.');
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="store-card">
      <div>
        <h3>{store.name}</h3>
        <p className="store-address">{store.address || '—'}</p>
      </div>

      <div className="store-rating-info">
        <span className="avg-rating">
          ⭐ {store.average_rating ? store.average_rating : 'No ratings yet'}
        </span>
        <span className="user-rating-text">
          {hasRated
            ? <>Your rating: <span>{store.user_rating} ★</span></>
            : 'Not rated yet'}
        </span>
      </div>

      <div className="star-rating-row">
        <label>
          {hasRated ? 'Update your rating:' : 'Submit your rating:'}
        </label>
        <StarSelector
          value={selectedRating}
          onChange={setSelectedRating}
        />
        <button
          className={hasRated ? 'update-rating-btn' : 'submit-rating-btn'}
          onClick={handleSubmit}
          disabled={loading || !selectedRating}
        >
          {loading
            ? 'Saving...'
            : hasRated
            ? 'Update Rating'
            : 'Submit Rating'}
        </button>
        {message && (
          <span className={isError ? 'rating-error' : 'rating-success'}>
            {message}
          </span>
        )}
      </div>
    </div>
  );
};

const StoreList = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [error, setError] = useState('');

  const fetchStores = async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.name) params.append('name', filters.name);
      if (filters.address) params.append('address', filters.address);
      const res = await API.get(`/stores/user?${params.toString()}`);
      setStores(res.data.stores);
    } catch (err) {
      setError('Failed to load stores.');
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleSearch = () => fetchStores(search);

  const handleReset = () => {
    setSearch({ name: '', address: '' });
    fetchStores();
  };

  return (
    <div className="store-list-page">
      <h2>All Stores</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="search-row">
        <input
          placeholder="Search by store name"
          value={search.name}
          onChange={(e) => setSearch({ ...search, name: e.target.value })}
        />
        <input
          placeholder="Search by address"
          value={search.address}
          onChange={(e) => setSearch({ ...search, address: e.target.value })}
        />
        <button className="search-btn" onClick={handleSearch}>
          Search
        </button>
        <button className="reset-btn" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className="stores-grid">
        {stores.length === 0 ? (
          <div className="no-stores">No stores found.</div>
        ) : (
          stores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              onRatingUpdate={() => fetchStores(search)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default StoreList;