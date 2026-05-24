import React, { useState } from "react";
import { Box, Avatar, Typography, Button, Divider, TextField, Grid } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import { useTheme } from "@mui/material/styles";
import { tokens } from "../../theme";

const UserProfile = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const [isEditing, setIsEditing] = useState(false);

  const nom = localStorage.getItem('nom') || ''; // Valeur par défaut si null
  const email = localStorage.getItem('email') || '';
  const prenom = localStorage.getItem('prenom') || '';
  const adresse = localStorage.getItem('adresse') || '';
  const telephone = localStorage.getItem('telephone') || '';
  const image = localStorage.getItem('image'); // Remplacer par une image par défaut si non défini
  
  const [userData, setUserData] = useState({
    avatar: `http://127.0.0.1:8000/storage/user/${image}`, // URL complète de l'image
    name: `${nom} ${prenom}`, // Utilisation d'un template string pour combiner les noms
    email: email,
    phone: telephone,
    address: adresse,
  });

  const [newAvatar, setNewAvatar] = useState(null);

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewAvatar(URL.createObjectURL(file)); // Prévisualisation de l'image avant téléchargement
    }
  };

  const handleSaveAvatar = () => {
    if (newAvatar) {
      setUserData({ ...userData, avatar: newAvatar });
      setNewAvatar(null); // Réinitialise après l'enregistrement
    }
  };

  return (
    <Box
      sx={{
        maxWidth: "600px",
        margin: "auto",
        mt: 4,
        p: 3,
        borderRadius: 2,
        boxShadow: `0 4px 10px ${colors.grey[400]}`,
        backgroundColor: colors.primary[400],
        color: colors.grey[100],
      }}
    >
      {/* Avatar et nom */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexDirection: "column",
          mb: 3,
        }}
      >
        <Avatar
          src={newAvatar || userData.avatar}
          alt="User Avatar"
          sx={{
            width: 100,
            height: 100,
            mb: 2,
            border: `2px solid ${colors.blueAccent[500]}`,
          }}
        />
        <Button
          variant="outlined"
          component="label"
          sx={{
            color: colors.blueAccent[500],
            mb: 2,
          }}
        >
          Modifier la photo
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={handleAvatarChange}
          />
        </Button>
        {newAvatar && (
          <Button
            variant="contained"
            sx={{
              backgroundColor: colors.greenAccent[500],
              "&:hover": {
                backgroundColor: colors.greenAccent[400],
              },
            }}
            onClick={handleSaveAvatar}
          >
            Sauvegarder l'image
          </Button>
        )}
        {isEditing ? (
          <TextField
            label="Nom"
            name="name"
            variant="outlined"
            size="small"
            value={userData.name}
            onChange={handleInputChange}
            sx={{
              width: "80%",
              "& .MuiOutlinedInput-root": {
                color: colors.grey[100],
                borderColor: colors.grey[300],
              },
            }}
          />
        ) : (
          <Typography variant="h5" sx={{ fontWeight: "bold", color: colors.grey[100] }}>
            {userData.name}
          </Typography>
        )}
      </Box>

      <Divider sx={{ mb: 3, borderColor: colors.grey[300] }} />

      {/* Informations utilisateur */}
      <Box>
        {isEditing ? (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Email"
                name="email"
                variant="outlined"
                size="small"
                fullWidth
                value={userData.email}
                onChange={handleInputChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: colors.grey[100],
                  },
                  "& .MuiInputLabel-root": {
                    color: colors.grey[300],
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Téléphone"
                name="phone"
                variant="outlined"
                size="small"
                fullWidth
                value={userData.phone}
                onChange={handleInputChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: colors.grey[100],
                  },
                  "& .MuiInputLabel-root": {
                    color: colors.grey[300],
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Adresse"
                name="address"
                variant="outlined"
                size="small"
                fullWidth
                value={userData.address}
                onChange={handleInputChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: colors.grey[100],
                  },
                  "& .MuiInputLabel-root": {
                    color: colors.grey[300],
                  },
                }}
              />
            </Grid>
          </Grid>
        ) : (
          <>
            <Typography variant="body1" sx={{ mb: 1, color: colors.grey[100] }}>
              <strong>Email:</strong> {userData.email}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1, color: colors.grey[100] }}>
              <strong>Téléphone:</strong> {userData.phone}
            </Typography>
            <Typography variant="body1" sx={{ color: colors.grey[100] }}>
              <strong>Adresse:</strong> {userData.address}
            </Typography>
          </>
        )}
      </Box>

      <Divider sx={{ my: 3, borderColor: colors.grey[300] }} />

      {/* Bouton pour modifier ou sauvegarder */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Button
          variant="contained"
          sx={{
            backgroundColor: isEditing ? colors.greenAccent[500] : colors.blueAccent[500],
            "&:hover": {
              backgroundColor: isEditing ? colors.greenAccent[400] : colors.blueAccent[400],
            },
          }}
          startIcon={isEditing ? <SaveIcon /> : <EditIcon />}
          onClick={handleEditToggle}
        >
          {isEditing ? "Sauvegarder" : "Modifier"}
        </Button>
      </Box>
    </Box>
  );
};

export default UserProfile;
