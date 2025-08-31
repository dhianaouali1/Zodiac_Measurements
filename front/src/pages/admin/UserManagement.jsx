import * as React from 'react';
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Snackbar, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
} from '@mui/material';

const UserManagement = () => {
  const [users, setUsers] = React.useState([]);
  const [formData, setFormData] = React.useState({
    nom: '',
    prenom: '',
    email: '',
    motDePasse: '',
    service: '',
  });
  const [isEdit, setIsEdit] = React.useState(false);
  const [currentUserId, setCurrentUserId] = React.useState(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [success, setSuccess] = React.useState(null);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/users/list');
      const data = await response.json();
      setUsers(data);
    } catch (err) {
        console.error('Erreur lors de la récupération des utilisateurs:', err);
        setError('Erreur lors de la récupération des utilisateurs.');
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDialogOpen = () => {
    setIsEdit(false);
    setFormData({ nom: '', prenom: '', email: '', motDePasse: '', service: '' });
    setDialogOpen(true);
  };

  const handleEditClick = (user) => {
    setIsEdit(true);
    setCurrentUserId(user._id);
    setFormData({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      motDePasse: user.motDePasse,
      service: user.service,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/delete/${userId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur suppression');
      setSuccess('Utilisateur supprimé');
      fetchUsers();
    } catch (err) {
        console.error('Erreur lors de la suppression de l’utilisateur:', err);
      setError('Erreur suppression utilisateur');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEdit
      ? `http://localhost:5000/api/users/edit/${currentUserId}`
      : 'http://localhost:5000/api/users/add';

      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setSuccess(isEdit ? 'Utilisateur modifié' : 'Utilisateur ajouté');
      fetchUsers();
      setDialogOpen(false);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight={700}>
        Gestion des Employés
      </Typography>

      <Button variant="contained" onClick={handleDialogOpen}>
        Ajouter un Employé
      </Button>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Prénom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Mot de passe</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id}>
                <TableCell>{user.nom}</TableCell>
                <TableCell>{user.prenom}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.motDePasse}</TableCell>
                <TableCell>{user.service}</TableCell>
                <TableCell>
                  <Button
                    color="primary"
                    onClick={() => handleEditClick(user)}
                    sx={{ mr: 1 }}
                  >
                    Modifier
                  </Button>
                  <Button color="error" onClick={() => handleDelete(user._id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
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
          {isEdit ? 'Modifier un Employé' : 'Ajouter un Employé'}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField
            label="Nom"
            name="nom"
            value={formData.nom}
            onChange={handleInputChange}
            required
          />
          <TextField
            label="Prénom"
            name="prenom"
            value={formData.prenom}
            onChange={handleInputChange}
            required
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
          <TextField
            label="Mot de passe"
            name="motDePasse"
            type="password"
            value={formData.motDePasse}
            onChange={handleInputChange}
            required
          />
          <TextField
            label="Service"
            name="service"
            value={formData.service}
            onChange={handleInputChange}
            required
          />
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

export default UserManagement;
