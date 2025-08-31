import React, { useState, useEffect } from 'react'; 
import {
  Box, Typography, TextField, TableContainer, Table,
  TableHead, TableBody, TableRow, TableCell, Button,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, Tooltip, CircularProgress
} from '@mui/material';
import { Warning, Error, Settings } from '@mui/icons-material';
import ChecklistPopup from './ChecklistPopup';
import { authService } from '../../services/authService';

function ConfigurationTestContent({ pins, setPins, onClose, onSubmit }) {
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

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <Box sx={{
      bgcolor: 'white',
      borderRadius: 4,
      m: 0,
      overflow: 'hidden'
    }}>
      <Box sx={{ textAlign: 'center', pt: 4, pb: 2, px: 3 }}>
        <Box sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 80,
          height: 80,
          borderRadius: '50%',
          bgcolor: '#e3f2fd',
          mb: 2
        }}>
          <Settings sx={{ fontSize: 40, color: '#1976d2' }} />
        </Box>
      </Box>

      <Box sx={{ textAlign: 'center', pb: 3, px: 3 }}>
        <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>
          Configuration du Test
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Nombre de pinces à utiliser : <strong>{pins.length}</strong>
        </Typography>
      </Box>

      <Box sx={{ px: 3, pb: 2 }}>
        {hasErrors && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" color="error.main" sx={{ mb: 1, fontWeight: 'bold' }}>
              Erreurs de configuration détectées :
            </Typography>
            {Object.entries(errors).map(([pinId, message]) => {
              const pin = pins.find(p => p.id === parseInt(pinId));
              return (
                <Typography key={pinId} variant="body1" color="text.primary" sx={{ mb: 0.5 }}>
                  • <strong>{pin?.name}</strong> - {message}
                </Typography>
              );
            })}
          </Box>
        )}

        <Box sx={{ 
          border: '1px solid #e0e0e0', 
          borderRadius: 1, 
          bgcolor: '#fafafa',
          maxHeight: 400,
          overflowY: 'auto'
        }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>Pince</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Point de mesure</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Valeur minimale</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Valeur maximale</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Commentaire / Modification</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pins.map((pin) => {
                  const hasError = !!errors[pin.id];
                  return (
                    <TableRow 
                      key={pin.id} 
                      hover
                      sx={{ 
                        bgcolor: hasError ? '#ffebee' : 'white',
                        '&:hover': {
                          bgcolor: hasError ? '#ffcdd2' : 'rgba(0, 0, 0, 0.04)'
                        }
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {pin.name}
                          {hasError && (
                            <Tooltip title={errors[pin.id]}>
                              <Warning sx={{ color: '#f44336', fontSize: 18 }} />
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>{pin.point}</TableCell>
                      <TableCell>
                        <TextField
                          variant="outlined"
                          size="small"
                          type="number"
                          value={pin.min}
                          onChange={(e) => handleChange(pin.id, 'min', e.target.value)}
                          error={hasError}
                          inputProps={{ step: '0.1' }}
                          sx={{ 
                            width: '100px',
                            '& .MuiOutlinedInput-root': {
                              '&.Mui-error': {
                                '& fieldset': {
                                  borderColor: '#f44336',
                                  borderWidth: '2px'
                                }
                              }
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          variant="outlined"
                          size="small"
                          type="number"
                          value={pin.max}
                          onChange={(e) => handleChange(pin.id, 'max', e.target.value)}
                          error={hasError}
                          inputProps={{ step: '0.1' }}
                          sx={{ 
                            width: '100px',
                            '& .MuiOutlinedInput-root': {
                              '&.Mui-error': {
                                '& fieldset': {
                                  borderColor: '#f44336',
                                  borderWidth: '2px'
                                }
                              }
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          variant="outlined"
                          size="small"
                          value={pin.comment || ''}
                          onChange={(e) => handleChange(pin.id, 'comment', e.target.value)}
                          placeholder="Explication en cas de problème"
                          multiline
                          maxRows={3}
                          fullWidth
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'flex-end', 
        gap: 2, 
        p: 3, 
        pt: 0 
      }}>
        <Button 
          onClick={onClose}
          variant="text"
          sx={{ 
            color: 'text.secondary',
            textTransform: 'uppercase',
            fontWeight: 'bold',
            fontSize: '0.9rem'
          }}
        >
          Annuler
        </Button>
        <Button
          variant="text"
          disabled={hasErrors}
          onClick={() => {
            const normalizedPins = pins.map(p => ({
              ...p,
              min: Number(p.min),
              max: Number(p.max),
              comment: p.comment || ''
            }));
            onSubmit(normalizedPins);
          }}
          sx={{
            color: hasErrors ? '#ccc' : '#1976d2',
            textTransform: 'uppercase',
            fontWeight: 'bold',
            fontSize: '0.9rem'
          }}
        >
          Confirmer la configuration
        </Button>
      </Box>
    </Box>
  );
}

export default function ConfigurationTestModal({ open, onClose, boatId, onConfirm }) {
  const [pins, setPins] = useState([]);
  const [showChecklist, setShowChecklist] = useState(false);
  const [boatName, setBoatName] = useState('');
  const [boatType, setBoatType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open || !boatId) return;

    const fetchConfiguration = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const boat = await authService.getBoat(boatId);
        
        setBoatName(boat.nom || 'Test Bateau');
        setBoatType(boat.type || 'Type non spécifié');

        const pinsData = boat.points_a_tester.map((point, index) => ({
          id: index + 1,
          name: `Pince ${index + 1}`,
          point,
          min: boat.valeurs_reference[index]?.min ?? 0,
          max: boat.valeurs_reference[index]?.max ?? 0,
          comment: '',
        }));

        setPins(pinsData);
      } catch (err) {
        console.error("Erreur récupération configuration :", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchConfiguration();
  }, [open, boatId]);

  const handleSubmit = (pinsData) => {
    if (onConfirm) onConfirm(pinsData);
    onClose(); 
    setShowChecklist(true); 
  };

  const handleCloseChecklist = () => setShowChecklist(false);

  if (loading) {
    return (
      <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            bgcolor: '#f5f7fa',
            boxShadow: 'none',
            border: 'none'
          }
        }}
        BackdropProps={{
          sx: {
            bgcolor: 'rgba(71, 96, 142, 0.8)'
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{
            bgcolor: 'white',
            borderRadius: 4,
            textAlign: 'center',
            p: 4
          }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>
              Chargement en cours
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Récupération de la configuration du test...
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            bgcolor: '#f5f7fa',
            boxShadow: 'none',
            border: 'none'
          }
        }}
        BackdropProps={{
          sx: {
            bgcolor: 'rgba(71, 96, 142, 0.8)'
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{
            bgcolor: 'white',
            borderRadius: 4,
            overflow: 'hidden'
          }}>
            <Box sx={{ textAlign: 'center', pt: 4, pb: 2, px: 3 }}>
              <Box sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor: '#ffebee',
                mb: 2
              }}>
                <Error sx={{ fontSize: 40, color: '#f44336' }} />
              </Box>
            </Box>

            <Box sx={{ textAlign: 'center', pb: 3, px: 3 }}>
              <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>
                Erreur
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {error}
              </Typography>
            </Box>

            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: 2, 
              p: 3, 
              pt: 0 
            }}>
              <Button 
                onClick={onClose}
                variant="text"
                sx={{ 
                  color: '#1976d2',
                  textTransform: 'uppercase',
                  fontWeight: 'bold',
                  fontSize: '0.9rem'
                }}
              >
                Fermer
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            bgcolor: '#f5f7fa',
            boxShadow: 'none',
            border: 'none',
            overflow: 'hidden'
          }
        }}
        BackdropProps={{
          sx: {
            bgcolor: 'rgba(71, 96, 142, 0.8)'
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          <ConfigurationTestContent 
            pins={pins} 
            setPins={setPins} 
            onClose={onClose} 
            onSubmit={handleSubmit} 
          />
        </DialogContent>
      </Dialog>
      
      <ChecklistPopup 
        open={showChecklist}
        onClose={handleCloseChecklist}
        pins={pins}
        boatName={boatName}
        boatType={boatType}
      />
    </>
  );
}