import { useEffect, useState } from 'react';
import API from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import './ManageUsers.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    name: '', email: '', address: '', role: ''
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState('');

  const fetchUsers = async (appliedFilters = {}) => {
    try {
      const params = new URLSearchParams();
      Object.entries(appliedFilters).forEach(([key, val]) => {
        if (val) params.append(key, val);
      });
      const res = await API.get(`/users?${params.toString()}`);
      setUsers(res.data.users);
    } catch (err) {
      setError('Failed to load users.');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleApplyFilters = () => {
    fetchUsers(filters);
  };

  const handleReset = () => {
    setFilters({ name: '', email: '', address: '', role: '' });
    fetchUsers();
  };

  const handleViewUser = async (id) => {
    try {
      const res = await API.get(`/users/${id}`);
      setSelectedUser(res.data.user);
    } catch (err) {
      setError('Failed to load user details.');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'role', label: 'Role', sortable: true,
      render: (row) => (
        <span className={`role-badge ${row.role}`}>{row.role}</span>
      )
    },
    {
      key: 'actions', label: 'Actions', sortable: false,
      render: (row) => (
        <button className="view-btn" onClick={() => handleViewUser(row.id)}>
          View
        </button>
      )
    }
  ];

  return (
    <div className="manage-page">
      <h2>Manage Users</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters-row">
        <input
          name="name"
          placeholder="Search by name"
          value={filters.name}
          onChange={handleFilterChange}
        />
        <input
          name="email"
          placeholder="Search by email"
          value={filters.email}
          onChange={handleFilterChange}
        />
        <input
          name="address"
          placeholder="Search by address"
          value={filters.address}
          onChange={handleFilterChange}
        />
        <select
          name="role"
          value={filters.role}
          onChange={handleFilterChange}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
        <button className="filter-btn" onClick={handleApplyFilters}>
          Apply
        </button>
        <button className="reset-btn" onClick={handleReset}>
          Reset
        </button>
      </div>

      <SortableTable columns={columns} data={users} />

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>User Details</h3>
            <div className="modal-row">
              <span>Name</span>
              <span>{selectedUser.name}</span>
            </div>
            <div className="modal-row">
              <span>Email</span>
              <span>{selectedUser.email}</span>
            </div>
            <div className="modal-row">
              <span>Address</span>
              <span>{selectedUser.address || '—'}</span>
            </div>
            <div className="modal-row">
              <span>Role</span>
              <span className={`role-badge ${selectedUser.role}`}>
                {selectedUser.role}
              </span>
            </div>
            {selectedUser.role === 'owner' && (
              <div className="modal-row">
                <span>Store Rating</span>
                <span>
                  {selectedUser.store_rating
                    ? `⭐ ${selectedUser.store_rating}`
                    : 'No ratings yet'}
                </span>
              </div>
            )}
            <button
              className="modal-close-btn"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;