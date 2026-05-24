import { Avatar, Box, IconButton, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../../theme";
import Header from "../../../Components/global/Header";
import { Button, useTheme } from "@mui/material";
import PersonAdd from "@mui/icons-material/PersonAdd";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import CreateIcon from "@mui/icons-material/Create";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import { useNavigate } from "react-router-dom";

const ListDoleance = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [data, setData] = useState([]);
  const [techniciens, setTechniciens] = useState([]);
  const navigate = useNavigate();

  const paginationModel = { page: 0, pageSize: 6 };

  const handleAddTechnicien = () => {
    navigate("../AddTechnicien");
  };

  const handleEdit = (id) => {
    navigate(`../EditUser/${id}`);
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Êtes-vous sûr?",
      text: "Cette action supprimera définitivement l'utilisateur.",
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
            `http://127.0.0.1:8000/api/utilisateurs/${id}`,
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
            text: "L'utilisateur a été supprimé avec success.",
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
    const fetchUser = async () => {
      const token = localStorage.getItem("token"); // Récupération du token
      try {
        const response = await fetch("http://127.0.0.1:8000/api/technicien", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des utilisateurs");
        }

        const result = await response.json();
        setData(result); // Mise à jour du state avec les données reçues
      } catch (error) {
        console.error("Erreur:", error);
        Swal.fire(
          "Erreur",
          "Impossible de récupérer les utilisateurs.",
          "error"
        );
      }
    };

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

    fetchUser();
    fetchTechniciens();
  }, []);

  if (!techniciens) return <Typography>Chargement...</Typography>;

  const columns = [
    {
      field: "image",
      headerName: "Profile",
      headerAlign: "center",
      flex: 0.5,
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 1,
          }}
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
              alt="logo"
              width="35px"
              height="35px"
              src={`http://127.0.0.1:8000/storage/user/${params.row.image}`}
              style={{
                cursor: "pointer",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          </Avatar>
        </Box>
      ),
    },
    {
      field: "nom",
      headerName: "Nom et prénom",
      flex: 0.8,
      headerAlign: "center",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            // alignItems: "center",
            // justifyContent: "center",
          }}
        >
          <span>{params.row.nom}</span>
          <span style={{ marginLeft: "5px" }}>{params.row.prenom}</span>
        </Box>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 0.7,
      headerAlign: "center",
      renderCell: (params) => (
        <Box
          sx={{
            display: "flex",
            // alignItems: "center",
            // justifyContent: "center",
          }}
        >
          {params.row.email}
        </Box>
      ),
    },
    {
      field: "telephone",
      headerName: "Telephone",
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
          {params.row.telephone}
        </Box>
      ),
    },
    {
      field: "adresse",
      headerName: "Adresse",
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
      field: "specialite",
      headerName: "Spécialité",
      flex: 1,
      headerAlign: "center",
      renderCell: (params) => {
        const user = techniciens.find((user) => user.id_user === params.row.id);
        return (
          <Box
            sx={{
              display: "flex",
            }}
          >
            {user ? user.specialite : "Non défini"}
          </Box>
        );
      },
    },
    // {
    //   field: "role",
    //   headerName: "Role",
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
    //       {params.row.role}
    //     </Box>
    //   ),
    // },
    {
      field: "action",
      headerName: "Action",
      flex: 0.7,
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
        <Header title="TECHNICIEN" subtitle="Gerer les techniciens" />
        <Box>
          <Button
            onClick={handleAddTechnicien}
            sx={{
              backgroundColor: colors.blueAccent[700],
              color: colors.grey[100],
              fontSize: "14px",
              fontWeight: "bold",
              padding: "10px 20px",
            }}
          >
            <PersonAdd sx={{ mr: "10px" }} />
            Nouveau technicien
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
        <DataGrid
          rows={data}
          columns={columns}
          initialState={{ pagination: { paginationModel } }}
          pageSizeOptions={[6, 12]}
          // checkboxSelection
          sx={{ border: 0 }}
        />
      </Box>
    </Box>
  );
};

export default ListDoleance;
