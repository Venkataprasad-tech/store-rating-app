import { useEffect, useState } from 'react';
import API from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import './ManageUsers.css';
import './ManageStores.css';

const ManageStores = () => {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [error, setError] = useState('');

  const fetchStores = async (appliedFilters = {}) => {
    try {
      const params = new URLSearchParams();
      Object.entries(appliedFilters).forEach(([key, val]) => {
        if (val) params.append(key, val);
      });
      const res = await API.get(`/stores?${params.toString()}`);
      setStores(res.data.stores);
    } catch (err) {
      setError('Failed to load stores.');
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleApplyFilters = () => fetchStores(filters);

  const handleReset = () => {
    setFilters({ name: '', address: '' });
    fetchStores();
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'average_rating', label: 'Rating', sortable: true,
      render: (row) => (
        <span className="rating-badge">
          {row.average_rating ? `⭐ ${row.average_rating}` : 'No ratings'}
        </span>
      )
    }
  ];

  return (
    <div className="manage-page">
      <h2>Manage Stores</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters-row">
        <input
          name="name"
          placeholder="Search by store name"
          value={filters.name}
          onChange={handleFilterChange}
        />
        <input
          name="address"
          placeholder="Search by address"
          value={filters.address}
          onChange={handleFilterChange}
        />
        <button className="filter-btn" onClick={handleApplyFilters}>
          Apply
        </button>
        <button className="reset-btn" onClick={handleReset}>
          Reset
        </button>
      </div>

      <SortableTable columns={columns} data={stores} />
    </div>
  );
};

export default ManageStores;