import React, { useState, useEffect } from 'react';
import {
  Box, Typography, TableContainer, Table,
  TableHead, TableBody, TableRow, TableCell, Button,
  Dialog, DialogContent,
  Checkbox, Chip, LinearProgress, Paper, Select,
  MenuItem, FormControl, InputLabel, Snackbar, Alert,
  CircularProgress, IconButton
} from '@mui/material';
import { Warning, PlayArrow, Close, CheckCircle } from '@mui/icons-material';
import { authService } from '../../services/authService';

function ChecklistContent({ 
  checklist, 
  setChecklist, 
  selectedPoint, 
  setSelectedPoint, 
  currentTestIndex, 
  setCurrentTestIndex,
  onClose, 
  onValidateTest,
  isSubmitting,
  boatName 
}) {
  const handleCheckboxChange = (id) => {
    setChecklist(prev => {
      const updated = prev.map(item =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );

      const next = updated.find(item => !item.checked);
      if (next) {
        setSelectedPoint(next.point);
        setCurrentTestIndex(next.id - 1);
      }

      return updated;
    });
  };

  const handlePointSelection = (event) => {
    const point = event.target.value;
    setSelectedPoint(point);
    const index = checklist.findIndex(item => item.point === point);
    if (index !== -1) setCurrentTestIndex(index);
  };

  const getProgressPercentage = () => checklist.length
    ? Math.round((checklist.filter(i => i.checked).length / checklist.length) * 100)
    : 0;

  const getCheckedCount = () => checklist.filter(i => i.checked).length;
  const isTestComplete = () => checklist.length > 0 && checklist.every(i => i.checked);
  const getUntestedPoints = () => checklist.filter(i => !i.checked);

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
          bgcolor: isTestComplete() ? '#e8f5e8' : '#e3f2fd',
          mb: 2
        }}>
          {isTestComplete() ? (
            <CheckCircle sx={{ fontSize: 40, color: '#34a853' }} />
          ) : (
            <PlayArrow sx={{ fontSize: 40, color: '#1976d2' }} />
          )}
        </Box>
      </Box>

      <Box sx={{ textAlign: 'center', pb: 3, px: 3 }}>
        <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>
          Checklist - {boatName || 'Test Bateau'}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Sélectionnez le point à tester et cochez une fois vérifié. Suivez la progression en temps réel.
        </Typography>
      </Box>

      <Box sx={{ px: 3, pb: 2 }}>
        <Box sx={{ mb: 3 }}>
          <Typography 
            variant="body2" 
            sx={{ 
              color: 'text.secondary', 
              mb: 1, 
              fontSize: '14px',
              fontWeight: 500
            }}
          >
            Progression: {getCheckedCount()}/{checklist.length} ({getProgressPercentage()}% complété)
          </Typography>
          <LinearProgress
            variant="determinate"
            value={getProgressPercentage()}
            sx={{ 
              height: 6, 
              borderRadius: 3, 
              bgcolor: '#f5f5f5',
              '& .MuiLinearProgress-bar': {
                bgcolor: isTestComplete() ? '#34a853' : '#1976d2',
                borderRadius: 3
              }
            }}
          />
        </Box>

        {!isTestComplete() && (
          <Box sx={{ 
            mb: 3, 
            p: 3, 
            bgcolor: '#f8f9fa', 
            borderRadius: 2,
            border: '1px solid #e0e0e0'
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 2, 
                display: 'flex', 
                alignItems: 'center',
                fontSize: '16px',
                fontWeight: 600,
                color: 'text.primary'
              }}
            >
              <PlayArrow sx={{ mr: 1, color: '#1976d2', fontSize: 20 }} />
              Point en cours de test
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Sélectionner le point à tester</InputLabel>
              <Select 
                value={selectedPoint} 
                label="Sélectionner le point à tester" 
                onChange={handlePointSelection}
                sx={{
                  borderRadius: '4px'
                }}
              >
                {getUntestedPoints().map(item => (
                  <MenuItem key={item.id} value={item.point}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <Typography sx={{ color: 'text.primary', fontSize: '14px' }}>{item.point}</Typography>
                      <Typography sx={{ color: 'text.secondary', fontSize: '12px' }}>
                        ({item.min} - {item.max} A){item.critical && ' - Critique'}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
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
                  <TableCell sx={{ fontWeight: 'bold' }}>✓</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Point de contrôle</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Pince</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Valeurs référence (A)</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Courant mesuré (A)</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Critique</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Statut</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {checklist.map(item => (
                  <TableRow 
                    key={item.id} 
                    hover
                    sx={{ 
                      bgcolor: item.point === selectedPoint && !item.checked ? '#e3f2fd' : 'white',
                      '&:hover': {
                        bgcolor: item.checked ? 'rgba(0, 0, 0, 0.04)' : '#f0f8ff'
                      }
                    }}
                  >
                    <TableCell>
                      <Checkbox 
                        checked={item.checked} 
                        onChange={() => handleCheckboxChange(item.id)} 
                        size="small"
                      />
                    </TableCell>
                    <TableCell sx={{
                      textDecoration: item.checked ? 'line-through' : 'none',
                      color: item.checked ? '#999' : 'text.primary',
                      fontWeight: item.point === selectedPoint && !item.checked ? 'bold' : 'normal'
                    }}>{item.point}</TableCell>
                    <TableCell sx={{ fontSize: '14px', color: 'text.secondary' }}>{item.pinName}</TableCell>
                    <TableCell sx={{ 
                      fontFamily: 'monospace', 
                      fontWeight: 'bold', 
                      color: '#1976d2',
                      fontSize: '14px'
                    }}>{item.min} - {item.max}</TableCell>
                    <TableCell sx={{ 
                      fontFamily: 'monospace',
                      fontSize: '14px'
                    }}>{Number(item.current).toFixed(1)}</TableCell>
                    <TableCell>
                      {item.critical && (
                        <Chip 
                          icon={<Warning sx={{ fontSize: 14 }} />} 
                          label="Critique" 
                          size="small" 
                          sx={{ 
                            bgcolor: '#fff3cd', 
                            color: '#856404',
                            fontSize: '12px'
                          }} 
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      {item.checked ? (
                        <Chip 
                          label="Validé" 
                          size="small" 
                          sx={{ 
                            bgcolor: '#d4edda', 
                            color: '#155724',
                            fontSize: '12px'
                          }} 
                        />
                      ) : item.point === selectedPoint ? (
                        <Chip 
                          label="En cours" 
                          size="small" 
                          sx={{ 
                            bgcolor: '#cce5ff', 
                            color: '#0066cc',
                            fontSize: '12px'
                          }} 
                        />
                      ) : (
                        <Chip 
                          label="À tester" 
                          size="small" 
                          sx={{ 
                            bgcolor: '#fff', 
                            color: '#666',
                            border: '1px solid #e0e0e0',
                            fontSize: '12px'
                          }} 
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {isTestComplete() && (
          <Box sx={{ 
            mt: 3, 
            p: 3, 
            bgcolor: '#d4edda', 
            borderRadius: 2,
            border: '1px solid #c3e6cb'
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#155724',
                fontSize: '16px',
                fontWeight: 600,
                mb: 1
              }}
            >
              ✅ Test terminé avec succès !
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                color: '#155724',
                fontSize: '14px'
              }}
            >
              Tous les points ont été vérifiés. Vous pouvez maintenant valider le test.
            </Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        gap: 2, 
        p: 3, 
        pt: 0 
      }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="text"
            sx={{ 
              color: 'text.secondary',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              fontSize: '0.9rem'
            }}
          >
            Signaler anomalie
          </Button>
          <Button
            variant="text"
            sx={{ 
              color: 'text.secondary',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              fontSize: '0.9rem'
            }}
          >
            Mettre en pause
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button 
            onClick={onClose} 
            disabled={isSubmitting}
            variant="text"
            sx={{ 
              color: 'text.secondary',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              fontSize: '0.9rem'
            }}
          >
            Fermer
          </Button>
          <Button
            variant="text"
            disabled={!isTestComplete() || isSubmitting}
            onClick={onValidateTest}
            sx={{
              color: (!isTestComplete() || isSubmitting) ? '#ccc' : '#1976d2',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              fontSize: '0.9rem'
            }}
            startIcon={isSubmitting && <CircularProgress size={16} color="inherit" />}
          >
            {isSubmitting ? 'Validation...' : 'Valider le test'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default function ChecklistPopup({ open, onClose, pins, boatName, boatType }) {
  const [checklist, setChecklist] = useState([]);
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [selectedPoint, setSelectedPoint] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (pins?.length > 0) {
      const checklistData = pins.map((p, idx) => ({
        id: idx + 1,
        point: p.point,
        min: p.min,
        max: p.max,
        current: p.current || 0.0,
        checked: false,
        critical: p.critical || false,
        pinName: p.name || `Pince ${idx + 1}`,
        comment: p.comment || ''
      }));
      setChecklist(checklistData);

      const firstUnchecked = checklistData.find(item => !item.checked);
      if (firstUnchecked) {
        setSelectedPoint(firstUnchecked.point);
        setCurrentTestIndex(firstUnchecked.id - 1);
      }
    }
  }, [pins]);

  const handleValidateTest = async () => {
    try {
      if (!boatName || !boatType) {
        console.error('Données manquantes:', { boatName, boatType });
        throw new Error('Informations bateau manquantes');
      }

      setIsSubmitting(true);

      const testData = {
        boatName,
        boatType,
        testItems: checklist.map(item => ({
          point: item.point,
          pinName: item.pinName,
          min: item.min,
          max: item.max,
          current: item.current,
          critical: item.critical,
          checked: item.checked,
          comment: item.comment
        })),
        notes: `Test effectué le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`
      };

      const result = await authService.saveTest(testData);

      setNotification({
        open: true,
        message: `Test validé et ajouté à l'historique avec l'ID: ${result.data?.testId || 'N/A'}`,
        severity: 'success'
      });

      setTimeout(() => onClose(), 2000);
    } catch (error) {
      console.error('Erreur validation test:', error);
      setNotification({
        open: true,
        message: error.message || 'Erreur lors de la sauvegarde du test',
        severity: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth="lg" 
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
          <ChecklistContent 
            checklist={checklist}
            setChecklist={setChecklist}
            selectedPoint={selectedPoint}
            setSelectedPoint={setSelectedPoint}
            currentTestIndex={currentTestIndex}
            setCurrentTestIndex={setCurrentTestIndex}
            onClose={onClose}
            onValidateTest={handleValidateTest}
            isSubmitting={isSubmitting}
            boatName={boatName}
          />
        </DialogContent>
      </Dialog>

      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          severity={notification.severity} 
          onClose={() => setNotification({ ...notification, open: false })} 
          variant="filled"
          sx={{
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </>
  );
}