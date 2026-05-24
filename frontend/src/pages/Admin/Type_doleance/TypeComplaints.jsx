import React, { useEffect, useState } from "react";
import { Box, Button, IconButton } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../../theme";
import Header from "../../../Components/global/Header";
import { useTheme } from "@mui/material";
import Swal from "sweetalert2";
import CreateIcon from "@mui/icons-material/Create";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import StarIcon from "@mui/icons-material/Star";
import StarHalfIcon from "@mui/icons-material/StarHalf";
import StarOutlineIcon from "@mui/icons-material/StarOutline";
import { useNavigate } from "react-router-dom";
import Paper from "@mui/material/Paper";

const ComplaintsType = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [data, setData] = useState([]);
  const navigate = useNavigate();

  const paginationModel = { page: 0, pageSize: 6 };

  useEffect(() => {
    const fetchComplaintsTypes = async () => {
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
        setData(result);
      } catch (error) {
        console.error("Erreur:", error);
        Swal.fire(
          "Erreur",
          "Impossible de récupérer les types de doléances.",
          "error"
        );
      }
    };

    fetchComplaintsTypes();
  }, []);

  const handleEdit = (id) => {
    navigate(`../EditType/${id}`);
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Êtes-vous sûr?",
      text: "Cette action supprimera définitivement le type de doléance.",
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
            `http://127.0.0.1:8000/api/types/${id}`,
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
          Swal.fire("Supprimé!", "Le type doléance a été supprimé.", "success");
        } catch (error) {
          Swal.fire("Erreur", "Échec de la suppression.", "error");
        }
      }
    });
  };

  // Fonction pour afficher les étoiles en fonction du score_priorite
  const renderStars = (score) => {
    const fullStars = Math.floor(score / 2); // Nombre d'étoiles pleines
    const halfStar = score % 2 >= 1 ? 1 : 0; // Une demi-étoile si nécessaire
    const emptyStars = 5 - fullStars - halfStar; // Le reste est des étoiles vides

    return (
      <Box display="flex" justifyContent="center" alignItems="center">
        {Array(fullStars)
          .fill()
          .map((_, index) => (
            <StarIcon key={`full-${index}`} sx={{ color: colors.yellowAccent[500] }} />
          ))}
        {halfStar === 1 && <StarHalfIcon sx={{ color: colors.yellowAccent[500] }} />}
        {Array(emptyStars)
          .fill()
          .map((_, index) => (
            <StarOutlineIcon key={`empty-${index}`} sx={{ color: colors.yellowAccent[500] }} />
          ))}
      </Box>
    );
  };

  const columns = [
    {
      field: "nom",
      headerName: "Catégorie",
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
          {params.row.nom}
        </Box>
      ),
    },
    {
      field: "description",
      headerName: "Déscription",
      flex: 1,
      headerAlign: "center",
    },
    {
      field: "score_priorite",
      headerName: "Score de Priorité",
      flex: 0.8,
      headerAlign: "center",
      renderCell: (params) => renderStars(params.row.score_priorite),
    },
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
        <Header
          title="Type de Doléance"
          subtitle="Listes des types de doléances"
        />
        <Box>
          <Button
            onClick={() => navigate("../AddType")}
            sx={{
              backgroundColor: colors.blueAccent[700],
              color: colors.grey[100],
              fontSize: "14px",
              fontWeight: "bold",
              padding: "10px 20px",
            }}
          >
            Nouvelle catégorie
          </Button>
        </Box>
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
        <Paper sx={{ height: 420, width: "100%" }}>
          <DataGrid
            rows={data}
            columns={columns}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[6, 12]}
            // checkboxSelection
            sx={{ border: 0 }}
          />
        </Paper>
      </Box>
    </Box>
  );
};

export default ComplaintsType;
