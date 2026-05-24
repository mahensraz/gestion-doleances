import React from 'react';
import { Navigate } from 'react-router-dom';

// roleRequired: rôle nécessaire pour accéder à cette route (par ex. "admin", "technicien", "plaignant")
const ProtectedRoute = ({ children, roleRequired }) => {
  const userRole = localStorage.getItem('role'); // Récupère le rôle stocké de l'utilisateur

  if (!userRole) {
    // Si l'utilisateur n'est pas connecté, redirige vers la page de connexion
    return <Navigate to="/" />;
  }

  if (userRole !== roleRequired) {
    // Si l'utilisateur n'a pas le bon rôle, vous pouvez rediriger vers une page d'accès refusé ou un autre dashboard
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
