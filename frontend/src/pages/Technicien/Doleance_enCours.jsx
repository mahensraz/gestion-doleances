import {
    Avatar,
    Box,
    IconButton,
    Dialog,
    DialogContent,
    Typography,
  } from "@mui/material";
  import { DataGrid } from "@mui/x-data-grid";
  import { tokens } from "../../theme";
  import Header from "../../Components/global/Header";
  import { useTheme } from "@mui/material";
  import React, { useEffect, useState } from "react";
  import { useNavigate } from "react-router-dom";
  import DeleteForeverIcon from "@mui/icons-material/DeleteForever"; // Icône pour supprimer
  import VisibilityIcon from "@mui/icons-material/Visibility"; // Icône pour voir plus
  import Swal from "sweetalert2";
  import Paper from "@mui/material/Paper";
  
  const ListDoleanceEnCours = () => {
    const theme = useTheme();
    const colors = tokens(theme.palette.mode);
    const [data, setData] = useState([]);
    const [users, setUsers] = useState([]);
    const [dataType, setdataType] = React.useState([]);
    const [openDialog, setOpenDialog] = useState(false); // Gérer l'ouverture du popup
    const [selectedImage, setSelectedImage] = useState(""); // Gérer l'image sélectionnée
    const navigate = useNavigate();
  
    const paginationModel = { page: 0, pageSize: 6 };
  
    // Fonction pour afficher plus de détails
    const handleViewMore = (id) => {
      navigate(`../doleances/${id}`);
    };
  
    const handleImageClick = (image) => {
      setSelectedImage(image);
      setOpenDialog(true);
    };
    const handleCloseDialog = () => {
      setOpenDialog(false);
      setSelectedImage("");
    };
  
    // Fonction pour gérer la suppression
    const handleDelete = (id) => {
      Swal.fire({
        title: "Êtes-vous sûr?",
        text: "Cette action supprimera définitivement la doléance.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      }).then(async (result) => {
        if (result.isConfirmed) {
          const token = localStorage.getItem("token");
          try {
            const response = await fetch(
              `http://127.0.0.1:8000/api/doleances/${id}`,
              {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: "application/json",
                },
              }
            );
  
            if (!response.ok) {
              throw new Error("Erreur lors de la suppression");
            }
  
            setData(data.filter((item) => item.id !== id));
            Swal.fire({
              title: "Supprimé!",
              text: "La doléance a été supprimée avec succès.",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            });
          } catch (error) {
            Swal.fire("Erreur", "Échec de la suppression.", "error");
          }
        }
      });
    };
  
    useEffect(() => {
      // Fonction pour récupérer les doléances depuis l'API
      const fetchComplaints = async () => {
        const token = localStorage.getItem("token"); // Récupération du token
        try {
          const response = await fetch("http://127.0.0.1:8000/api/doleances", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          });
  
          if (!response.ok) {
            throw new Error("Erreur lors de la récupération des doléances");
          }
  
          const result = await response.json();
          setData(result); // Mise à jour du state avec les données reçues
        } catch (error) {
          console.error("Erreur:", error);
          Swal.fire("Erreur", "Impossible de récupérer les doléances.", "error");
        }
      };
  
      // Fonction pour récupérer les utilisateurs depuis l'API
      const fetchUsers = async () => {
        const token = localStorage.getItem("token");
        try {
          const response = await fetch("http://127.0.0.1:8000/api/utilisateurs", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          });
  
          if (!response.ok) {
            throw new Error("Erreur lors de la récupération des utilisateurs");
          }
  
          const usersResult = await response.json();
          setUsers(usersResult);
        } catch (error) {
          console.error("Erreur:", error);
          Swal.fire(
            "Erreur",
            "Impossible de récupérer les utilisateurs.",
            "error"
          );
        }
      };
  
      // Fonction pour récupérer les types de doleances depuis l'API
      const fetchTypeData = async () => {
        const token = localStorage.getItem("token");
        try {
          const response = await fetch("http://127.0.0.1:8000/api/types", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          });
  
          if (!response.ok) {
            throw new Error("Erreur lors de la récupération des types doléances");
          }
  
          const result = await response.json();
          setdataType(result); // Mettre à jour le state
        } catch (error) {
          console.error("Erreur:", error);
          Swal.fire(
            "Erreur",
            "Impossible de récupérer les types de doléances.",
            "error"
          );
        }
      };
  
      fetchComplaints();
      fetchUsers();
      fetchTypeData();
    }, []);
  
    const columns = [
      // { field: "id", headerName: "ID", flex: 0.5 },
      {
        field: "priorite",
        headerName: "Priorite",
        flex: 0.5,
        headerAlign: "center",
        renderCell: (params) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {params.row.priorite}
          </Box>
        ),
      },
      {
        field: "id_user",
        headerName: "Plaignant",
        flex: 1,
        headerAlign: "center",
        renderCell: (params) => {
          const user = users.find((user) => user.id === params.row.id_user);
  
          // Vérifiez que l'utilisateur est défini avant de générer le contenu
          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {user ? `${user.nom} ${user.prenom}` : "Utilisateur inconnu"}
            </Box>
          );
        },
      },
  
      {
        field: "titre",
        headerName: "Nature de la doléance",
        flex: 1,
        headerAlign: "center",
        renderCell: (params) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {params.row.titre}
          </Box>
        ),
      },
      {
        field: "id_type",
        headerName: "Catégorie",
        flex: 1,
        headerAlign: "center",
        renderCell: (params) => {
          const types = dataType.find((type) => type.id === params.row.id_type);
          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {types ? types.nom : "Type inconnue"}
            </Box>
          );
        },
      },
      // { field: "description", headerName: "Description", flex: 1 },
      {
        field: "adresse",
        headerName: "Adresse de la doléance",
        flex: 1,
        headerAlign: "center",
        renderCell: (params) => (
          <Box
            sx={{
              display: "flex",
            }}
          >
            {params.row.adresse}
          </Box>
        ),
      },
      {
        field: "jointure",
        headerName: "Jointure",
        flex: 0.5,
        headerAlign: "center",
        renderCell: (params) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 0.5,
            }}
          >
            <Avatar
              sx={{
                width: 40,
                height: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer", // Changer le curseur pour indiquer un clic
              }}
              onClick={() =>
                handleImageClick(
                  `http://127.0.0.1:8000/storage/uploads/${params.row.jointure}`
                )
              }
            >
              <img
                alt="logo"
                width="40px"
                height="40px"
                src={`http://127.0.0.1:8000/storage/uploads/${params.row.jointure}`}
                style={{
                  borderRadius: "4px",
                  objectFit: "cover",
                }}
              />
            </Avatar>
          </Box>
        ),
      },
      // {
      //   field: "statut",
      //   headerName: "Status",
      //   flex: 0.5,
      //   headerAlign: "center",
      //   renderCell: (params) => (
      //     <Box
      //       sx={{
      //         display: "flex",
      //         alignItems: "center",
      //         justifyContent: "center",
      //       }}
      //     >
      //       {params.row.statut}
      //     </Box>
      //   ),
      // },
      {
        field: "action",
        headerName: "Action",
        flex: 0.5,
        headerAlign: "center",
        renderCell: (params) => (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 1,
            }}
          >
            <IconButton
              sx={{ color: colors.blueAccent[500] }}
              onClick={() => handleViewMore(params.row.id)}
            >
              <VisibilityIcon />
            </IconButton>
            <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
              <DeleteForeverIcon />
            </IconButton>
          </Box>
        ),
      },
    ];
  
    if (!data) return <Typography>Chargement...</Typography>;
  
    return (
      <Box m="20px">
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Header
            title="Doléance non traité"
            subtitle="Listes des doléances en attente de traitement"
          />
        </Box>
  
        <Box
          m="0 0 0 0"
          height="65vh"
          sx={{
            "& .MuiDataGrid-root": {
              border: "none",
            },
            "& .MuiDataGrid-cell": {
              borderBottom: "none",
            },
            "& .name-column--cell": {
              color: colors.greenAccent[300],
            },
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: colors.blueAccent[700],
              borderBottom: "none",
            },
            "& .MuiDataGrid-virtualScroller": {
              backgroundColor: colors.primary[400],
            },
            "& .MuiDataGrid-footerContainer": {
              borderTop: "none",
              backgroundColor: colors.blueAccent[700],
            },
            "& .MuiCheckbox-root": {
              color: `${colors.greenAccent[200]} !important`,
            },
            "& .MuiDataGrid-toolbarContainer .MuiButton-text": {
              color: `${colors.grey[100]} !important`,
            },
          }}
        >
          <Paper sx={{ height: 400, width: "100%" }}>
            <DataGrid
              rows={data}
              columns={columns}
              initialState={{ pagination: { paginationModel } }}
              pageSizeOptions={[6, 12]}
              sx={{ border: 0 }}
            />
          </Paper>
        </Box>
  
        {/* Popup pour afficher l'image agrandie */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md">
          <DialogContent>
            <img
              src={selectedImage}
              alt="Image agrandie"
              style={{ width: "100%", height: "400px", objectFit: "cover" }}
            />
          </DialogContent>
        </Dialog>
      </Box>
    );
  };
  
  export default ListDoleanceEnCours;
  