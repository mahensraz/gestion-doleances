import * as React from "react";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
//import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import PersonAdd from "@mui/icons-material/PersonAdd";
import Send from "@mui/icons-material/Send";
//import Settings from "@mui/icons-material/Settings";
import Logout from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";
import Map from "@mui/icons-material/Map";


export default function AccountMenu() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const navigate = useNavigate();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClickAdd = () => {
    navigate("/admin.com/AddTechnicien");
  };
  const handleClickSoumission = () => {
    navigate("/plaignant.com/AddDoleance");
  };
  const handleClickMap = () => {
    navigate("/technicien.com/map2");
  };

  const nom = localStorage.getItem("nom");
  const prenom = localStorage.getItem("prenom");
  const email = localStorage.getItem("email");
  const image = localStorage.getItem("image");


  // Fonction pour gérer la déconnexion
  const handleLogout = async () => {
    try {
      // Appel de l'API de déconnexion
      const response = await fetch("http://localhost:8000/api/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        // Supprimez le token du localStorage en cas de succès
        // Supprime les informations de l'utilisateur du localStorage
        localStorage.removeItem("token");
        localStorage.removeItem("nom");
        localStorage.removeItem("prenom");
        localStorage.removeItem("email");
        localStorage.removeItem("role");
        setAnchorEl(null); // Fermez le menu
        navigate("/"); // Redirigez vers la page de connexion
      } else {
        console.error("La déconnexion a échoué.");
      }
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    }
  };

  return (
    <React.Fragment>
      <Box sx={{ display: "flex", alignItems: "center", textAlign: "center" }}>
        <Tooltip title="Account settings">
          <IconButton
            onClick={handleClick}
            size="small"
            aria-controls={open ? "account-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={open ? "true" : undefined}
          >
            <Avatar sx={{ width: 25, height: 25 }}>
              <img
                alt="logo"
                width="25px"
                height="25px"
                src={`http://127.0.0.1:8000/storage/user/${image}`}
                style={{
                  cursor: "pointer",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            </Avatar>
          </IconButton>
        </Tooltip>
      </Box>
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              overflow: "visible",
              filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
              mt: 1.5,
              "& .MuiAvatar-root": {
                width: 32,
                height: 32,
                ml: -0.5,
                mr: 1,
              },
              "&::before": {
                content: '""',
                display: "block",
                position: "absolute",
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: "background.paper",
                transform: "translateY(-50%) rotate(45deg)",
                zIndex: 0,
              },
            },
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <MenuItem onClick={handleClose}>
          <Avatar sx={{ width: 25, height: 25 }}>
            <img
              alt="logo"
              width="25px"
              height="25px"
              src={`http://127.0.0.1:8000/storage/user/${image}`}
              style={{
                cursor: "pointer",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          </Avatar>
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <h3 style={{ margin: 0 }}>
              {nom} {prenom}
            </h3>
            <span style={{ fontSize: "0.875rem", color: "gray" }}>{email}</span>
          </Box>
        </MenuItem>
        {/* <MenuItem onClick={handleClose}>
          <Avatar /> My account
        </MenuItem> */}
        <Divider />
        {localStorage.getItem("role") === "admin" && (
          <MenuItem onClick={handleClickAdd}>
            <ListItemIcon>
              <PersonAdd fontSize="small" />
            </ListItemIcon>
            Ajouter un technicien
          </MenuItem>
        )}
        {localStorage.getItem("role") === "plaignant" && (
          <MenuItem onClick={handleClickSoumission}>
            <ListItemIcon>
              <Send fontSize="small" />
            </ListItemIcon>
            Soumettre une doléance
          </MenuItem>
        )}
        {localStorage.getItem("role") === "technicien" && (
          <MenuItem onClick={handleClickMap}>
            <ListItemIcon>
              <Map fontSize="small" />
            </ListItemIcon>
            Vue cartographique
          </MenuItem>
        )}

        {/* <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem> */}
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Déconnexion
        </MenuItem>
      </Menu>
    </React.Fragment>
  );
}
