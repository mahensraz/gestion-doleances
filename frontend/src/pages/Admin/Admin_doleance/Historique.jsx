import { Avatar, Box, Dialog, DialogContent, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../../theme";
import Header from "../../../Components/global/Header";
import { useTheme } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Paper from "@mui/material/Paper";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import dayjs from "dayjs";

const Historique_admin = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [dataType, setdataType] = React.useState([]);
  const [openDialog, setOpenDialog] = useState(false); // Gérer l'ouverture du popup
  const [selectedImage, setSelectedImage] = useState(""); // Gérer l'image sélectionnée
  const navigate = useNavigate();
  const [techniciens, setTechniciens] = React.useState([]);

  const getBackgroundColor = (status) => {
    switch (status) {
      case "en attente":
        return colors.yellowAccent[500];
      case "en cours":
        return colors.blueAccent[500];
      case "résoulu":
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

  const paginationModel = { page: 0, pageSize: 6 };

  // Fonction pour afficher plus de détails
  const handleViewMore = (id) => {
    navigate(`../doleances/${id}`);
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
    setOpenDialog(true);
  };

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
        const response = await fetch(
          "http://127.0.0.1:8000/api/doleances_historique",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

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

    // technicien
    const fetchTechniciens = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch("http://127.0.0.1:8000/api/techniciens", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(
            "Erreur lors de la récupération de la liste des techniciens"
          );
        }

        const result = await response.json();
        setTechniciens(result); // Stockage des techniciens dans le state
      } catch (error) {
        Swal.fire(
          "Erreur",
          "Impossible de récupérer la liste des techniciens.",
          "error"
        );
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

    fetchTechniciens();
    fetchComplaints();
    fetchUsers();
    fetchTypeData();
  }, []);

  const columns = [
    // { field: "id", headerName: "ID", flex: 0.5 },
    {
      field: "statut",
      headerName: "Status",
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
      field: "id_user",
      headerName: "Plaignant",
      flex: 0.7,
      headerAlign: "center",
      renderCell: (params) => {
        const user = users.find((user) => user.id === params.row.id_user);

        // Vérifiez que l'utilisateur est défini avant de générer le contenu
        return (
          <Box
            sx={{
              display: "flex",
              // alignItems: "center",
              // justifyContent: "center",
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
      field: "jointures",
      headerName: "Jointures",
      flex: 0.7,
      headerAlign: "center",
      renderCell: (params) => {
        // Vérifie si les deux fichiers sont vides
        const hasPhoto = !!params.row.photo_preuve;
        const hasFile = !!params.row.pices_justificatives;

        if (!hasPhoto && !hasFile) {
          // Retourne un texte centré si aucun fichier n'est présent
          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%", // Prend toute la hauteur de la cellule
                width: "100%", // Prend toute la largeur de la cellule
              }}
            >
              Aucun
            </Box>
          );
        }

        return (
          <Box
            sx={{
              display: "flex",
              flexDirection: "row", // Alignement horizontal
              alignItems: "center", // Aligne les items verticalement
              justifyContent: "center",
              gap: 2, // Espace entre les items
              marginTop: 1,
            }}
          >
            {/* Affichage de la photo_preuve */}
            {hasPhoto && (
              <Avatar
                title="Voir la photo preuve" // Infobulle pour la photo
                sx={{
                  width: 35,
                  height: 35,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleImageClick(
                    `http://127.0.0.1:8000/storage/doleances/photo_preuve/${params.row.photo_preuve}`
                  )
                }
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
            )}

            {/* Affichage de la pièce justificative */}
            {hasFile && (
              <Avatar
                title="Téléchargé la pièce justificative" // Infobulle pour le fichier
                sx={{
                  width: 35,
                  height: 35,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  backgroundColor: "#f0f0f0", // Couleur de fond pour une icône de fichier
                }}
                onClick={() =>
                  handleFileClick(
                    `http://127.0.0.1:8000/storage/doleances/pieces_justificatives/${params.row.pices_justificatives}`
                  )
                }
              >
                <InsertDriveFileIcon
                  sx={{ fontSize: 30, color: "#555" }} // Icône de fichier
                />
              </Avatar>
            )}
          </Box>
        );
      },
    },

    {
      field: "id_technicien",
      headerName: "Traiter par",
      flex: 0.7,
      headerAlign: "center",
      renderCell: (params) => {
        const user = users.find((user) => user.id === params.row.id_user);
        // Trouver le technicien correspondant
        const technicien = techniciens.find(
          (technicien) => technicien.id === params.row.id_technicien
        );

        // Vérifiez que l'utilisateur est défini avant de générer le contenu
        return (
          <Box
            sx={{
              display: "flex",
              // alignItems: "center",
              // justifyContent: "center",
            }}
          >
            {technicien
              ? `${technicien.utilisateur.nom} ${technicien.utilisateur.prenom}`
              : "Technicien inconnu"}
          </Box>
        );
      },
    },
    // {
    //   field: "id_type",
    //   headerName: "Catégorie",
    //   flex: 1,
    //   headerAlign: "center",
    //   renderCell: (params) => {
    //     const types = dataType.find((type) => type.id === params.row.id_type);
    //     return (
    //       <Box
    //         sx={{
    //           display: "flex",
    //           alignItems: "center",
    //           justifyContent: "center",
    //         }}
    //       >
    //         {types ? types.nom : "Type inconnue"}
    //       </Box>
    //     );
    //   },
    // },
    // { field: "description", headerName: "Description", flex: 1 },
    // {
    //   field: "adresse",
    //   headerName: "Adresse",
    //   flex: 1,
    //   headerAlign: "center",
    //   renderCell: (params) => (
    //     <Box
    //       sx={{
    //         display: "flex",
    //       }}
    //     >
    //       {params.row.adresse}
    //     </Box>
    //   ),
    // },

    {
      field: "rapport",
      headerName: "Rapport du traitement",
      flex: 0.7,
      headerAlign: "center",
      renderCell: (params) => {
        // Vérifie si les deux fichiers sont vides
        const hasPhoto = !!params.row.photo_traitement;
        const hasFile = !!params.row.rapport_traitement;

        if (!hasPhoto && !hasFile) {
          // Retourne un texte centré si aucun fichier n'est présent
          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%", // Prend toute la hauteur de la cellule
                width: "100%", // Prend toute la largeur de la cellule
              }}
            >
              Aucun
            </Box>
          );
        }

        return (
          <Box
            sx={{
              display: "flex",
              flexDirection: "row", // Alignement horizontal
              alignItems: "center", // Aligne les items verticalement
              justifyContent: "center",
              gap: 2, // Espace entre les items
              marginTop: 1,
            }}
          >
            {/* Affichage de la photo_preuve */}
            {hasPhoto && (
              <Avatar
                title="Voir photo" // Infobulle pour la photo
                sx={{
                  width: 35,
                  height: 35,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleImageClick(
                    `http://127.0.0.1:8000/storage/traitement/photoTraitement/${params.row.photo_traitement}`
                  )
                }
              >
                <img
                  alt="Photo Preuve"
                  width="35px"
                  height="35px"
                  src={`http://127.0.0.1:8000/storage/traitement/photoTraitement/${params.row.photo_traitement}`}
                  style={{
                    borderRadius: "4px",
                    objectFit: "cover",
                  }}
                />
              </Avatar>
            )}

            {/* Affichage de la pièce justificative */}
            {hasFile && (
              <Avatar
                title="Téléchargé la pièce justificative" // Infobulle pour le fichier
                sx={{
                  width: 35,
                  height: 35,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  backgroundColor: "#f0f0f0", // Couleur de fond pour une icône de fichier
                }}
                onClick={() =>
                  handleFileClick(
                    `http://127.0.0.1:8000/storage/traitement/rapportTraitement/${params.row.rapport_traitement}`
                  )
                }
              >
                <InsertDriveFileIcon
                  sx={{ fontSize: 30, color: "#555" }} // Icône de fichier
                />
              </Avatar>
            )}
          </Box>
        );
      },
    },
    {
      field: "procès",
      headerName: "Motif",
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
          {params.row.motif_traitement}
        </Box>
      ),
    },

    {
      field: "update_at",
      headerName: "Durée",
      flex: 0.5,
      headerAlign: "center",
      renderCell: (params) => {
        if (params.row.created_at && params.row.updated_at) {
          const createdAt = dayjs(params.row.created_at);
          const updatedAt = dayjs(params.row.updated_at);

          // Calcul de la différence totale en millisecondes
          const diffInMs = updatedAt.diff(createdAt);

          // Conversion de la différence en unités lisibles
          const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
          const diffInHours = Math.floor(diffInMinutes / 60);
          const diffInDays = Math.floor(diffInHours / 24);
          const diffInMonths = Math.floor(diffInDays / 30);
          const diffInYears = Math.floor(diffInMonths / 12);

          let formattedDuration = "Moins d'une minute"; // Valeur par défaut

          if (diffInYears > 0) {
            formattedDuration = `${diffInYears} ${diffInYears > 1 ? "ans" : "an"}`;
          } else if (diffInMonths > 0) {
            formattedDuration = `${diffInMonths} ${diffInMonths > 1 ? "mois" : "mois"}`;
          } else if (diffInDays > 0) {
            formattedDuration = `${diffInDays} ${diffInDays > 1 ? "jours" : "jour"}`;
          } else if (diffInHours > 0) {
            formattedDuration = `${diffInHours} ${diffInHours > 1 ? "heures" : "heure"}`;
          } else if (diffInMinutes > 0) {
            formattedDuration = `${diffInMinutes} ${diffInMinutes > 1 ? "minutes" : "minute"}`;
          }

          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {formattedDuration}
            </Box>
          );
        }

        // Si une des dates est manquante
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Non spécifié
          </Box>
        );
      },
    },

    // {
    //   field: "action",
    //   headerName: "Action",
    //   flex: 0.5,
    //   headerAlign: "center",
    //   renderCell: (params) => (
    //     <Box
    //       sx={{
    //         display: "flex",
    //         alignItems: "center",
    //         justifyContent: "center",
    //         marginTop: 1,
    //       }}
    //     >
    //       <IconButton
    //         sx={{ color: colors.blueAccent[500] }}
    //         onClick={() => handleViewMore(params.row.id)}
    //       >
    //         <VisibilityIcon />
    //       </IconButton>
    //       {/* <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
    //         <DeleteForeverIcon />
    //       </IconButton> */}
    //     </Box>
    //   ),
    // },
  ];

  if (!data) return <Typography>Chargement...</Typography>;

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Header title="Historiques" subtitle="Les traitements efféctués" />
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

export default Historique_admin;
