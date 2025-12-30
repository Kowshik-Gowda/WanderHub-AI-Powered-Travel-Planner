import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPlane, FaHotel, FaMapMarkedAlt, FaRobot, FaGlobeAmericas, FaStar, FaHistory, FaSuitcase, FaCode, FaUsers, FaImage } from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import api from '../utils/api';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [bookings, setBookings] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAllItineraries, setShowAllItineraries] = useState(false);

  useEffect(() => {
    // Create floating particles
    const createParticles = () => {
      const particleCount = 20;
      const container = document.body;

      for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        container.appendChild(particle);
      }
    };

    createParticles();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserData();
    }
  }, [isAuthenticated]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const [bookingsRes, itinerariesRes] = await Promise.all([
        api.get('/api/bookings/history'),
        api.get('/api/saved')
      ]);
      setBookings(bookingsRes.data || []);
      setItineraries(itinerariesRes.data || []);
    } catch (error) {
      console.error('Failed to fetch user data', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isAuthenticated) {
    return (
      <div className="homepage container-fluid px-4">
        {/* Welcome Section */}
        <section className="welcome-section py-5 animate-fade-in">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="display-4 fw-bold mb-3">
                Welcome back, <span className="text-warning">{user?.name || 'Traveler'}</span>! 🌍
              </h1>
              <p className="lead text-secondary">
                Ready to plan your next adventure? Your journey starts here.
              </p>
              <div className="d-flex gap-3 mt-4">
                <Link to="/trip-planner" className="btn btn-primary btn-lg hover-lift">
                  <FaMapMarkedAlt className="me-2" /> Plan New Trip
                </Link>
                <Link to="/hotel" className="btn btn-info btn-lg hover-lift text-white">
                  <FaHotel className="me-2" /> Book Hotels
                </Link>
                <Link to="/transport" className="btn btn-success btn-lg hover-lift">
                  <FaPlane className="me-2" /> Book Transport
                </Link>
              </div>
            </div>
            <div className="col-md-4 text-center d-none d-md-block">
              <img
                src="https://images.unsplash.com/photo-1548013146-72479768bada?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                alt="Architecture"
                className="img-fluid floating-img"
                style={{ maxHeight: '350px', borderRadius: '20px', objectFit: 'cover', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))' }}
              />
            </div>
          </div>
        </section>

        {/* Dashboard Grid */}
        <div className="row g-4 mb-5">
          {/* Recent Bookings */}
          <div className="col-lg-6">
            <div className="card glass-card h-100 border-0 shadow-lg animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="card-header bg-transparent border-0 d-flex justify-content-between align-items-center">
                <h3 className="h4 mb-0"><FaHistory className="me-2 text-info" /> Recent Bookings</h3>
                <span className="badge bg-info">{bookings.length} Total</span>
              </div>
              <div className="card-body">
                {bookings.length > 0 ? (
                  <div className="list-group list-group-flush bg-transparent">
                    {bookings.slice(0, 3).map((booking) => (
                      <div key={booking._id} className="list-group-item bg-transparent border-bottom py-3">
                        <div className="d-flex w-100 justify-content-between">
                          <h5 className="mb-1 fw-bold">
                            {booking.type === 'hotel' ? '🏨 Hotel Booking' : '✈️ Transport Booking'}
                          </h5>
                          <small className="text-muted">{formatDate(booking.bookingDate)}</small>
                        </div>
                        <p className="mb-1 text-muted">
                          {booking.details.name || booking.details.hotelName || booking.details.operator || booking.details.airline || 'Details unavailable'}
                        </p>
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <span className={`badge bg-${booking.status === 'confirmed' ? 'success' : 'warning'}`}>
                            {booking.status.toUpperCase()}
                          </span>
                          <span className="fw-bold text-warning">₹{booking.amount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted">
                    <p>No bookings yet. Start your journey!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Saved Itineraries */}
          <div className="col-lg-6">
            <div className="card glass-card h-100 border-0 shadow-lg animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="card-header bg-transparent border-0 d-flex justify-content-between align-items-center">
                <h3 className="h4 mb-0"><FaSuitcase className="me-2 text-warning" /> Saved Itineraries</h3>
                <span className="badge bg-warning text-dark">{itineraries.length} Total</span>
              </div>
              <div className="card-body">
                {itineraries.length > 0 ? (
                  <>
                    <div className="list-group list-group-flush bg-transparent">
                      {(showAllItineraries ? itineraries : itineraries.slice(0, 3)).map((trip) => (
                        <div key={trip._id} className="list-group-item bg-transparent border-bottom py-3">
                          <div className="d-flex w-100 justify-content-between">
                            <h5 className="mb-1 fw-bold">🗺️ {trip.name}</h5>
                            <small className="text-muted">{formatDate(trip.createdAt)}</small>
                          </div>
                          <div className="d-flex justify-content-between align-items-center mt-2">
                            <p className="mb-0 text-muted">
                              {trip.data.days} Days • {trip.data.budget || 'Moderate'} Budget
                            </p>
                            <button
                              className="btn btn-sm btn-primary fw-bold text-white shadow-sm rounded-pill px-3"
                              onClick={() => navigate('/trip-planner', { state: { savedTrip: trip.data } })}
                            >
                              View Details ➜
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {itineraries.length > 3 && (
                      <div className="text-center mt-3">
                        <button
                          className="btn btn-outline-warning btn-sm"
                          onClick={() => setShowAllItineraries(!showAllItineraries)}
                        >
                          {showAllItineraries ? '▲ Show Less' : `▼ View All (${itineraries.length} trips)`}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-4 text-muted">
                    <p>No saved trips. Use the AI Trip Planner!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Project Info Section - With Images/Gifs */}
        <section className="project-info mb-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="mb-4 border-bottom pb-2">About VoyageAI</h2>
          <div className="row g-4">
            <div className="col-md-6">
              <div className="card glass-card h-100 overflow-hidden border-0">
                <img
                  src="https://images.unsplash.com/photo-1564507592333-c60657eea523?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Taj Mahal"
                  className="card-img-top"
                  style={{ height: '250px', objectFit: 'cover', width: '100%' }}
                />
                <div className="card-body">
                  <h4 className="card-title fw-bold"><FaGlobeAmericas className="me-2 text-info" /> Rediscover Travel</h4>
                  <p className="card-text">
                    VoyageAI uses advanced AI to craft personalized travel experiences.
                    From hidden gems to popular landmarks, we help you discover the world your way.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card glass-card h-100 overflow-hidden border-0">
                <img
                  src="https://images.unsplash.com/photo-1609920658906-8223bd289001?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Mysore Palace"
                  className="card-img-top"
                  style={{ height: '250px', objectFit: 'cover', width: '100%' }}
                />
                <div className="card-body">
                  <h4 className="card-title fw-bold"><FaCode className="me-2 text-warning" /> Built for Future</h4>
                  <p className="card-text">
                    Powered by the latest MERN stack and Generative AI (Llama 3, OpenAI).
                    Seamlessly integrated with real-time mapping and weather data.
                  </p>
                </div>
              </div>
            </div>
          </div>


        </section>
      </div>
    );
  }

  // Non-authenticated Guest View (Original Landing Page)
  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section animate-fade-in">
        <div className="hero-content">
          <div className="hero-icon">
            <FaGlobeAmericas className="globe-icon" />
          </div>
          <h1 className="hero-title">
            Welcome to <span className="brand-name">VoyageAI</span>
          </h1>
          <p className="hero-subtitle">
            Your AI-Powered Travel Companion for Unforgettable Journeys
          </p>
          <p className="hero-description">
            Plan trips, discover destinations, book hotels and transport,
            and chat with our intelligent AI assistant - all in one place.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg hero-btn">
              <FaPlane className="me-2" />
              Start Your Journey
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg hero-btn">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Explore Amazing Features</h2>
        <div className="features-grid">
          <div className="feature-card glass-card hover-lift animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="feature-icon-wrapper">
              <FaMapMarkedAlt className="feature-icon" />
            </div>
            <h3 className="feature-title">AI Trip Planner</h3>
            <p className="feature-description">
              Let our AI create personalized itineraries based on your preferences,
              budget, and travel style. Get day-by-day plans with activities,
              restaurants, and attractions.
            </p>
            <div className="feature-badge">
              <FaStar className="me-1" /> AI-Powered
            </div>
          </div>

          <div className="feature-card glass-card hover-lift animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="feature-icon-wrapper">
              <FaHotel className="feature-icon" />
            </div>
            <h3 className="feature-title">Hotel Booking</h3>
            <p className="feature-description">
              Find and book the perfect accommodation for your trip.
              Browse through curated hotels with detailed information,
              photos, and competitive prices.
            </p>
            <div className="feature-badge">
              <FaStar className="me-1" /> Best Deals
            </div>
          </div>

          <div className="feature-card glass-card hover-lift animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="feature-icon-wrapper">
              <FaPlane className="feature-icon" />
            </div>
            <h3 className="feature-title">Transport Options</h3>
            <p className="feature-description">
              Book flights, trains, and other transportation seamlessly.
              Compare prices and schedules to find the best options for
              your journey.
            </p>
            <div className="feature-badge">
              <FaStar className="me-1" /> Convenient
            </div>
          </div>

          <div className="feature-card glass-card hover-lift animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="feature-icon-wrapper">
              <FaRobot className="feature-icon" />
            </div>
            <h3 className="feature-title">AI Travel Assistant</h3>
            <p className="feature-description">
              Chat with our intelligent AI assistant 24/7. Get instant answers
              to your travel questions, recommendations, and personalized
              suggestions.
            </p>
            <div className="feature-badge">
              <FaStar className="me-1" /> 24/7 Support
            </div>
          </div>
        </div>
      </section>

      {/* Project Gallery - New Section for Guests too */}
      <section className="gallery-section my-5 animate-fade-in">
        <h2 className="section-title text-center mb-5">Experience the Journey</h2>
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card glass-card border-0 h-100 hover-lift">
                <img src="https://images.unsplash.com/photo-1627894483216-2138af692e32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" className="card-img-top" style={{ height: '250px', objectFit: 'cover' }} alt="Varanasi" />
                <div className="card-footer bg-transparent border-0 text-center fw-bold">Varanasi (Ghats)</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card glass-card border-0 h-100 hover-lift">
                <img src="https://images.unsplash.com/photo-1477587458883-47145ed94245?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" className="card-img-top" style={{ height: '250px', objectFit: 'cover' }} alt="Jaipur" />
                <div className="card-footer bg-transparent border-0 text-center fw-bold">Jaipur</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card glass-card border-0 h-100 hover-lift">
                <img src="https://images.unsplash.com/photo-1567157577867-05ccb1388e66?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" className="card-img-top" style={{ height: '250px', objectFit: 'cover' }} alt="Mumbai" />
                <div className="card-footer bg-transparent border-0 text-center fw-bold">Mumbai (Gateway of India)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section glass-card">
        <h2 className="cta-title">Ready to Start Your Adventure?</h2>
        <p className="cta-description">
          Join thousands of travelers who trust VoyageAI for their journey planning
        </p>
        <Link to="/register" className="btn btn-primary btn-lg cta-btn">
          Get Started Now
        </Link>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stat-item animate-fade-in-up">
          <div className="stat-number">10K+</div>
          <div className="stat-label">Happy Travelers</div>
        </div>
        <div className="stat-item animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-number">50K+</div>
          <div className="stat-label">Trips Planned</div>
        </div>
        <div className="stat-item animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="stat-number">200+</div>
          <div className="stat-label">Destinations</div>
        </div>
        <div className="stat-item animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="stat-number">24/7</div>
          <div className="stat-label">AI Support</div>
        </div>
      </section>
    </div>
  );
}
