import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import io from 'socket.io-client';

const socket = io();

export default function TripDetail(){
  const { id } = useParams();
  const [trip,setTrip] = useState(null);
  const [selected,setSelected] = useState([]);
  const [holds, setHolds] = useState({}); // seatId -> expiry
  useEffect(()=>{
    api.get(`/api/trips/${id}`).then(r=>setTrip(r.data)).catch(()=>{});
    socket.emit('join_trip', { tripId: id });
    socket.on('seat_held', ({ seatId, expiryTs }) => {
      setHolds(prev => ({ ...prev, [seatId]: expiryTs }));
    });
    socket.on('seat_released', ({ seatId }) => {
      setHolds(prev => { const copy={...prev}; delete copy[seatId]; return copy; });
    });
    socket.on('seat_sold', ({ seatId }) => {
      setTrip(prev => {
        if (!prev) return prev;
        return { ...prev, Seats: prev.Seats.map(s => s.id===seatId ? { ...s, status:'sold' } : s) };
      });
      setHolds(prev => { const copy={...prev}; delete copy[seatId]; return copy; });
    });
    return ()=>socket.off();
  },[id]);

  if(!trip) return <div>Loading...</div>;

  const toggleSeat = (seat) => {
    if (seat.status === 'sold') return;
    if (selected.includes(seat.id)) setSelected(s => s.filter(x=>x!==seat.id));
    else setSelected(s => [...s, seat.id]);
  };

  async function holdSelected(){
    try {
      const res = await api.post('/api/holds/create', { tripId: id, seats: selected, holderId: 'demo-user', holderName: 'Demo' });
      alert('Held! Complete purchase within TTL.');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to hold');
    }
  }

  async function purchase(){
    try {
      const res = await api.post('/api/purchase', { tripId: id, seatIds: selected, holderId: 'demo-user', passengerName: 'Demo', passengerEmail: 'demo@example.com' });
      alert('Purchased! Booking: ' + res.data.bookingId);
      setSelected([]);
    } catch (err) {
      alert(err.response?.data?.error || 'Purchase failed');
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>{trip.title}</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, maxWidth: 640 }}>
        {trip.Seats.map(seat => {
          const isHeld = holds[seat.id];
          const isSelected = selected.includes(seat.id);
          let bg = '#fff';
          if (seat.status === 'sold') bg = '#f88';
          else if (isSelected) bg = '#8f8';
          else if (isHeld) bg = '#ffeb99';
          return (
            <div key={seat.id} onClick={()=>toggleSeat(seat)}
                 style={{ border:'1px solid #333', padding: 12, cursor: seat.status==='sold' ? 'not-allowed' : 'pointer', background: bg }}>
              <div>{seat.seatNumber}</div>
              <div>₹{seat.price}</div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 20 }}>
        <button onClick={holdSelected} disabled={selected.length===0}>Hold selected</button>
        <button onClick={purchase} disabled={selected.length===0}>Purchase (requires hold)</button>
      </div>
    </div>
  );
}
