import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import TripList from './pages/TripList';
import TripDetail from './pages/TripDetail';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TripList/>}/>
        <Route path="/trips/:id" element={<TripDetail/>}/>
      </Routes>
    </BrowserRouter>
  );
}
