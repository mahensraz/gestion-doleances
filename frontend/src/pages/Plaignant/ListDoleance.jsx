import { Avatar, Box, IconButton, Dialog, DialogContent } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../Components/global/Header";
import { Button, useTheme } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateIcon from "@mui/icons-material/Create"; // Icône pour modifier
import DeleteForeverIcon from "@mui/icons-material/DeleteForever"; // Icône pour supprimer
import Swal from "sweetalert2";
import Paper from "@mui/material/Paper";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";

const ListDoleance = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [data, setData] = useState([]);
  const [dataType, setdataType] = useState([]);
  const navigate = useNavigate();
  const [openDialog, setOpenDialog] = useState(false); // Gérer l'ouverture du popup
  const [selectedImage, setSelectedImage] = useState("");

  const paginationModel = { page: 0, pageSize: 6 };

  const getBackgroundColor = (status) => {
    switch (status) {
      case "en attente":
        return colors.yellowAccent[500];
      case "en cours":
        return colors.blueAccent[500];
      case "résolu":
        return colors.greenAccent[500];
      case "rejeté":
        return colors.redAccent[700];
      case "non resolu":
        return colors.redAccent[300];
      case "fermé":
        return colors.grey[500];
      default:
        return colors.yellowAccent[500];
    }
  };

  // Fonction pour gérer la modification
  const handleEdit = (id) => {
    navigate(`../EditDoleance/${id}`);
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
    setOpenDialog(true);
  };

  // // Fonction pour ouvrir une image dans un modal ou un nouvel onglet
  // const handleImageClick = (imageUrl) => {
  //   window.open(imageUrl, "_blank");
  // };

  // Fonction pour télécharger ou ouvrir un fichier
  const handleFileClick = (fileUrl) => {
    window.open(fileUrl, "_blank");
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
            timer: 1500,
          });
        } catch (error) {
          Swal.fire("Erreur", "Échec de la suppression.", "error");
        }
      }
    });
  };

  const handleAddDoleance = () => {
    navigate("../AddDoleance", { relative: "path" }); // Redirige vers AddDoleance de manière relative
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
    fetchTypeData();
  }, []);

  const columns = [
    {
      field: "titre",
      headerName: "Nature de la doléance",
      flex: 1,
      headerAlign: "center",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            // alignItems: "center",
            // justifyContent: "center",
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
    // {
    //   field: "description",
    //   headerName: "Description",
    //   flex: 1,
    //   headerAlign: "center",
    //   renderCell: (params) => (
    //     <Box
    //       sx={{
    //         display: "flex",
    //         alignItems: "center",
    //         justifyContent: "center",
    //       }}
    //     >
    //       {params.row.description}
    //     </Box>
    //   ),
    // },
    {
      field: "adresse",
      headerName: "Adresse",
      flex: 1,
      headerAlign: "center",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            // alignItems: "center",
            // justifyContent: "center",
          }}
        >
          {params.row.adresse}
        </Box>
      ),
    },
    {
      field: "jointures",
      headerName: "Jointures",
      flex: 0.8,
      headerAlign: "center",
      renderCell: (params) => {
        const hasPhoto = !!params.row.photo_preuve;
        const hasFile = !!params.row.pices_justificatives;
    
        if (!hasPhoto && !hasFile) {
          return "Aucun";
        }
    
        return (
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              marginTop: 1,
            }}
          >
            {/* Affichage et téléchargement de la photo preuve */}
            {hasPhoto && (
              <a
                href={`http://127.0.0.1:8000/storage/doleances/photo_preuve/${params.row.photo_preuve}`}
                download={params.row.photo_preuve}
                title="Télécharger la photo preuve"
                style={{ textDecoration: "none", cursor: "pointer" }}
              >
                <Avatar
                  sx={{
                    width: 35,
                    height: 35,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    alt="Photo Preuve"
                    width="35px"
                    height="35px"
                    src={`http://127.0.0.1:8000/storage/doleances/photo_preuve/${params.row.photo_preuve}`}
                    style={{
                      borderRadius: "4px",
                      objectFit: "cover",
                    }}
                  />
                </Avatar>
              </a>
            )}
    
            {/* Affichage et téléchargement de la pièce justificative */}
            {hasFile && (
              <a
                href={`http://127.0.0.1:8000/storage/doleances/pieces_justificatives/${params.row.pices_justificatives}`}
                download={params.row.pices_justificatives}
                title="Télécharger la pièce justificative"
                style={{ textDecoration: "none", cursor: "pointer" }}
              >
                <Avatar
                  sx={{
                    width: 35,
                    height: 35,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#f0f0f0",
                  }}
                >
                  <InsertDriveFileIcon
                    sx={{ fontSize: 30, color: "#555" }}
                  />
                </Avatar>
              </a>
            )}
          </Box>
        );
      },
    },
    {
      field: "statut",
      headerName: "Status",
      flex: 0.7,
      headerAlign: "center",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              backgroundColor: getBackgroundColor(params.row.statut),
              padding: "0px 12px", // Maintien le padding horizontal
              borderRadius: "12px",
              lineHeight: "20px",
              marginTop: "16px",
            }}
          >
            {params.row.statut}
          </span>
        </Box>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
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
            color="secondary"
            onClick={() => handleEdit(params.row.id)}
          >
            <CreateIcon />
          </IconButton>
          <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
            <DeleteForeverIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="Doléance" subtitle="Listes des doléances" />
        <Button
          onClick={handleAddDoleance}
          sx={{
            backgroundColor: colors.blueAccent[700],
            color: colors.grey[100],
            fontSize: "14px",
            fontWeight: "bold",
            padding: "10px 20px",
          }}
        >
          {/* <PersonAdd sx={{ mr: "10px" }} /> */}
          Nouvelle doléance
        </Button>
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
            // checkboxSelection
            sx={{ border: 0 }}
          />
        </Paper>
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
    </Box>
  );
};

export default ListDoleance;
