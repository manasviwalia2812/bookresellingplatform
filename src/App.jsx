import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './components/AuthLayout';
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import SellPage from './pages/SellPage';
import MyBooksPage from './pages/MyBooksPage';
import VendorsPage from './pages/VendorsPage';
import ProfilePage from './pages/ProfilePage';
// 1. Import the new dashboard
import VendorDashboard from './pages/VendorDashboard';

function App() {
  return (
    <Routes>
      {/* Auth Routes (Login, Signup) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      
      {/* Main App Routes (Protected) */}
      <Route element={<ProtectedRoute />}>
        {/* Pages with the main BottomNav */}
        <Route element={<MainLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/vendors" element={<VendorsPage />} />
          <Route path="/my-books" element={<MyBooksPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        
        {/* 2. Add the new Vendor Dashboard route */}
        {/* This page does NOT have the main BottomNav */}
        <Route path="/vendor-dashboard" element={<VendorDashboard />} />
      </Route>
      
      {/* Default redirect to login */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;