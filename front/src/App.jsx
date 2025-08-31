import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { CircularProgress, Box, Typography } from '@mui/material';
import Auth from './pages/Auth';
import TableauBateaux from './pages/employe/Bateaux';
import AdminDash from './pages/admin/AdminDash';
import TestEnTempsReel from "./pages/employe/ChecklistPopup";
import SimpleAppBar from './pages/layouts/AppBar';
import { authService } from './services/authService';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        setError(null);
        

        if (!authService.isAuthenticated()) {
          setLoading(false);
          return;
        }

        const sessionData = await authService.checkSession();
        setSession(sessionData);
        
      } catch (error) {
        console.error('Erreur lors de la vérification de session:', error);
        setError(error.message);
        
        
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, []);


  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          bgcolor: '#f5f5f5'
        }}
      >
        <CircularProgress size={60} thickness={4} />
        <Typography 
          variant="h6" 
          sx={{ mt: 2, color: 'text.secondary' }}
        >
          Chargement de l'application...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          bgcolor: '#f5f5f5',
          p: 3
        }}
      >
        <Typography variant="h5" color="error" sx={{ mb: 2 }}>
          Erreur de connexion
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
          {error}
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()}
          sx={{ textTransform: 'none' }}
        >
          Recharger la page
        </Button>
      </Box>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Auth setSession={setSession} />} />
      <Route path="/admin/*" element={<AdminDash session={session} />} />
      <Route path="/employe" element={<TableauBateaux session={session} />} />
      <Route path="/checklist" element={<TestEnTempsReel session={session} />} />
      <Route path="/appbar" element={<SimpleAppBar session={session} />} />
      <Route path="/Auth" element={<Auth setSession={setSession} />} />
    </Routes>
  );
}

export default App;