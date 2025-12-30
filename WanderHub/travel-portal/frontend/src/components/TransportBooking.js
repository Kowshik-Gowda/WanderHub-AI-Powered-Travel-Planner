import React, { useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import PaymentForm from './PaymentForm';

export default function TransportBooking() {
  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    date: '',
    passengers: 1
  });

  const [results, setResults] = useState({
    trains: [],
    buses: [],
    flights: []
  });

  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTransport, setSelectedTransport] = useState(null);
  const [showPayment, setShowPayment] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setHasSearched(false);

    try {
      console.log('Searching transport with params:', searchParams);

      // Use the unified transport search endpoint
      const response = await api.get('/api/bookings/transport/search', {
        params: searchParams
      });

      console.log('Transport search response:', response.data);

      setResults({
        trains: response.data.trains || [],
        buses: response.data.buses || [],
        flights: response.data.flights || []
      });

      setHasSearched(true);
      toast.success(`Found ${(response.data.trains?.length || 0) + (response.data.buses?.length || 0) + (response.data.flights?.length || 0)} transport options!`);
    } catch (error) {
      toast.error('Failed to search transport options');
      console.error('Transport search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentResponse) => {
    try {
      const pricePerEmpt = getPrice(selectedTransport);
      const totalAmount = pricePerEmpt * searchParams.passengers;

      const booking = await api.post('/api/bookings/transport/book', {
        transportId: selectedTransport.id,
        type: selectedTransport.type,
        ...searchParams,
        price: totalAmount,
        details: selectedTransport, // Save full transport details
        paymentDetails: paymentResponse
      });

      toast.success('Transport booked successfully!');
      setShowPayment(false);
      setSelectedTransport(null);
    } catch (error) {
      toast.error('Failed to complete booking');
      console.error(error);
    }
  };

  const getPrice = (transport) => {
    if (typeof transport.price === 'object') {
      // For trains with multiple classes
      const prices = Object.values(transport.price);
      return Math.min(...prices);
    }
    return transport.price;
  };

  const getPriceDisplay = (transport) => {
    if (typeof transport.price === 'object') {
      // For trains with multiple classes
      const entries = Object.entries(transport.price);
      return entries.map(([cls, price]) => `${cls}: ₹${price}`).join(', ');
    }
    return `₹${transport.price}`;
  };

  return (
    <div className="container">
      <h2 className="mb-4">Transport Booking</h2>

      <form onSubmit={handleSearch} className="card p-3 mb-4">
        {/* ... form content ... */}
        <div className="row">
          <div className="col-md-3">
            <div className="mb-3">
              <label className="form-label">Origin</label>
              <input
                type="text"
                className="form-control"
                value={searchParams.origin}
                onChange={(e) => setSearchParams({ ...searchParams, origin: e.target.value })}
                placeholder="e.g., Bangalore"
                required
              />
            </div>
          </div>
          <div className="col-md-3">
            <div className="mb-3">
              <label className="form-label">Destination</label>
              <input
                type="text"
                className="form-control"
                value={searchParams.destination}
                onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                placeholder="e.g., Mumbai"
                required
              />
            </div>
          </div>
          <div className="col-md-3">
            <div className="mb-3">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-control"
                value={searchParams.date}
                onChange={(e) => setSearchParams({ ...searchParams, date: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="col-md-3">
            <div className="mb-3">
              <label className="form-label">Passengers</label>
              <input
                type="number"
                className="form-control"
                value={searchParams.passengers}
                onChange={(e) => setSearchParams({ ...searchParams, passengers: e.target.value })}
                min="1"
                required
              />
            </div>
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching... (AI generating options, please wait 10-15 seconds)' : 'SEARCH TRANSPORT'}
        </button>
      </form>

      {/* Trains Section */}
      {hasSearched && results.trains.length > 0 && (
        <div className="mb-4">
          <h3>🚂 Trains</h3>
          <div className="row">
            {results.trains.map(train => (
              <div key={train.id} className="col-md-6 mb-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">{train.name}</h5>
                    {train.number && <p className="text-muted">Train No: {train.number}</p>}
                    <p className="card-text">
                      <strong>From:</strong> {train.departure?.station} at {train.departure?.time}<br />
                      <strong>To:</strong> {train.arrival?.station} at {train.arrival?.time}<br />
                      {train.duration && <><strong>Duration:</strong> {train.duration}<br /></>}
                      <strong>Price:</strong> {getPriceDisplay(train)}<br />
                      {train.classes && train.classes.length > 0 && (
                        <><strong>Classes:</strong> {train.classes.join(', ')}<br /></>
                      )}
                      {train.type && <><strong>Type:</strong> {train.type}</>}
                    </p>

                    {/* Booking Links */}
                    {train.bookingLinks && train.bookingLinks.length > 0 && (
                      <div className="mb-2">
                        <small className="text-muted">Book on:</small><br />
                        {train.bookingLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-primary me-2 mb-1"
                          >
                            {link.logo} {link.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Buses Section */}
      {hasSearched && results.buses.length > 0 && (
        <div className="mb-4">
          <h3>🚌 Buses</h3>
          <div className="row">
            {results.buses.map(bus => (
              <div key={bus.id} className="col-md-6 mb-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">{bus.operator}</h5>
                    {bus.name && <p className="text-muted">{bus.name}</p>}
                    <p className="card-text">
                      <strong>From:</strong> {bus.departure?.station} at {bus.departure?.time}<br />
                      <strong>To:</strong> {bus.arrival?.station} at {bus.arrival?.time}<br />
                      {bus.duration && <><strong>Duration:</strong> {bus.duration}<br /></>}
                      <strong>Price:</strong> ₹{bus.price}<br />
                      {bus.type && <><strong>Type:</strong> {bus.type}<br /></>}
                      {bus.amenities && bus.amenities.length > 0 && (
                        <><strong>Amenities:</strong> {bus.amenities.join(', ')}</>
                      )}
                    </p>

                    {/* Booking Links */}
                    {bus.bookingLinks && bus.bookingLinks.length > 0 && (
                      <div className="mb-2">
                        <small className="text-muted">Book on:</small><br />
                        {bus.bookingLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-success me-2 mb-1"
                          >
                            {link.logo} {link.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* International / No Land Transport Warning */}
      {hasSearched && results.trains.length === 0 && results.buses.length === 0 && results.flights.length > 0 && (
        <div className="alert alert-warning mb-4 d-flex align-items-center">
          <span className="me-2" style={{ fontSize: '1.5rem' }}>✈️</span>
          <div>
            <strong>No trains or buses available for this trip.</strong>
            <div className="small">Please see flight options below instead.</div>
          </div>
        </div>
      )}

      {/* Flights Section */}
      {hasSearched && results.flights.length > 0 && (
        <div className="mb-4">
          <h3>✈️ Available Flights ({results.flights.length})</h3>
          <div className="row">
            {results.flights.map(flight => (
              <div key={flight.id} className="col-md-6 mb-3">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">{flight.airline}</h5>
                    {flight.flightNumber && <p className="text-muted">Flight: {flight.flightNumber}</p>}
                    <p className="card-text">
                      <strong>From:</strong> {flight.departure?.airport} at {flight.departure?.time}<br />
                      <strong>To:</strong> {flight.arrival?.airport} at {flight.arrival?.time}<br />
                      {flight.duration && <><strong>Duration:</strong> {flight.duration}<br /></>}
                      <strong>Price:</strong> ₹{flight.price}<br />
                      {flight.class && <><strong>Class:</strong> {flight.class}<br /></>}
                      {flight.stops !== undefined && (
                        <><strong>Stops:</strong> {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop(s)`}</>
                      )}
                    </p>

                    {/* Booking Links */}
                    {flight.bookingLinks && flight.bookingLinks.length > 0 && (
                      <div className="mb-2">
                        <small className="text-muted">Book on:</small><br />
                        {flight.bookingLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-info me-2 mb-1"
                          >
                            {link.logo} {link.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Results Fallback */}
      {hasSearched && results.trains.length === 0 && results.buses.length === 0 && results.flights.length === 0 && (
        <div className="alert alert-info text-center">
          <h4>No transport options found</h4>
          <p>We couldn't find any direct trains, buses, or flights for this route. Please try a different date or nearby city.</p>
        </div>
      )}



      {showPayment && selectedTransport && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Complete Booking</h5>
                <button type="button" className="btn-close" onClick={() => setShowPayment(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <h6>{selectedTransport.name || selectedTransport.operator || selectedTransport.airline}</h6>
                  <p>
                    From: {selectedTransport.departure?.station || selectedTransport.departure?.airport}<br />
                    To: {selectedTransport.arrival?.station || selectedTransport.arrival?.airport}<br />
                    Date: {searchParams.date}<br />
                    Passengers: {searchParams.passengers}<br />
                    Total Amount: ₹{getPrice(selectedTransport) * searchParams.passengers}
                  </p>
                </div>
                <PaymentForm
                  amount={getPrice(selectedTransport) * searchParams.passengers}
                  onSuccess={handlePaymentSuccess}
                  onFailure={() => setShowPayment(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}