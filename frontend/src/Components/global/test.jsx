import React, { useState, useEffect } from "react";
import {
  Box,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  Tooltip,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";

export default function NotificationsMenu() {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ouvrir le menu
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  // Fermer le menu
  const handleClose = () => {
    setAnchorEl(null);
  };

  // Récupérer les notifications non lues
  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      const id_user = localStorage.getItem("id"); // ID de l'utilisateur connecté
      try {
        const response = await fetch(`http://localhost:8000/api/notifications/${id_user}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });
        const data = await response.json();
        setNotifications(data.notifications); // Mise à jour des notifications
      } catch (error) {
        console.error("Erreur lors de la récupération des notifications :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // Fonction pour marquer toutes les notifications comme lues
  const markAllAsRead = async () => {
    const id_user = localStorage.getItem("id");
    try {
      const response = await fetch(`/api/notifications/mark-all-read/${id_user}`, {
        method: "POST",
      });
      if (response.ok) {
        setNotifications((prev) =>
          prev.map((notif) => ({ ...notif, statut: "lu" }))
        ); // Marque toutes les notifications comme lues localement
      } else {
        console.error("Erreur lors du marquage des notifications.");
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
    }
  };

  return (
    <React.Fragment>
      <Tooltip title="Notifications">
        <IconButton
          onClick={handleClick}
          size="small"
          aria-controls={open ? "notifications-menu" : undefined}
          aria-haspopup="true"
          aria-expanded={open ? "true" : undefined}
        >
          <NotificationsIcon />
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        id="notifications-menu"
        open={open}
        onClose={handleClose}
        PaperProps={{
          style: {
            maxHeight: "400px", // Limite la hauteur du menu
            width: "300px",
            overflowY: "auto", // Ajout de la barre de défilement si nécessaire
          },
        }}
      >
        <Box px={2} py={1}>
          <Typography variant="h6">Notifications</Typography>
        </Box>
        <Divider />

        {/* Affichage des notifications */}
        {loading ? (
          <Typography textAlign="center" p={2}>
            Chargement...
          </Typography>
        ) : notifications.length === 0 ? (
          <Typography textAlign="center" p={2}>
            Aucune notification
          </Typography>
        ) : (
          notifications.map((notif, index) => (
            <MenuItem key={index} divider={!notif.statut.includes("lu")}>
              <Avatar sx={{ bgcolor: notif.statut === "non lu" ? "blue" : "gray", mr: 2 }}>
                N
              </Avatar>
              <Box>
                <Typography variant="body1">{notif.message}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(notif.created_at).toLocaleString()}
                </Typography>
              </Box>
            </MenuItem>
          ))
        )}
        <Divider />
        <Box textAlign="center" p={1}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={markAllAsRead}
          >
            Tout marquer comme lu
          </Button>
        </Box>
      </Menu>
    </React.Fragment>
  );
}
