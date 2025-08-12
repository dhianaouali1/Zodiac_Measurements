import React, { useState } from "react"
import {
  Box,
  Button,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  IconButton,
  FormHelperText
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { MdOutlineRemoveRedEye } from "react-icons/md";
import { RiEyeCloseLine } from "react-icons/ri";
import logo from '../assets/logo.png'
import axios from "axios"

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Auth() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({ email: "", motDePasse: "" })
  const [formErrors, setFormErrors] = useState({ email: "", motDePasse: "" })

  // Validation d’un champ donné
  const validateField = (name, value) => {
    switch (name) {
      case "email":
        if (!value) return "Champ requis"
        if (!emailRegex.test(value)) return "Adresse email invalide"
        return ""
      case "motDePasse":
        if (!value) return "Champ requis"
        if (value.length < 8) return "Minimum 8 caractères"
        return ""
      default:
        return ""
    }
  }

  // Validation globale du formulaire
  const validateForm = () => {
    const errors = {
      email: validateField("email", formData.email),
      motDePasse: validateField("motDePasse", formData.motDePasse),
    }
    setFormErrors(errors)
    return errors
  }

  // Gestion soumission
const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  const errors = validateForm();
  if (errors.email || errors.motDePasse) return;

  try {
    console.log('Sending request:', formData);
    const response = await axios.post('http://localhost:5000/api/login', {
      email: formData.email,
      motDePasse: formData.motDePasse
    }, {
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true 
    });
    console.log('Response:', response.data);
    const { token, role, userId } = response.data;
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    if (userId) localStorage.setItem("userId", userId);
    if (role === "admin") navigate("/admin/dashboard");
    else if (role === "employe") navigate("/employe/test");
    else setError("Rôle inconnu. Contactez un administrateur.");
  } catch (err) {
    console.error('Login error:', err.response?.data || err.message);
    setError(err.response?.data?.message || "Email ou mot de passe invalide.");
  }
};
  const handleBlur = (e) => {
    const { name, value } = e.target
    setFormErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value)
    }))
  }

  return (
    <Box display="flex" height="100vh">
      <Box
        flex={1}
        display="flex"
        justifyContent="center"
        alignItems="center"
        bgcolor="white"
      >
        <img src={logo} alt="Logo" style={{ width: '60%', maxWidth: 400 }} />
      </Box>

      <Box
        flex={1}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        px={{ xs: 4, md: 12 }}
      >
        <Typography variant="h3" fontWeight="bold" mb={1}>
          Zodiac Nautic
        </Typography>

        <Typography fontSize={12} color="text.secondary">
          Ce système permet aux techniciens de Zodiac d’enregistrer, valider et archiver les tests électriques effectués sur les bateaux avant leur livraison.
          L’accès est réservé aux employés autorisés.
        </Typography>

        <Box mt={3} component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Adresse email"
            type="email"
            name="email"
            fullWidth
            required
            variant="outlined"
            placeholder="votre@email.com"
            margin="normal"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            onBlur={handleBlur}
            error={!!formErrors.email}
            helperText={formErrors.email}
          />

          <FormControl
            fullWidth
            variant="outlined"
            margin="normal"
            required
            error={!!formErrors.motDePasse}
          >
            <InputLabel htmlFor="motDePasse">Mot de passe</InputLabel>
            <OutlinedInput
              id="motDePasse"
              name="motDePasse"
              type={showPassword ? "text" : "password"}
              placeholder="Min. 8 caractères"
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(s => !s)} edge="end">
                    {showPassword ? <RiEyeCloseLine /> : <MdOutlineRemoveRedEye />}
                  </IconButton>
                </InputAdornment>
              }
              label="Mot de passe"
              value={formData.motDePasse}
              onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
              onBlur={handleBlur}
            />
              <FormHelperText>
                {formErrors.motDePasse}
              </FormHelperText>
          </FormControl>

          <Button
            variant="outlined"
            type="submit"
            fullWidth
            sx={{ borderRadius: 9999, textTransform: 'none', height: 48, mt: 2 }}
          >
            Se connecter
          </Button>

          {error && (
            <Typography fontSize={12} color="error" mt={1}>
              {error}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}
