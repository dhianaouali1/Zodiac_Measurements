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
import ConfigurationTestModal from "./ConfigurationTest"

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

const initialRows = [
  { id: 1, numeroSerie: 'BS-001', modele: 'Explorer 3000', date: '2025-08-01', statut: 'À tester' },
  { id: 2, numeroSerie: 'BS-002', modele: 'Voyager 200', date: '2025-08-02', statut: 'À tester' },
  { id: 3, numeroSerie: 'BS-003', modele: 'Navigator X', date: '2025-08-03', statut: 'À tester' },
  { id: 4, numeroSerie: 'BS-004', modele: 'Cruiser 1000', date: '2025-08-04', statut: 'À tester' },
];



function CustomToolbar({ settings, onSettingsChange }) {
  const [exportMenuOpen, setExportMenuOpen] = React.useState(false);
  const exportMenuTriggerRef = React.useRef(null);
  const [settingsMenuOpen, setSettingsMenuOpen] = React.useState(false);
  const settingsMenuTriggerRef = React.useRef(null);

  return (
    <Toolbar>
      <Typography fontWeight="medium" sx={{ flex: 1, mx: 0.5 }}>
        Liste des bateaux à tester
      </Typography>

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
    renderCell: () => (
      <Button
        variant="contained"
        color="primary"
        size="small"
        onClick={() => setOpenConfig(true)} // ouvre le modal au clic
      >
        Démarrer le test
      </Button>
    ),
  },
];

  React.useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  return (
    <div style={{ height: '100vh', width: '100%' }}>
      <DataGrid
        rows={initialRows}
        columns={columns}
        slots={{ toolbar: CustomToolbar }}
        slotProps={{
          toolbar: {
            settings,
            onSettingsChange: setSettings,
          },
        }}
        density={settings.density}
        showCellVerticalBorder={settings.showCellBorders}
        showColumnVerticalBorder={settings.showColumnBorders}
        showToolbar
        disableRowSelectionOnClick
        pageSizeOptions={[5, 10, 20]}
        pageSize={5}
        style={{ height: '100%' }}
      />

      <ConfigurationTestModal
        open={openConfig}
        onClose={() => setOpenConfig(false)}
      />
    </div>
  );
}

