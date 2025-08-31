import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableCell, TableContainer, TableHead, TableRow, Paper,
  Snackbar, Alert, TextField, Select, MenuItem, TableBody, Chip,
  CircularProgress
} from '@mui/material';
import { CheckCircle, Warning, Info } from '@mui/icons-material';
import TestDetailsDialog from './TestDetailsDialog';


const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Session expirée. Veuillez vous reconnecter.');
  }
  
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      'Authorization': `Bearer ${token}`
    }
  });

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Réponse invalide du serveur');
  }

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      throw new Error('Session expirée. Veuillez vous reconnecter.');
    }
    throw new Error(data.message || 'Erreur lors de la requête');
  }
  return data;
};

const PDFHistory = () => {
  const [tests, setTests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCriteria, setSearchCriteria] = useState('boatName');
  const [filteredTests, setFilteredTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [pdfLoading, setPdfLoading] = useState({});

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  
  const fetchTests = async () => {
    try {
      setLoading(true);
      const data = await authFetch('http://localhost:5000/api/tests');
      setTests(data.tests || []);
      setFilteredTests(data.tests || []);
    } catch (err) {
      console.error('Erreur lors de la récupération des tests:', err);
      setError(err.message || 'Erreur lors de la récupération des tests.');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchTests();
  }, []);
  
  const handleSearchQueryChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterTests(query, searchCriteria);
  };
  
  const handleSearchCriteriaChange = (e) => {
    const criteria = e.target.value;
    setSearchCriteria(criteria);
    filterTests(searchQuery, criteria);
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const filterTests = (query, criteria) => {
    if (!query) {
      setFilteredTests(tests);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = tests.filter((test) => {
      if (criteria === 'boatName') {
        return test.boatName?.toLowerCase().includes(lowerQuery);
      } else if (criteria === 'date') {
        const dateStr = formatDate(test.createdAt);
        return dateStr.includes(lowerQuery);
      } else if (criteria === 'boatType') {
        return test.boatType?.toLowerCase().includes(lowerQuery);
      } else if (criteria === 'testId') {
        return test._id?.toLowerCase().includes(lowerQuery);
      }
      return false;
    });
    setFilteredTests(filtered);
  };

  const getTestStatus = (test) => {
    const totalItems = test.testItems?.length || 0;
    const checkedItems = test.testItems?.filter(item => item.checked)?.length || 0;
    const criticalFailed = test.testItems?.some(item => item.critical && !item.checked);
    
    if (checkedItems === totalItems) {
      return { status: 'Terminé', color: 'success', icon: <CheckCircle sx={{ fontSize: 16 }} /> };
    } else if (criticalFailed) {
      return { status: 'Échec critique', color: 'error', icon: <Error sx={{ fontSize: 16 }} /> };
    } else {
      return { status: 'En cours', color: 'warning', icon: <Warning sx={{ fontSize: 16 }} /> };
    }
  };

  const generatePDF = async (testId) => {
    try {
      setPdfLoading(prev => ({ ...prev, [testId]: true }));

      const response = await fetch(`http://localhost:5000/api/tests/${testId}/pdf`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de la génération du PDF');
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;

      const test = tests.find(t => t._id === testId);
      const fileName = `Test_${test?.boatName || 'Bateau'}_${new Date().toISOString().split('T')[0]}.pdf`;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
      
      setSuccess('PDF généré et téléchargé avec succès !');
      
    } catch (err) {
      console.error('Erreur génération PDF:', err);
      setError('Erreur lors de la génération du PDF : ' + err.message);
    } finally {
      setPdfLoading(prev => ({ ...prev, [testId]: false }));
    }
  };

  const showTestDetails = (test) => {
    setSelectedTest(test);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedTest(null);
  };
  
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight={700}>
        Historique des Tests
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          label="Rechercher"
          value={searchQuery}
          onChange={handleSearchQueryChange}
          sx={{ flex: 1 }}
          placeholder="Tapez votre recherche..."
        />
        <Select
          value={searchCriteria}
          onChange={handleSearchCriteriaChange}
          sx={{ width: 200 }}
        >
          <MenuItem value="boatName">Nom du bateau</MenuItem>
          <MenuItem value="boatType">Type de bateau</MenuItem>
          <MenuItem value="date">Date</MenuItem>
          <MenuItem value="testId">ID du test</MenuItem>
        </Select>
        <Button 
          variant="outlined" 
          onClick={fetchTests}
          sx={{ minWidth: 120 }}
        >
          Actualiser
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }}>Chargement des tests...</Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell><strong>ID Test</strong></TableCell>
                <TableCell><strong>Nom du bateau</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Date/Heure</strong></TableCell>
                <TableCell><strong>Points testés</strong></TableCell>
                <TableCell><strong>Statut</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTests.length > 0 ? (
                filteredTests.map((test) => {
                  const testStatus = getTestStatus(test);
                  return (
                    <TableRow key={test._id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                        {test._id?.substring(0, 8)}...
                      </TableCell>
                      <TableCell><strong>{test.boatName || 'N/A'}</strong></TableCell>
                      <TableCell>{test.boatType || 'N/A'}</TableCell>
                      <TableCell>{formatDate(test.createdAt)}</TableCell>
                      <TableCell>
                        {test.testItems?.filter(item => item.checked)?.length || 0} / {test.testItems?.length || 0}
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={testStatus.icon}
                          label={testStatus.status}
                          color={testStatus.color}
                          size="small"
                          sx={{ fontWeight: 'bold' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button 
                            variant="contained" 
                            size="small"
                            onClick={() => generatePDF(test._id)}
                            disabled={pdfLoading[test._id]}
                            sx={{ 
                              textTransform: 'none',
                              minWidth: 100
                            }}
                          >
                            {pdfLoading[test._id] ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              'Générer PDF'
                            )}
                          </Button>
                          <Button 
                            variant="outlined" 
                            size="small"
                            onClick={() => showTestDetails(test)}
                            sx={{ textTransform: 'none' }}
                            startIcon={<Info />}
                          >
                            Détails
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      {searchQuery ? 'Aucun test trouvé pour cette recherche.' : 'Aucun test disponible.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <TestDetailsDialog
        open={detailsOpen}
        onClose={handleCloseDetails}
        test={selectedTest}
        generatePDF={generatePDF}
        pdfLoading={pdfLoading}
        getTestStatus={getTestStatus}
        formatDate={formatDate}
      />

      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity="error" onClose={() => setError(null)} variant="filled">
          {error}
        </Alert>
      </Snackbar>

      <Snackbar 
        open={!!success} 
        autoHideDuration={4000} 
        onClose={() => setSuccess(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity="success" onClose={() => setSuccess(null)} variant="filled">
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PDFHistory;