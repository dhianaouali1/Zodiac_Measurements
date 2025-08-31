import * as React from 'react';
import { styled } from '@mui/material/styles';
import {
  DataGrid,
  Toolbar,
  ToolbarButton,
  ColumnsPanelTrigger,
  FilterPanelTrigger,
  ExportCsv,
  ExportPrint,
  QuickFilter,
  QuickFilterControl,
  QuickFilterClear,
  QuickFilterTrigger,
} from '@mui/x-data-grid';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import Badge from '@mui/material/Badge';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import FilterListIcon from '@mui/icons-material/FilterList';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import CancelIcon from '@mui/icons-material/Cancel';
import SearchIcon from '@mui/icons-material/Search';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SettingsIcon from '@mui/icons-material/Settings';
import CheckIcon from '@mui/icons-material/Check';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import ConfigurationTestModal from "./ConfigurationTest";
import SimpleAppBar from '../layouts/AppBar';
import { authService } from '../../services/authService';

const DENISTY_OPTIONS = [
  { label: 'Compact density', value: 'compact' },
  { label: 'Standard density', value: 'standard' },
  { label: 'Comfortable density', value: 'comfortable' },
];

const SETTINGS_STORAGE_KEY = 'mui-data-grid-settings';

const SETTINGS_DEFAULT = {
  density: 'standard',
  showCellBorders: false,
  showColumnBorders: false,
};

const getInitialSettings = () => {
  try {
    const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return storedSettings ? JSON.parse(storedSettings) : SETTINGS_DEFAULT;
  } catch (error) {
    return SETTINGS_DEFAULT;
  }
};

const StyledQuickFilter = styled(QuickFilter)({
  display: 'grid',
  alignItems: 'center',
});

const StyledToolbarButton = styled(ToolbarButton)(({ theme, ownerState }) => ({
  gridArea: '1 / 1',
  width: 'min-content',
  height: 'min-content',
  zIndex: 1,
  opacity: ownerState.expanded ? 0 : 1,
  pointerEvents: ownerState.expanded ? 'none' : 'auto',
  transition: theme.transitions.create(['opacity']),
}));

const StyledTextField = styled(TextField)(({ theme, ownerState }) => ({
  gridArea: '1 / 1',
  overflowX: 'clip',
  width: ownerState.expanded ? 260 : 'var(--trigger-width)',
  opacity: ownerState.expanded ? 1 : 0,
  transition: theme.transitions.create(['width', 'opacity']),
}));

function CustomToolbar({ settings, onSettingsChange }) {
  const [exportMenuOpen, setExportMenuOpen] = React.useState(false);
  const exportMenuTriggerRef = React.useRef(null);
  const [settingsMenuOpen, setSettingsMenuOpen] = React.useState(false);
  const settingsMenuTriggerRef = React.useRef(null);

  return (
    <Toolbar>
      <Tooltip title="Colonnes">
        <ColumnsPanelTrigger render={<ToolbarButton />}>
          <ViewColumnIcon fontSize="small" />
        </ColumnsPanelTrigger>
      </Tooltip>

      <Tooltip title="Filtres">
        <FilterPanelTrigger
          render={(props, state) => (
            <ToolbarButton {...props} color="default">
              <Badge badgeContent={state.filterCount} color="primary" variant="dot">
                <FilterListIcon fontSize="small" />
              </Badge>
            </ToolbarButton>
          )}
        />
      </Tooltip>

      <Divider orientation="vertical" variant="middle" flexItem sx={{ mx: 0.5 }} />
      <Tooltip title="Exporter">
        <ToolbarButton
          ref={exportMenuTriggerRef}
          id="export-menu-trigger"
          aria-controls="export-menu"
          aria-haspopup="true"
          aria-expanded={exportMenuOpen ? 'true' : undefined}
          onClick={() => setExportMenuOpen(true)}
        >
          <FileDownloadIcon fontSize="small" />
        </ToolbarButton>
      </Tooltip>

      <Menu
        id="export-menu"
        anchorEl={exportMenuTriggerRef.current}
        open={exportMenuOpen}
        onClose={() => setExportMenuOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          list: {
            'aria-labelledby': 'export-menu-trigger',
          },
        }}
      >
        <ExportPrint render={<MenuItem />} onClick={() => setExportMenuOpen(false)}>
          Imprimer
        </ExportPrint>
        <ExportCsv render={<MenuItem />} onClick={() => setExportMenuOpen(false)}>
          Télécharger en CSV
        </ExportCsv>
      </Menu>

      <Tooltip title="Paramètres">
        <ToolbarButton
          ref={settingsMenuTriggerRef}
          id="settings-menu-trigger"
          aria-controls="settings-menu"
          aria-haspopup="true"
          aria-expanded={settingsMenuOpen ? 'true' : undefined}
          onClick={() => setSettingsMenuOpen(true)}
        >
          <SettingsIcon fontSize="small" />
        </ToolbarButton>
      </Tooltip>

      <Menu
        id="settings-menu"
        anchorEl={settingsMenuTriggerRef.current}
        open={settingsMenuOpen}
        onClose={() => setSettingsMenuOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          list: {
            'aria-labelledby': 'settings-menu-trigger',
          },
        }}
      >
        {DENISTY_OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            onClick={() => {
              onSettingsChange((currentSettings) => ({
                ...currentSettings,
                density: option.value,
              }));
              setSettingsMenuOpen(false);
            }}
          >
            <ListItemIcon>
              {settings.density === option.value && <CheckIcon fontSize="small" />}
            </ListItemIcon>
            <ListItemText>{option.label}</ListItemText>
          </MenuItem>
        ))}
        <Divider />
        <MenuItem
          onClick={() => {
            onSettingsChange((currentSettings) => ({
              ...currentSettings,
              showColumnBorders: !currentSettings.showColumnBorders,
            }));
            setSettingsMenuOpen(false);
          }}
        >
          <ListItemIcon>
            {settings.showColumnBorders && <CheckIcon fontSize="small" />}
          </ListItemIcon>
          <ListItemText>Afficher les bordures de colonnes</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSettingsChange((currentSettings) => ({
              ...currentSettings,
              showCellBorders: !currentSettings.showCellBorders,
            }));
            setSettingsMenuOpen(false);
          }}
        >
          <ListItemIcon>
            {settings.showCellBorders && <CheckIcon fontSize="small" />}
          </ListItemIcon>
          <ListItemText>Afficher les bordures de cellules</ListItemText>
        </MenuItem>
      </Menu>

      <Box sx={{ flex: 1 }} />

      <StyledQuickFilter>
        <QuickFilterTrigger
          render={(triggerProps, state) => (
            <Tooltip title="Recherche" enterDelay={0}>
              <StyledToolbarButton
                {...triggerProps}
                ownerState={{ expanded: state.expanded }}
                color="default"
                aria-disabled={state.expanded}
              >
                <SearchIcon fontSize="small" />
              </StyledToolbarButton>
            </Tooltip>
          )}
        />
        <QuickFilterControl
          render={({ ref, ...controlProps }, state) => (
            <StyledTextField
              {...controlProps}
              ownerState={{ expanded: state.expanded }}
              inputRef={ref}
              aria-label="Recherche"
              placeholder="Rechercher..."
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: state.value ? (
                    <InputAdornment position="end">
                      <QuickFilterClear
                        edge="end"
                        size="small"
                        aria-label="Effacer"
                        material={{ sx: { marginRight: -0.75 } }}
                      >
                        <CancelIcon fontSize="small" />
                      </QuickFilterClear>
                    </InputAdornment>
                  ) : null,
                  ...controlProps.slotProps?.input,
                },
                ...controlProps.slotProps,
              }}
            />
          )}
        />
      </StyledQuickFilter>
    </Toolbar>
  );
}

export default function TableauBateaux() {
  const [settings, setSettings] = React.useState(getInitialSettings());
  const [openConfig, setOpenConfig] = React.useState(false);
  const [boats, setBoats] = React.useState([]);
  const [selectedBoatId, setSelectedBoatId] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const fetchBoats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await authService.getBoats();
      const rows = data.map((boat, index) => ({
        id: boat._id,
        numeroSerie: `BS-${index + 1}`,
        modele: boat.nom,
        date: new Date().toISOString().split('T')[0],
        statut: 'À tester',
      }));
      setBoats(rows);
    } catch (error) {
      console.error('Erreur récupération bateaux:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchBoats();
  }, []);

  React.useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const columns = [
    { field: 'numeroSerie', headerName: 'Numéro de série', flex: 1 },
    { field: 'modele', headerName: 'Modèle', flex: 1 },
    { field: 'date', headerName: 'Date', flex: 1 },
    { field: 'statut', headerName: 'Statut', flex: 1 },
    {
      field: 'actions',
      headerName: '',
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Button
          variant="contained"
          color="primary"
          size="small"
          onClick={() => {
            setSelectedBoatId(params.row.id); 
            setOpenConfig(true);
          }}
        >
          Démarrer le test
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <Box sx={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <Typography>Chargement des bateaux...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      height: '100vh', 
      width: '100vw',
      display: 'flex', 
      flexDirection: 'column', 
      backgroundColor: '#ffffffff', 
      margin: 0, 
      padding: 0,
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0
    }}>
      <SimpleAppBar />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        <Box sx={{ px: 3, py: 5 }}>
          <Typography variant="h5" fontWeight="bold" mb={1}>
            Tableau des bateaux
          </Typography>
          <Typography fontSize={12} color="text.secondary" sx={{ maxWidth: 800 }}>
            Cette section répertorie les bateaux enregistrés dans le système.  
            Les techniciens peuvent y consulter les détails de chaque unité, 
            lancer les tests électriques et générer les rapports nécessaires 
            avant la validation finale et la livraison.
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mt: 2, maxWidth: 800 }}>
              {error}
            </Alert>
          )}
        </Box>

        <Box sx={{ flex: 1, px: 3, pb: 3, minHeight: 0, overflow: 'hidden' }}>
          <DataGrid
            rows={boats}
            columns={columns}
            slots={{ toolbar: CustomToolbar }}
            slotProps={{ toolbar: { settings, onSettingsChange: setSettings } }}
            density={settings.density}
            showCellVerticalBorder={settings.showCellBorders}
            showColumnVerticalBorder={settings.showColumnBorders}
            showToolbar
            disableRowSelectionOnClick
            pageSizeOptions={[5, 10, 20]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={{ height: '100%', width: '100%', backgroundColor: 'white', '& .MuiDataGrid-main': { borderRadius: 1 } }}
          />
        </Box>
      </Box>

      <ConfigurationTestModal
        open={openConfig}
        onClose={() => setOpenConfig(false)}
        boatId={selectedBoatId}
      />
    </Box>
  );
}