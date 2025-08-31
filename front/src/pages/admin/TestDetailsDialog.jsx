import React from 'react';
import {
  Box, Typography, Button, Dialog, DialogContent,
  Grid, List, ListItem, ListItemIcon, ListItemText, Chip
} from '@mui/material';
import { CheckBox, CheckBoxOutlineBlank, DirectionsBoat, Assignment } from '@mui/icons-material';

const TestDetailsDialog = ({ open, onClose, test, generatePDF, pdfLoading, getTestStatus, formatDate }) => {
  if (!test) return null;

  const testStats = {
    total: test.testItems?.length || 0,
    passed: test.testItems?.filter(item => item.checked)?.length || 0,
    failed: test.testItems?.filter(item => !item.checked)?.length || 0,
    criticalFailed: test.testItems?.filter(item => item.critical && !item.checked)?.length || 0
  };

  const status = getTestStatus(test);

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
              <DirectionsBoat sx={{ fontSize: 40, color: '#1976d2' }} />
            </Box>
          </Box>
          <Box sx={{ textAlign: 'center', pb: 3, px: 3 }}>
            <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>
              Détails du test
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Informations complètes sur le test effectué pour ce bateau.
            </Typography>
          </Box>

          <Box sx={{ px: 3, pb: 2 }}>
            <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
              <strong>Nom du bateau:</strong> {test.boatName || 'N/A'}
            </Typography>
            <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
              <strong>Type:</strong> {test.boatType || 'N/A'}
            </Typography>
            <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
              <strong>Date de création:</strong> {formatDate(test.createdAt)}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Typography variant="body1" color="text.primary">
                <strong>Statut:</strong>
              </Typography>
              <Chip
                icon={status.icon}
                label={status.status}
                color={status.color}
                size="small"
                variant="filled"
              />
            </Box>
          </Box>

          <Box sx={{ px: 3, pb: 2 }}>
            <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
              <strong>Résumé:</strong> {testStats.passed} réussis sur {testStats.total} éléments testés.
            </Typography>
            {testStats.criticalFailed > 0 && (
              <Typography variant="body1" color="error.main" sx={{ mb: 1 }}>
                <strong>Attention:</strong> {testStats.criticalFailed} élément(s) critique(s) en échec.
              </Typography>
            )}
          </Box>

          {test.testItems && test.testItems.length > 0 && (
            <Box sx={{ px: 3, pb: 2 }}>
              <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
                <strong>Éléments testés:</strong>
              </Typography>
              <Box sx={{ maxHeight: 200, overflowY: 'auto', border: '1px solid #e0e0e0', borderRadius: 1, bgcolor: '#fafafa' }}>
                <List dense>
                  {test.testItems.map((item, index) => (
                    <ListItem key={index} sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {item.checked ? (
                          <CheckBox sx={{ fontSize: 18, color: 'green' }} />
                        ) : (
                          <CheckBoxOutlineBlank sx={{ fontSize: 18, color: item.critical ? 'error.main' : 'grey.500' }} />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="body2" color="text.primary">
                            {item.name || `Élément ${index + 1}`}
                            {item.critical && (
                              <Chip 
                                label="Critique" 
                                size="small" 
                                color="error" 
                                variant="outlined"
                                sx={{ ml: 1, height: 20, fontSize: '0.7rem' }}
                              />
                            )}
                          </Typography>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            </Box>
          )}

          <Box sx={{ px: 3, pb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ 
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              textAlign: 'center',
              wordBreak: 'break-all'
            }}>
              ID: {test._id}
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
                color: 'text.secondary',
                textTransform: 'uppercase',
                fontWeight: 'bold',
                fontSize: '0.9rem'
              }}
            >
              Fermer
            </Button>
            <Button
              onClick={() => { generatePDF(test._id); onClose(); }}
              disabled={pdfLoading[test._id]}
              variant="text"
              sx={{ 
                color: '#1976d2',
                textTransform: 'uppercase',
                fontWeight: 'bold',
                fontSize: '0.9rem'
              }}
            >
              {pdfLoading[test._id] ? 'Génération...' : 'Générer PDF'}
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default TestDetailsDialog;