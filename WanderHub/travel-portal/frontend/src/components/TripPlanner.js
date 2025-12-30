import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';

import './TripPlanner.css';
import { FaMapMarkedAlt, FaPlane, FaHotel, FaCalendarAlt, FaMoneyBillWave, FaUtensils, FaCamera } from 'react-icons/fa';

export default function TripPlanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    preferences: '',
    dietaryPreference: 'both'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location.state?.savedTrip) {
      setResult(location.state.savedTrip);
      // Pre-fill form if data is available
      if (location.state.savedTrip.searchParams) {
        setForm(prev => ({ ...prev, ...location.state.savedTrip.searchParams }));
      }
      setTimeout(() => {
        document.getElementById('itinerary-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    }
  }, [location.state]);

  // Helper function to calculate the date for each day
  const getDateForDay = (dayNumber) => {
    // Check multiple sources for start date
    const startDateStr = form.startDate || result?.searchParams?.startDate || result?.startDate;

    if (!startDateStr) return '';

    const startDate = new Date(startDateStr);
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + (dayNumber - 1));

    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return currentDate.toLocaleDateString('en-US', options);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/generate-itinerary', form);
      setResult(res.data);
      // Scroll to results
      setTimeout(() => {
        document.getElementById('itinerary-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate trip. Please try again.');
      setResult({ error: 'Failed to fetch planning results. Check server logs.' });
    } finally {
      setLoading(false);
    }
  };



  const handleBookHotel = () => navigate('/hotel', { state: { destination: result?.destination } });
  const handleBookTransport = () => navigate('/transport', {
    state: { origin: result?.origin, destination: result?.destination, date: result?.startDate }
  });

  const handleSaveTrip = async () => {
    if (!result) return;
    try {
      await api.post('/api/save', {
        name: `Trip to ${result.destination}`,
        data: {
          ...result,
          searchParams: form // Save the form data including startDate
        }
      });
      toast.success('Trip saved successfully!');
    } catch (error) {
      console.error('Save error details:', error);
      const errorMessage = error.response?.data?.message || 'Failed to save trip';
      toast.error(errorMessage);
    }
  };

  const handleDownloadItinerary = () => {
    if (!result || !result.itinerary) return;

    const itinerary = result.itinerary;
    const startDateStr = form.startDate || result?.searchParams?.startDate || result?.startDate;

    // Build the formatted text content
    let content = `
╔════════════════════════════════════════════════════════════════╗
║                    TRAVEL ITINERARY                            ║
║                     VoyageAI Travel Portal                     ║
╚════════════════════════════════════════════════════════════════╝

TRIP DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Destination:        ${result.destination}
Origin:             ${result.origin || 'Not specified'}
Duration:           ${result.days} Days
Start Date:         ${startDateStr || 'Not specified'}
End Date:           ${result.endDate || 'Not specified'}
Budget:             ${result.budget || 'Not specified'}
Total Cost:         ${itinerary.totalEstimatedCost || 'N/A'}
Generated:          ${new Date().toLocaleString()}

OVERVIEW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${itinerary.overview || 'No overview available'}

`;

    // Add daily itinerary
    if (itinerary.days && itinerary.days.length > 0) {
      content += `\nDAILY ITINERARY\n${'═'.repeat(64)}\n\n`;

      itinerary.days.forEach((day, index) => {
        const dayDate = getDateForDay(day.day);
        content += `DAY ${day.day}${dayDate ? ` - ${dayDate}` : ''}\n`;
        content += `${day.title}\n`;

        // Weather info
        if (day.weather) {
          content += `Weather: ${day.weather.tempMax}°C / ${day.weather.tempMin}°C`;
          if (day.weather.description) content += ` • ${day.weather.description}`;
          content += `\n`;
        }

        content += `Daily Cost: ${day.dailyCost || 'N/A'}\n`;
        content += `${'-'.repeat(64)}\n\n`;

        // Activities
        if (day.activities && day.activities.length > 0) {
          content += `ACTIVITIES:\n`;
          day.activities.forEach(activity => {
            content += `  ${activity.time} - ${activity.activity}\n`;
            if (activity.description) content += `    ${activity.description}\n`;
            content += `    Duration: ${activity.duration} | Cost: ${activity.cost}\n`;
            if (activity.tips) content += `    💡 Tip: ${activity.tips}\n`;
            content += `\n`;
          });
        }

        // Meals
        if (day.meals) {
          content += `MEALS:\n`;
          if (day.meals.breakfast) content += `  🍳 Breakfast: ${day.meals.breakfast}\n`;
          if (day.meals.lunch) content += `  🥪 Lunch: ${day.meals.lunch}\n`;
          if (day.meals.dinner) content += `  🍝 Dinner: ${day.meals.dinner}\n`;
        }

        content += `\n${'═'.repeat(64)}\n\n`;
      });
    }

    // Packing list
    if (itinerary.packingList && itinerary.packingList.length > 0) {
      content += `\nPACKING LIST\n${'━'.repeat(64)}\n`;
      itinerary.packingList.forEach(item => {
        content += `  ☐ ${item}\n`;
      });
      content += `\n`;
    }

    // Travel tips
    if (itinerary.travelTips && itinerary.travelTips.length > 0) {
      content += `\nTRAVEL TIPS\n${'━'.repeat(64)}\n`;
      itinerary.travelTips.forEach(tip => {
        content += `  💡 ${tip}\n`;
      });
      content += `\n`;
    }

    content += `\n${'═'.repeat(64)}\n`;
    content += `Generated by VoyageAI Travel Portal\n`;
    content += `${new Date().toLocaleString()}\n`;
    content += `${'═'.repeat(64)}\n`;

    // Create and download the file
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VoyageAI_Itinerary_${result.destination.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('Itinerary downloaded successfully!');
  };

  const renderItinerary = () => {
    if (!result) return null;
    if (result.error) return <div className="alert alert-danger mt-4">{result.error}</div>;

    const itinerary = result.itinerary || {};

    return (
      <div id="itinerary-results" className="results-container animate-fade-in-up">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
          <div>
            <h2 className="planner-title mb-0">Your Journey to {itinerary.destination || result.destination}</h2>
            <p className="text-muted">{result.days} Days • {result.origin ? `From ${result.origin}` : 'Custom Trip'}</p>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <button className="btn btn-outline-primary" onClick={handleSaveTrip}>💾 Save</button>
            <button className="btn btn-success" onClick={handleDownloadItinerary}>📥 Download Itinerary</button>
            <button className="btn btn-primary" onClick={handleBookHotel}>🏨 Book Hotels</button>
            <button className="btn btn-info text-white" onClick={handleBookTransport}>✈️ Transport</button>
          </div>
        </div>

        {/* Trip Overview Cards */}
        <div className="row g-4 mb-5">
          <div className="col-md-3">
            <div className="p-3 bg-light rounded-4 border text-center h-100">
              <div className="h1 mb-2">💰</div>
              <h6 className="text-muted">Total Cost</h6>
              <h4 className="fw-bold text-success">{itinerary.totalEstimatedCost}</h4>
            </div>
          </div>
          <div className="col-md-9">
            <div className="p-3 bg-light rounded-4 border h-100 d-flex align-items-center">
              <div>
                <h6 className="fw-bold mb-2">✨ Trip Overview</h6>
                <p className="mb-0 text-muted">{itinerary.overview}</p>
              </div>
            </div>
          </div>
        </div>



        {/* Daily Itinerary */}
        <div className="timeline-section">
          <h4 className="fw-bold mb-4">📅 Daily Plan</h4>
          {itinerary.days && itinerary.days.map((day, idx) => (
            <div key={idx} className="day-card bg-white">
              <div className="day-header d-flex justify-content-between align-items-center">
                <div className="flex-grow-1">
                  <span className="fw-bold">Day {day.day}</span>
                  {getDateForDay(day.day) && <span className="text-muted ms-2">({getDateForDay(day.day)})</span>}
                  <span className="ms-2">: {day.title}</span>
                </div>
                <div className="d-flex gap-2 align-items-center">
                  {day.weather && (
                    <span className="badge bg-info text-white">
                      🌡️ {day.weather.tempMax}°C / {day.weather.tempMin}°C
                      {day.weather.description && ` • ${day.weather.description}`}
                    </span>
                  )}
                  {day.dailyCost && <span className="badge bg-light text-dark border">{day.dailyCost}</span>}
                </div>
              </div>
              <div className="p-4">
                {/* Activities */}
                {day.activities && day.activities.map((activity, actIdx) => (
                  <div key={actIdx} className="activity-item">
                    <div className="d-flex align-items-center mb-2">
                      <span className="badge bg-primary me-2">{activity.time}</span>
                      <h6 className="fw-bold mb-0">{activity.activity}</h6>
                    </div>
                    <p className="text-muted small mb-2">{activity.description}</p>
                    <div className="d-flex gap-3 text-muted small">
                      <span>⏱️ {activity.duration}</span>
                      <span>💰 {activity.cost}</span>
                      {activity.tips && <span className="text-warning">💡 {activity.tips}</span>}
                    </div>
                  </div>
                ))}

                {/* Meals */}
                {day.meals && (
                  <div className="mt-4 p-3 bg-light rounded-3">
                    <h6 className="fw-bold mb-3">🍽️ Recommended Meals</h6>
                    <div className="row g-2">
                      {day.meals.breakfast && <div className="col-md-4"><small>🍳 <b>Breakfast:</b> {day.meals.breakfast}</small></div>}
                      {day.meals.lunch && <div className="col-md-4"><small>🥪 <b>Lunch:</b> {day.meals.lunch}</small></div>}
                      {day.meals.dinner && <div className="col-md-4"><small>🍝 <b>Dinner:</b> {day.meals.dinner}</small></div>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="container py-4">
      <div className="trip-planner-container">
        {/* Left Side: Form */}
        <div className="planner-form-section">
          <h1 className="planner-title">Plan Your Dream Trip</h1>
          <p className="planner-subtitle">Let AI craft your perfect itinerary in seconds. 🌍✨</p>

          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">📍 From</label>
                <input name="origin" value={form.origin} onChange={handleChange} className="form-control" placeholder="City (Optional)" />
              </div>
              <div className="col-md-6">
                <label className="form-label">🎯 To</label>
                <input name="destination" value={form.destination} onChange={handleChange} className="form-control" placeholder="Dream Destination" required />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">📅 Start Date</label>
                <input type="date" name="startDate" value={form.startDate} onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-6">
                <label className="form-label">📅 End Date</label>
                <input type="date" name="endDate" value={form.endDate} onChange={handleChange} className="form-control" />
              </div>
            </div>

            <div className="mb-3 position-relative">
              <label className="form-label">💰 Budget per person (INR)</label>
              <div className="position-relative">
                <span className="position-absolute start-0 top-50 translate-middle-y ps-3 text-muted fw-bold">₹</span>
                <input
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  className="form-control ps-5"
                  placeholder="e.g. 5000"
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">✨ Interests</label>
              <input name="preferences" value={form.preferences} onChange={handleChange} className="form-control" placeholder="Beaches, History, Nightlife..." />
            </div>

            <div className="mb-4">
              <label className="form-label">🍽️ Dietary Preference</label>
              <select name="dietaryPreference" value={form.dietaryPreference} onChange={handleChange} className="form-select form-control">
                <option value="both">All Food Types</option>
                <option value="veg">Vegetarian Only 🥗</option>
                <option value="non-veg">Non-Vegetarian Preferred 🍗</option>
              </select>
            </div>

            <button className="btn btn-primary plan-btn" disabled={loading}>
              {loading ? (
                <span><span className="spinner-border spinner-border-sm me-2"></span>Crafting Itinerary...</span>
              ) : (
                <span>🪄 Generate Plan</span>
              )}
            </button>
          </form>
        </div>

        {/* Right Side: Visuals */}
        <div className="planner-visual-section d-none d-lg-flex">
          <div className="visual-content">
            <FaMapMarkedAlt className="floating-icon" />
            <h2 className="fw-bold mb-3">Ready to Explore?</h2>
            <p className="lead">"Travel is the only thing you buy that makes you richer."</p>
            <div className="mt-4 d-flex gap-3 justify-content-center">
              <div className="badge bg-white text-primary p-2">AI Powered</div>
              <div className="badge bg-white text-primary p-2">Instantly Bookable</div>
            </div>
          </div>
        </div>
      </div>

      {renderItinerary()}
    </div>
  );
}
