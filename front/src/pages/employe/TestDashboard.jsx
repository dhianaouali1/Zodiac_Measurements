import React,{useState, useEffect} from "react"
import axios from "axios"
import {
  Box,
  TextField,
  IconButton,
  Toolbar,
  InputAdornment,
  AppBar,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  TablePagination
} from "@mui/material"
import SearchIcon from "@mui/icons-material/Search"
import MoreVertIcon from "@mui/icons-material/MoreVert"
import { BsJustify } from "react-icons/bs"

export default function TestDashboard (){
  const [bateaux, setBateaux] = useState([])

  useEffect(() => {
    axios.get("http://localhost:5000/api/bateaux")
    .then(res => setBateaux(res.data))
    .catch(err => console.error("Erreur API: ", err))
  },[])

  const handleDemarrerTest = (id) => {
    axios.post(`http://localhost:5000/api/bateaux/${id}/test`)
    .then(res => {
      alert(res.data.message)
      setBateaux(prev => 
        prev.map(b => b.id === id ? {...b, statut: "En test"} : b)
      )
    })
  }
  return(
    <Box>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar sx={{ justifyContent: "space-between"}}> 
          <Box sx={{ flex: 1, mx: 5 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Bateau à tester"
              variant="standard"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small"/>
                  </InputAdornment>
                )
              }}
            />
          </Box>
          <Box>
            <IconButton>
              <MoreVertIcon/>
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <TableContainer>
        <Table sx={{ width: "100%", tableLayout: "fixed" }}>
          <TableHead>
            <TableRow>
              <TableCell align="center">Numéro de série</TableCell>
              <TableCell align="center">Modèle</TableCell>
              <TableCell align="center">Statut</TableCell>
              <TableCell align="center">Date</TableCell>
              <TableCell align="center">Démarrer test</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bateaux.map(b => (
              <TableRow key={b.id}> 
                <TableCell align="center">{b.numeroSerie}</TableCell>
                <TableCell align="center">{b.modele}</TableCell>
                <TableCell align="center">{b.statut}</TableCell>
                <TableCell align="center">{b.date}</TableCell>
                <TableCell align="center">
                  <button onClick={() => handleDemarrerTest(b.id)}>
                    Démarrer
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>         
        </Table>
      </TableContainer>
    </Box>
  )
}