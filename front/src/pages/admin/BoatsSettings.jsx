import * as React from 'react';
import {
  Box, Typography, Button, Table, TableCell,
  TableContainer, TableHead, TableRow, Paper, Snackbar, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem,
} from '@mui/material';

const BoatManagement = () => {
  const [boats, setBoats] = React.useState([]);
  const [formData, setFormData] = React.useState({
    nom: '',
    type: '',
    numPoints: '',
    points_a_tester: [],
  });
  const [isEdit, setIsEdit] = React.useState(false);
  const [currentBoatId, setCurrentBoatId] = React.useState(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [success, setSuccess] = React.useState(null);

  const fetchBoats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/boats');
      const data = await response.json();
      setBoats(data);
    } catch (err) {
      console.error('Erreur lors de la récupération des bateaux:', err);
      setError('Erreur lors de la récupération des bateaux.');
    }
  };

  React.useEffect(() => {
    fetchBoats();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'numPoints') {
      const num = parseInt(value) || 0;
      setFormData((prev) => ({
        ...prev,
        numPoints: value,
        points_a_tester: Array(num).fill('').slice(0, num),
      }));
    } else if (name.startsWith('point-')) {
      const index = parseInt(name.split('-')[1]);
      setFormData((prev) => {
        const newPoints = [...prev.points_a_tester];
        newPoints[index] = value;
        return { ...prev, points_a_tester: newPoints };
      });
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDialogOpen = () => {
    setIsEdit(false);
    setFormData({ nom: '', type: '', numPoints: '', points_a_tester: [] });
    setDialogOpen(true);
  };

  const handleEditClick = (boat) => {
    setIsEdit(true);
    setCurrentBoatId(boat._id);
    setFormData({
      nom: boat.nom,
      type: boat.type,
      numPoints: boat.nombre_points_a_tester.toString(),
      points_a_tester: boat.points_a_tester,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (boatId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/boats/${boatId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur suppression');
      setSuccess('Bateau supprimé');
      fetchBoats();
    } catch (err) {
      console.error('Erreur lors de la suppression du bateau:', err);
      setError('Erreur suppression bateau');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const points_a_tester = formData.points_a_tester.filter((point) => point.trim() !== '');
      const boatData = {
        nom: formData.nom,
        type: formData.type,
        nombre_points_a_tester: points_a_tester.length,
        points_a_tester,
      };
      const url = isEdit
        ? `http://localhost:5000/api/boats/${currentBoatId}`
        : 'http://localhost:5000/api/boats';

      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(boatData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setSuccess(isEdit ? 'Bateau modifié' : 'Bateau ajouté');
      fetchBoats();
      setDialogOpen(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const boatTypes = ['large', 'medium', 'little'];

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight={700}>
        Gestion des Bateaux
      </Typography>

      <Button variant="contained" onClick={handleDialogOpen}>
        Ajouter un Bateau
      </Button>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Nombre de points</TableCell>
              <TableCell>Points à tester</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          {boatTypes.map((type) => {
            const boatsOfType = boats.filter(boat => boat.type === type);
            if (boatsOfType.length === 0) return null;
            return (
              <React.Fragment key={type}>
                <TableRow>
                  <TableCell colSpan={4} style={{ fontWeight: 'bold' }}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </TableCell>
                </TableRow>
                {boatsOfType.map((boat) => (
                  <TableRow key={boat._id}>
                    <TableCell>{boat.nom}</TableCell>
                    <TableCell>{boat.nombre_points_a_tester}</TableCell>
                    <TableCell>{boat.points_a_tester.join(', ')}</TableCell>
                    <TableCell>
                      <Button
                        color="primary"
                        onClick={() => handleEditClick(boat)}
                        sx={{ mr: 1 }}
                      >
                        Modifier
                      </Button>
                      <Button color="error" onClick={() => handleDelete(boat._id)}>
                        Supprimer
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            );
          })}
        </Table>
      </TableContainer>
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        sx={{ minWidth: 600 }}
      >
        <DialogTitle>
          {isEdit ? 'Modifier un Bateau' : 'Ajouter un Bateau'}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField
            label="Nom du bateau"
            name="nom"
            value={formData.nom}
            onChange={handleInputChange}
            required
          />
          <Select
            label="Type"
            name="type"
            value={formData.type}
            onChange={handleInputChange}
            required
          >
            <MenuItem value="large">Grand</MenuItem>
            <MenuItem value="medium">Moyenne</MenuItem>
            <MenuItem value="little">Petit</MenuItem>
          </Select>
          <TextField
            label="Nombre de points à tester"
            name="numPoints"
            type="number"
            value={formData.numPoints}
            onChange={handleInputChange}
            inputProps={{ min: 0 }}
            required
          />
          {formData.points_a_tester.map((point, index) => (
            <TextField
              key={index}
              label={`Nom du point ${index + 1}`}
              name={`point-${index}`}
              value={point}
              onChange={handleInputChange}
              required
            />
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEdit ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error">{error}</Alert>
      </Snackbar>
      <Snackbar open={!!success} autoHideDuration={6000} onClose={() => setSuccess(null)}>
        <Alert severity="success">{success}</Alert>
      </Snackbar>
    </Box>
  );
};

export default BoatManagement;