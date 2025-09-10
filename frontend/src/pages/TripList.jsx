import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link } from 'react-router-dom';

export default function TripList(){
  const [trips,setTrips] = useState([]);
  useEffect(()=> {
    // simple GET to /api/trips (for demo, you may implement listing endpoint)
    api.get('/api/trips').then(r=>setTrips(r.data)).catch(()=>{});
  },[]);
  return (
    <div style={{ padding: 20 }}>
      <h1>Trips</h1>
      {trips.map(t => (
        <div key={t.id}>
          <Link to={`/trips/${t.id}`}>{t.title} — {new Date(t.departure).toLocaleString()}</Link>
        </div>
      ))}
    </div>
  );
}
