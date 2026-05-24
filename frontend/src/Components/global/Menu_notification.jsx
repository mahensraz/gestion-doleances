import React, { useState, useEffect } from "react";
import {
  Box,
  Menu,
  MenuItem,
  IconButton,
  Badge,
  Button,
  Typography,
} from "@mui/material";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import { tokens } from "../../theme";
import { useTheme } from "@mui/material";

export default function NotificationsMenu() {
  const [anchorEl, setAnchorEl] = useState(null); // État pour le menu
  const [notifications, setNotifications] = useState([]); // Notifications
  const open = Boolean(anchorEl);

  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const unreadCount = notifications.filter((n) => n.statut === "non lu").length; // Nombre de notifications non lues

  // Fonction pour ouvrir le menu
  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  // Fonction pour fermer le menu
  const handleClose = () => {
    setAnchorEl(null);
  };

  // Fonction pour marquer toutes les notifications comme lues
  const markAllAsRead = async () => {
    try {
      const id_user = localStorage.getItem("id");

      const response = await fetch(
        `http://localhost:8000/api/notifications/mark-all-read/${id_user}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((notification) => ({ ...notification, statut: "lu" }))
        );
      } else {
        console.error("Erreur lors du marquage des notifications.");
      }
    } catch (error) {
      console.error("Erreur lors du marquage des notifications comme lues :", error);
    }
  };

  // Marquer une seule notification comme lue
  const markAsRead = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/notifications/mark-read/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === id
              ? { ...notification, statut: "lu" }
              : notification
          )
        );
      } else {
        console.error("Erreur lors du marquage de la notification.");
      }
    } catch (error) {
      console.error("Erreur lors du marquage de la notification :", error);
    }
  };

  // Récupère les notifications de l'utilisateur
  useEffect(() => {
    const fetchNotifications = async () => {
      const id_user = localStorage.getItem("id");
      if (id_user) {
        try {
          const response = await fetch(
            `http://localhost:8000/api/notifications/${id_user}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            }
          );
          const data = await response.json();
          setNotifications(data.notifications);
        } catch (error) {
          console.error("Erreur lors de la récupération des notifications :", error);
        }
      }
    };

    fetchNotifications();
  }, []);

  return (
    <React.Fragment>
      {/* Icône avec le badge pour afficher le menu */}
      <IconButton onClick={handleOpen}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsOutlinedIcon />
        </Badge>
      </IconButton>

      {/* Menu des notifications */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: 300,
            maxHeight: 400, // Limite la hauteur avec barre de défilement
            overflowY: "auto", // Active le défilement
          },
        }}
      >
        {/* Liste des notifications */}
        {notifications.length === 0 ? (
          <Typography variant="body2" sx={{ padding: 2, textAlign: "center" }}>
            Aucune notification
          </Typography>
        ) : (
          notifications.map((notification) => (
            <MenuItem
              key={notification.id}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                whiteSpace: "normal",
                backgroundColor:
                  notification.statut === "non lu"
                    ? colors.blueAccent[700]
                    : colors.blueAccent[200],
              }}
              onClick={() => markAsRead(notification.id)}
            >
              <Typography>{notification.message}</Typography>
              {notification.statut === "non lu" && (
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    bgcolor: "blue",
                    borderRadius: "50%",
                  }}
                />
              )}
            </MenuItem>
          ))
        )}

        {/* Bouton pour marquer toutes comme lues */}
        <Box sx={{ padding: 1 }}>
          <Button
            fullWidth
            variant="contained"
            sx={{
              bgcolor: colors.redAccent[500],
              "&:hover": { bgcolor: colors.redAccent[600] },
            }}
            onClick={markAllAsRead}
          >
            Marquer tout comme lu
          </Button>
        </Box>
      </Menu>
    </React.Fragment>
  );
}
