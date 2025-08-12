import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Table, TableCell, TableContainer, TableHead, TableRow, Paper,
  Snackbar, Alert, TextField, Select, MenuItem, TableBody
} from '@mui/material';

const PDFHistory = () => {
  const [pdfs, setPdfs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCriteria, setSearchCriteria] = useState('name');
  const [filteredPDFs, setFilteredPDFs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fetchPDFs = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/pdfs');
      const data = await response.json();
      setPdfs(data);
      setFilteredPDFs(data);
    } catch (err) {
      console.error('Error fetching PDFs:', err);
      setError('Erreur lors de la récupération des PDFs.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchPDFs();
  }, []);
  const handleSearchQueryChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterPDFs(query, searchCriteria);
  };
  const handleSearchCriteriaChange = (e) => {
    const criteria = e.target.value;
    setSearchCriteria(criteria);
    filterPDFs(searchQuery, criteria);
  };
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR'); // e.g., "01/01/2023"
  };
  const filterPDFs = (query, criteria) => {
    if (!query) {
      setFilteredPDFs(pdfs);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = pdfs.filter((pdf) => {
      if (criteria === 'name') {
        return pdf.name.toLowerCase().includes(lowerQuery);
      } else if (criteria === 'date') {
        const dateStr = formatDate(pdf.date);
        return dateStr.includes(lowerQuery);
      } else if (criteria === 'boatType') {
        return pdf.boatType.toLowerCase().includes(lowerQuery);
      }
      return false;
    });
    setFilteredPDFs(filtered);
  };
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight={700}>
        Historique des PDFs
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          label="Rechercher"
          value={searchQuery}
          onChange={handleSearchQueryChange}
          sx={{ flex: 1 }}
        />
        <Select
          value={searchCriteria}
          onChange={handleSearchCriteriaChange}
          sx={{ width: 150 }}
        >
          <MenuItem value="name">Nom</MenuItem>
          <MenuItem value="date">Date</MenuItem>
          <MenuItem value="boatType">Type de bateau</MenuItem>
        </Select>
      </Box>
      {loading ? (
        <Typography>Chargement des PDFs...</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nom du PDF</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Type de bateau</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPDFs.length > 0 ? (
                filteredPDFs.map((pdf) => (
                  <TableRow key={pdf._id}>
                    <TableCell>{pdf.name}</TableCell>
                    <TableCell>{formatDate(pdf.date)}</TableCell>
                    <TableCell>{pdf.boatType}</TableCell>
                    <TableCell>
                      <Button onClick={() => window.open(pdf.url, '_blank')}>
                        Voir PDF
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    Aucun PDF trouvé.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </Box>
  );
};

export default PDFHistory;