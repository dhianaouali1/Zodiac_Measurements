class AuthService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api';
    this.tokenKey = 'token';
    this.roleKey = 'role';
    this.userIdKey = 'userId';
  }

  // Récupérer le token
  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  // Vérifier si l'utilisateur est connecté
  isAuthenticated() {
    return !!this.getToken();
  }

  // Nettoyer les données de session
  clearSession() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.roleKey);
    localStorage.removeItem(this.userIdKey);
  }

  // Rediriger vers la page de connexion
  redirectToLogin() {
    this.clearSession();
    window.location.href = '/Auth';
  }

  // Effectuer une requête authentifiée avec fetch
  async authenticatedFetch(url, options = {}) {
    const token = this.getToken();
    
    if (!token) {
      this.redirectToLogin();
      throw new Error('Session expirée. Redirection vers la connexion...');
    }

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
        'Authorization': `Bearer ${token}`
      }
    };

    try {
      const response = await fetch(url, config);
      
      // Gestion spécifique des erreurs d'authentification
      if (response.status === 401) {
        console.warn('Token expiré, redirection vers login');
        this.redirectToLogin();
        throw new Error('Session expirée');
      }

      // Gestion des autres erreurs HTTP
      if (!response.ok) {
        let errorMessage = `Erreur HTTP ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          // Si on ne peut pas parser la réponse, garder le message par défaut
        }
        throw new Error(errorMessage);
      }

      return response;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Erreur de connexion au serveur');
      }
      throw error;
    }
  }

  // Vérifier la session utilisateur
  async checkSession() {
    try {
      const response = await this.authenticatedFetch(`${this.baseURL}/auth/sessions`);
      const userData = await response.json();
      
      return {
        user: {
          id: userData.id,
          name: userData.name,
          email: userData.email,
          role: userData.role
        }
      };
    } catch (error) {
      console.error('Erreur vérification session:', error);
      throw error;
    }
  }

  // Sauvegarder un test
  async saveTest(testData) {
    try {
      const response = await this.authenticatedFetch(`${this.baseURL}/tests`, {
        method: 'POST',
        body: JSON.stringify(testData)
      });
      
      return await response.json();
    } catch (error) {
      console.error('Erreur sauvegarde test:', error);
      throw error;
    }
  }

  // Récupérer les bateaux
  async getBoats() {
    try {
      const response = await this.authenticatedFetch(`${this.baseURL}/boats/get`);
      return await response.json();
    } catch (error) {
      console.error('Erreur récupération bateaux:', error);
      throw error;
    }
  }

  // Récupérer un bateau spécifique
  async getBoat(boatId) {
    try {
      const response = await this.authenticatedFetch(`${this.baseURL}/boats/${boatId}`);
      return await response.json();
    } catch (error) {
      console.error('Erreur récupération bateau:', error);
      throw error;
    }
  }

  // Déconnexion
  async signOut() {
    try {
      const token = this.getToken();
      
      if (token) {
        // Tentative de logout côté serveur
        await fetch(`${this.baseURL}/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.warn('Erreur logout serveur (ignorée):', error.message);
    } finally {
      // Nettoyage côté client dans tous les cas
      this.clearSession();
      window.location.href = '/Auth';
    }
  }
}

// Instance singleton
export const authService = new AuthService();
export default authService;