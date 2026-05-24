import { Box, IconButton, Badge, useTheme } from "@mui/material";
import InputBase from "@mui/material/InputBase";
import { ColorModeContext, tokens } from "../../theme";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { useContext, useState, useEffect } from "react";
import AccountMenu from "./ProfileDropDown";
import NotificationsMenu from "./Menu_notification";

const Topbar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const colorMode = useContext(ColorModeContext);
  const [notifications, setNotifications] = useState([]); // Notifications

  // État pour stocker le nombre de notifications non lues
  const [unreadCount, setUnreadCount] = useState(0);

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


  // Utilisation d'un effet pour récupérer le nombre de notifications non lues
  useEffect(() => {
    // Récupérer l'ID de l'utilisateur connecté depuis le localStorage
    const id_user = localStorage.getItem("id");

    console.log(id_user);
    

    if (id_user) {
      // Fonction pour récupérer le nombre de notifications non lues depuis l'API
      const fetchNotifications = async () => {
        try {
          const response = await fetch(`http://localhost:8000/api/notifications/unread-count/${id_user}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });
          const data = await response.json();
          setUnreadCount(data.unreadCount); // Met à jour le nombre de notifications
        } catch (error) {
          console.error("Erreur lors de la récupération des notifications :", error);
        }
      };

      fetchNotifications();
    }
  }, []);

  return (
    <Box display="flex" justifyContent="space-between" p={2}>
      {/* Barre de recherche */}
      <Box
        display="flex"
        backgroundColor={colors.primary[400]}
        borderRadius="3px"
      >
        <InputBase sx={{ ml: 2, flex: 1 }} placeholder="Recherche" />
        <IconButton type="button" sx={{ p: 1 }}>
          <SearchIcon />
        </IconButton>
      </Box>

      {/* Icônes */}
      <Box display="flex">
        {/* Icône pour basculer le mode (clair/sombre) */}
        <IconButton type="button" onClick={colorMode.toggleColorMode}>
          {theme.palette.mode === "dark" ? (
            <DarkModeOutlinedIcon />
          ) : (
            <LightModeOutlinedIcon />
          )}
        </IconButton>

        {/* Icône des notifications avec le badge affichant le nombre de non-lus */}
        <IconButton type="button">
            <NotificationsMenu />
        </IconButton>

        {/* Icône des paramètres */}
        {/* <IconButton type="button">
          <SettingsOutlinedIcon />
        </IconButton> */}

        {/* Menu déroulant du profil */}
        <IconButton type="button" onClick={markAllAsRead}>
          <AccountMenu />
        </IconButton>
      </Box>
    </Box>
  );
};

export default Topbar;
