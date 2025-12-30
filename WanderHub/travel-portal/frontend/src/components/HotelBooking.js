import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import './HotelBooking.css';

export default function HotelBooking() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useState({
    location: location.state?.destination || '',
    checkIn: location.state?.checkIn || '',
    checkOut: location.state?.checkOut || '',
    guests: 1
  });
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('distance');

  useEffect(() => {
    if (location.state?.destination) {
      handleSearch(new Event('submit'));
    }
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.get('/api/bookings/hotels/search', {
        params: searchParams
      });
      setHotels(data.hotels || []);
      if (data.hotels && data.hotels.length > 0) {
        toast.success(`Found ${data.hotels.length} real hotels!`);
      } else {
        toast.info('No hotels found. Try a different location.');
      }
    } catch (error) {
      toast.error('Failed to search hotels');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const sortHotels = (hotelsToSort) => {
    const sorted = [...hotelsToSort];
    switch (sortBy) {
      case 'distance':
        return sorted.sort((a, b) => a.distance - b.distance);
      case 'price':
        return sorted.sort((a, b) => a.price - b.price);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      default:
        return sorted;
    }
  };

  const sortedHotels = sortHotels(hotels);

  const getStarRating = (rating) => {
    const stars = Math.round(rating);
    return '⭐'.repeat(stars);
  };

  return (
    <div className="hotel-booking-container">
      <div className="hotel-header">
        <h2>🏨 Hotel Booking - Compare Real Prices</h2>
        <p className="subtitle">Showing {hotels.length} real hotels from Google Places</p>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <div className="search-inputs">
          <div className="input-group">
            <label>Location</label>
            <input
              type="text"
              value={searchParams.location}
              onChange={(e) => setSearchParams({ ...searchParams, location: e.target.value })}
              placeholder="e.g., Mysore"
              required
            />
          </div>
          <div className="input-group">
            <label>Check-in</label>
            <input
              type="date"
              value={searchParams.checkIn}
              onChange={(e) => setSearchParams({ ...searchParams, checkIn: e.target.value })}
              required
            />
          </div>
          <div className="input-group">
            <label>Check-out</label>
            <input
              type="date"
              value={searchParams.checkOut}
              onChange={(e) => setSearchParams({ ...searchParams, checkOut: e.target.value })}
              required
            />
          </div>
          <div className="input-group">
            <label>Guests</label>
            <input
              type="number"
              value={searchParams.guests}
              onChange={(e) => setSearchParams({ ...searchParams, guests: e.target.value })}
              min="1"
              required
            />
          </div>
          <button type="submit" className="search-btn" disabled={loading}>
            {loading ? 'Searching...' : '🔍 Search Hotels'}
          </button>
        </div>
      </form>

      {hotels.length > 0 && (
        <div className="results-container">
          <div className="results-header">
            <div className="sort-controls">
              <label>Sort by:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="distance">Distance (Nearest First)</option>
                <option value="price">Price (Low to High)</option>
                <option value="rating">Rating (High to Low)</option>
              </select>
            </div>
          </div>

          <div className="hotels-grid">
            {sortedHotels.map((hotel, index) => (
              <div key={hotel.id} className="hotel-card">
                <div className="hotel-details">
                  <div className="hotel-info">
                    {index === 0 && sortBy === 'price' && (
                      <div className="badge-popular">🏆 Best Price!</div>
                    )}

                    <h3 className="hotel-name">{hotel.name}</h3>
                    <div className="hotel-stars">{getStarRating(hotel.rating)} Hotel</div>

                    <div className="hotel-meta">
                      <div className="rating-info">
                        <span className="rating-score">{hotel.rating.toFixed(1)}</span>
                        <span className="rating-text">
                          {hotel.rating >= 4.5 ? 'Excellent' : hotel.rating >= 4 ? 'Very Good' : 'Good'}
                        </span>
                        <span className="rating-count">({hotel.totalRatings} ratings)</span>
                      </div>
                    </div>

                    <div className="hotel-features">
                      {hotel.amenities && hotel.amenities.slice(0, 4).map((amenity, idx) => (
                        <span key={idx} className="feature-item">✓ {amenity}</span>
                      ))}
                    </div>

                    <div className="hotel-location">
                      📍 {hotel.location} • {hotel.distance} km from city centre
                    </div>
                  </div>

                  <div className="hotel-pricing">
                    {hotel.pricing && hotel.pricing.length > 0 && (
                      <>
                        <div className="price-badge">
                          <span className="price-label">Lowest Price</span>
                          <div className="price-main">
                            <span className="currency">₹</span>
                            <span className="amount">{hotel.pricing[0].price}</span>
                          </div>
                          <span className="price-period">Per night</span>
                        </div>

                        <div className="booking-options">
                          <div className="primary-booking">
                            <div className="booking-site-info">
                              <span className="site-logo">{hotel.pricing[0].logo}</span>
                              <span className="site-name">{hotel.pricing[0].source}</span>
                              <span className="lowest-badge">LOWEST</span>
                            </div>
                            <a
                              href={hotel.pricing[0].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="view-deal-btn"
                            >
                              View Deal →
                            </a>
                          </div>

                          {hotel.pricing.length > 1 && (
                            <div className="more-prices">
                              <details>
                                <summary>
                                  View all {hotel.pricing.length} prices
                                </summary>
                                <div className="price-list">
                                  {hotel.pricing.slice(1).map((priceInfo, idx) => (
                                    <div key={idx} className="price-option">
                                      <div className="price-option-site">
                                        <span>{priceInfo.logo}</span>
                                        <span>{priceInfo.source}</span>
                                      </div>
                                      <div className="price-option-amount">
                                        ₹{priceInfo.price}
                                      </div>
                                      <a
                                        href={priceInfo.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="price-option-link"
                                      >
                                        View Deal
                                      </a>
                                    </div>
                                  ))}
                                </div>
                              </details>
                            </div>
                          )}
                        </div>

                        <div className="savings-info">
                          💰 Save ₹{hotel.averagePrice - hotel.price} vs average
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && hotels.length === 0 && (
        <div className="no-results">
          <h3>No hotels found</h3>
          <p>Try searching for hotels in a different location or adjust your dates.</p>
        </div>
      )}
    </div>
  );
}
