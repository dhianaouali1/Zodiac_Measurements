import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

const defaultPins = [
  { id: 1, name: 'Pince 1', point: 'Pompe', min: '4.5', max: '5.5', comment: '' },
  { id: 2, name: 'Pince 2', point: 'Batterie', min: '11.5', max: '12.5', comment: '' },
  { id: 3, name: 'Pince 3', point: 'Moteur', min: '7.0', max: '8.0', comment: '' },
  { id: 4, name: 'Pince 4', point: 'Alternateur', min: '5.5', max: '6.5', comment: '' },
];

function ConfigurationTestContent({ pins, setPins, onClose }) {
  const [errors, setErrors] = useState({});

  const handleChange = (id, field, value) => {
    setPins((prev) =>
      prev.map((pin) =>
        pin.id === id ? { ...pin, [field]: value } : pin
      )
    );

    if (field === 'min' || field === 'max') {
      setErrors((prev) => {
        const newErrors = { ...prev };
        const pin = pins.find((p) => p.id === id);
        const minVal = field === 'min' ? parseFloat(value) : parseFloat(pin.min);
        const maxVal = field === 'max' ? parseFloat(value) : parseFloat(pin.max);
        if (!isNaN(minVal) && !isNaN(maxVal) && minVal > maxVal) {
          newErrors[id] = 'La valeur minimale doit être inférieure ou égale à la maximale.';
        } else {
          delete newErrors[id];
        }
        return newErrors;
      });
    }
  };

  const handleSubmit = () => {
    if (Object.keys(errors).length > 0) {
      alert('Veuillez corriger les erreurs avant de valider.');
      return;
    }
    console.log('Configuration confirmée :', pins);
    alert('Configuration confirmée !');
    onClose();
  };

  return (
    <>
      <DialogTitle>Configuration du Test</DialogTitle>
      <DialogContent dividers>
        <Typography variant="subtitle1" mb={2}>
          Nombre de pinces à utiliser : <strong>{pins.length}</strong>
        </Typography>

        <TableContainer>
          <Table size="small" aria-label="configuration test table">
            <TableHead>
              <TableRow>
                <TableCell>Pince</TableCell>
                <TableCell>Point de mesure</TableCell>
                <TableCell>Valeur minimale</TableCell>
                <TableCell>Valeur maximale</TableCell>
                <TableCell>Commentaire / Modification</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pins.map((pin) => (
                <TableRow key={pin.id} hover>
                  <TableCell>{pin.name}</TableCell>
                  <TableCell>{pin.point}</TableCell>
                  <TableCell>
                    <TextField
                      variant="outlined"
                      size="small"
                      type="number"
                      value={pin.min}
                      onChange={(e) => handleChange(pin.id, 'min', e.target.value)}
                      error={!!errors[pin.id]}
                      helperText={errors[pin.id] || ''}
                      inputProps={{ step: '0.1', 'aria-label': `Valeur minimale ${pin.point}` }}
                      sx={{ width: '100px' }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      variant="outlined"
                      size="small"
                      type="number"
                      value={pin.max}
                      onChange={(e) => handleChange(pin.id, 'max', e.target.value)}
                      error={!!errors[pin.id]}
                      helperText={errors[pin.id] || ''}
                      inputProps={{ step: '0.1', 'aria-label': `Valeur maximale ${pin.point}` }}
                      sx={{ width: '100px' }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      variant="outlined"
                      size="small"
                      value={pin.comment}
                      onChange={(e) => handleChange(pin.id, 'comment', e.target.value)}
                      placeholder="Explication en cas de problème"
                      multiline
                      maxRows={3}
                      fullWidth
                      inputProps={{ 'aria-label': `Commentaire ${pin.point}` }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Confirmer la configuration
        </Button>
      </DialogActions>
    </>
  );
}

export default function ConfigurationTestModal({ open, onClose }) {
  const [pins, setPins] = useState(defaultPins);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <ConfigurationTestContent pins={pins} setPins={setPins} onClose={onClose} />
    </Dialog>
  );
}
