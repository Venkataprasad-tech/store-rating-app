import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AddStore from './pages/admin/AddStore';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageStores from './pages/admin/ManageStores';
import AddUser from './pages/admin/AddUser';

// User pages
import StoreList from './pages/user/StoreList';
import UserUpdatePassword from './pages/user/UpdatePassword';

// Owner pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerUpdatePassword from './pages/owner/UpdatePassword';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Root redirect based on role */}
        <Route
          path="/"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : user.role === 'admin' ? (
              <Navigate to="/admin/dashboard" replace />
            ) : user.role === 'user' ? (
              <Navigate to="/user/stores" replace />
            ) : (
              <Navigate to="/owner/dashboard" replace />
            )
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stores"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageStores />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add-user"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AddUser />
            </ProtectedRoute>
          }
        />


        <Route
          path="/admin/add-store"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AddStore />
            </ProtectedRoute>
          }
        />

        {/* User routes */}
        <Route
          path="/user/stores"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <StoreList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/update-password"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserUpdatePassword />
            </ProtectedRoute>
          }
        />

        {/* Owner routes */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/update-password"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerUpdatePassword />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default AppRoutes;