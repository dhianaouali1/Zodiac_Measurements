import * as React from 'react';
import { Box, Typography, Grid, Card, CardContent, CardHeader, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { styled } from '@mui/material/styles';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[3],
  transition: 'transform 0.2s ease-in-out',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[6],
  },
}));

const DashboardContent = () => {
  const [stats, setStats] = React.useState({
    userCount: 0,
    testCount: 0,
    validTests: 0,
    invalidTests: 0,
    users: [],
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const userCount = { count: 1234 };
        const testCount = { count: 567 };
        const testStatus = { valid: 432, invalid: 135 };
        const users = [
          { id: 1, name: 'John Doe', email: 'john@example.com', password: '********', service: 'RH', lastTest: '2025-08-01', testValid: true },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', password: '********', service: 'Informatique', lastTest: '2025-07-28', testValid: false },
        ];

        setStats({
          userCount: userCount.count,
          testCount: testCount.count,
          validTests: testStatus.valid,
          invalidTests: testStatus.invalid,
          users,
        });
      } catch (error) {
        console.error('Erreur lors de la récupération des données du tableau de bord :', error);
      }
    };

    fetchData();
  }, []);

  return (
    <Box
      sx={{
        flexGrow: 1,
        p: { xs: 2, sm: 3, md: 4 },
        bgcolor: 'background.default',
      }}
    >
      <Typography
        variant="h4"
        gutterBottom
        color="text.primary"
        sx={{ fontWeight: 700, mb: 4 }}
      >
        Tableau de bord Zodiac
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardHeader
              avatar={<PeopleIcon color="primary" />}
              title="Utilisateurs"
              titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
            />
            <CardContent>
              <Typography variant="h4" color="text.primary">
                {stats.userCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Employés enregistrés
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardHeader
              avatar={<AssignmentIcon color="primary" />}
              title="Tests totaux"
              titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
            />
            <CardContent>
              <Typography variant="h4" color="text.primary">
                {stats.testCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tests effectués
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardHeader
              avatar={<CheckCircleIcon color="primary" />}
              title="Tests valides"
              titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
            />
            <CardContent>
              <Typography variant="h4" color="text.primary">
                {stats.validTests}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tests réussis
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StyledCard>
            <CardHeader
              avatar={<CancelIcon color="primary" />}
              title="Tests invalides"
              titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
            />
            <CardContent>
              <Typography variant="h4" color="text.primary">
                {stats.invalidTests}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tests échoués
              </Typography>
            </CardContent>
          </StyledCard>
        </Grid>
      </Grid>

      <Typography
        variant="h5"
        gutterBottom
        color="text.primary"
        sx={{ fontWeight: 600, mb: 2 }}
      >
        Historique des tests
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Mot de passe</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Dernier test</TableCell>
              <TableCell>Valide</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stats.users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.password}</TableCell>
                <TableCell>{user.service}</TableCell>
                <TableCell>{user.lastTest}</TableCell>
                <TableCell>{user.testValid ? 'Oui' : 'Non'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DashboardContent;
