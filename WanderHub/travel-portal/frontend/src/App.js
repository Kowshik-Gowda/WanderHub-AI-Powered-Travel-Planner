import React, { useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import HomePage from './components/HomePage';
import TripPlanner from './components/TripPlanner';
import HotelBooking from './components/HotelBooking';
import TransportBooking from './components/TransportBooking';
import ChatbotWidget from './components/ChatbotWidget';
import Login from './components/Login';
import Register from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './components/Dashboard';
import useAuthStore from './store/authStore';

function App() {
  const { isAuthenticated, logout, fetchUser, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && !user) {
      fetchUser();
    }
  }, [isAuthenticated, user, fetchUser]);

  useEffect(() => {
    const handleAuthLogout = () => {
      logout();
    };

    window.addEventListener('auth:logout', handleAuthLogout);
    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  }, [logout]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="container py-3">
      <header className="d-flex justify-content-between align-items-center mb-4">
        <h1>Travel Portal</h1>
        <nav>
          <Link className="me-3" to="/">Home</Link>
          {isAuthenticated ? (
            <>
              <Link className="me-3" to="/trip-planner">Trip Planner</Link>
              <Link className="me-3" to="/hotel">Hotels</Link>
              <Link className="me-3" to="/transport">Transport</Link>
              <button onClick={handleLogout} className="btn btn-outline-danger">Logout</button>
            </>
          ) : (
            <>
              <Link className="me-3" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/trip-planner" element={
            <ProtectedRoute>
              <TripPlanner />
            </ProtectedRoute>
          } />
          <Route path="/hotel" element={
            <ProtectedRoute>
              <HotelBooking />
            </ProtectedRoute>
          } />

          <Route path="/transport" element={
            <ProtectedRoute>
              <TransportBooking />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>

      <footer className="mt-5 text-muted">&copy; {new Date().getFullYear()} Travel Portal</footer>

      {/* Floating Chatbot Widget - Only show when authenticated */}
      {isAuthenticated && <ChatbotWidget />}

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default App;
