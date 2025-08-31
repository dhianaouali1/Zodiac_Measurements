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
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ email: "", motDePasse: "" })
  const [formErrors, setFormErrors] = useState({ email: "", motDePasse: "" })

  // Validation d'un champ donné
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

  // Nettoyage du localStorage avant connexion
  const clearAuthData = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    console.log('localStorage nettoyé');
  }

  // Gestion soumission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    const errors = validateForm();
    if (errors.email || errors.motDePasse) {
      setLoading(false);
      return;
    }

    // Nettoyer les données d'auth existantes
    clearAuthData();

    try {
      console.log('Envoi de la requête:', formData);
      
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: formData.email,
        motDePasse: formData.motDePasse
      }, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
        timeout: 10000 // Timeout de 10 secondes
      });

      console.log('Réponse complète:', response);
      console.log('Data de la réponse:', response.data);

      // Vérifier si la réponse contient les données attendues
      if (!response.data) {
        throw new Error("Réponse vide du serveur");
      }

      const { token, role, userId } = response.data;

      // Vérifications de sécurité
      if (!token) {
        throw new Error("Token manquant dans la réponse");
      }
      if (!role) {
        throw new Error("Rôle manquant dans la réponse");
      }

      console.log('Token reçu:', token);
      console.log('Role reçu:', role);
      console.log('UserId reçu:', userId);

      // Stocker les données d'authentification
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      if (userId) {
        localStorage.setItem("userId", userId);
      }

      // Vérifier que le stockage a fonctionné
      const storedToken = localStorage.getItem("token");
      const storedRole = localStorage.getItem("role");
      const storedUserId = localStorage.getItem("userId");

      console.log('Token stocké:', storedToken);
      console.log('Role stocké:', storedRole);
      console.log('UserId stocké:', storedUserId);

      if (!storedToken) {
        throw new Error("Erreur lors du stockage du token");
      }

      // Navigation selon le rôle
      console.log('Navigation en cours...');
      if (role === "admin") {
        console.log('Redirection vers admin/dashboard');
        navigate("/admin/dashboard");
      } else if (role === "employe") {
        console.log('Redirection vers employe');
        navigate("/employe");
      } else {
        console.log('Rôle inconnu:', role);
        setError("Rôle inconnu. Contactez un administrateur.");
      }

    } catch (err) {
      console.error('Erreur de connexion complète:', err);
      console.error('Type d\'erreur:', err.name);
      console.error('Message d\'erreur:', err.message);
      
      if (err.response) {
        console.error('Données de réponse d\'erreur:', err.response.data);
        console.error('Status de réponse d\'erreur:', err.response.status);
        setError(err.response.data?.message || `Erreur ${err.response.status}: ${err.response.statusText}`);
      } else if (err.request) {
        console.error('Pas de réponse reçue:', err.request);
        setError("Impossible de contacter le serveur. Vérifiez votre connexion.");
      } else {
        console.error('Erreur de configuration:', err.message);
        setError(err.message || "Une erreur inattendue s'est produite.");
      }
      
      // Nettoyer en cas d'erreur
      clearAuthData();
    } finally {
      setLoading(false);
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
    <Box display="flex" height="100vh" maxWidth="1400px" mx="auto">
      {/* Section Logo - 55% de la largeur */}
      <Box
        sx={{ width: '55%' }}
        display="flex"
        justifyContent="center"
        alignItems="center"
        bgcolor="white"
      >
        <img src={logo} alt="Logo" style={{ width: '60%', maxWidth: 400 }} />
      </Box>

      {/* Section Formulaire - 45% de la largeur */}
      <Box
        sx={{ width: '45%' }}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="flex-start"
        px={{ xs: 4, sm: 6, md: 8 }}
      >
        {/* Titre principal */}
        <Typography 
          sx={{ 
            fontSize: { xs: '64px', md: '80px', lg: '85px' },
            fontWeight: 700,
            lineHeight: 1,
            color: '#0f1419',
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            letterSpacing: '-0.03em',
            mb: 2,
            whiteSpace: 'nowrap'
          }}
        >
          Zodiac Nautic
        </Typography>

        {/* Description du système */}
        <Typography 
          fontSize={12} 
          color="text.secondary" 
          sx={{ 
            maxWidth: 800,
            mb: 4,
            lineHeight: 1.5
          }}
        >
          Ce système permet aux techniciens de Zodiac d'enregistrer, valider et archiver les tests électriques effectués sur les bateaux avant leur livraison.
        </Typography>

        {/* Formulaire */}
        <Box sx={{ width: '100%', maxWidth: 300 }}>
          <Box component="form" onSubmit={handleSubmit} noValidate>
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
              disabled={loading}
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
                disabled={loading}
                endAdornment={
                  <InputAdornment position="end">
                    <IconButton 
                      onClick={() => setShowPassword(s => !s)} 
                      edge="end"
                      disabled={loading}
                    >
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
              variant="contained"
              type="submit"
              fullWidth
              disabled={loading}
              sx={{ 
                borderRadius: 9999, 
                textTransform: 'none', 
                height: 43, 
                mt: 3,
                mb: 2,
                bgcolor: '#0f1419',
                '&:hover': {
                  bgcolor: '#2c3640'
                },
                '&:disabled': {
                  bgcolor: '#cfd9de'
                }
              }}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </Button>

            <Button
              variant="outlined"
              fullWidth
              disabled={loading}
              onClick={() => {/* Logique mot de passe oublié */}}
              sx={{ 
                borderRadius: 9999, 
                textTransform: 'none', 
                height: 43,
                borderColor: '#cfd9de',
                color: '#0f1419',
                '&:hover': {
                  bgcolor: '#f7f9fa',
                  borderColor: '#cfd9de'
                },
                '&:disabled': {
                  borderColor: '#e1e8ed',
                  color: '#8899a6'
                }
              }}
            >
              Mot de passe oublié?
            </Button>

            {error && (
              <Typography fontSize={12} color="error" mt={1} sx={{ wordWrap: 'break-word' }}>
                {error}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}