import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Auth from './pages/Auth';
import TestDashboard from './pages/employe/TestDashboard';
import AdminDash from './pages/admin/adminDash';
import axios from 'axios';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
useEffect(() => {
  const fetchSession = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.get('http://localhost:5000/api/sessions', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = response.data;
      setSession({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      console.error('Error fetching session:', error);
      localStorage.removeItem('token'); 
    } finally {
      setLoading(false);
    }
  };

  fetchSession();
}, []);

  if (loading) {
    return <div>Loading...</div>; 
  }

  return (
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/admin/*" element={<AdminDash session={session} />} />
        <Route path="/employe/test" element={<TestDashboard />} />
      </Routes>
  );
}

export default App;