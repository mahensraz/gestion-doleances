import { Box, Typography, useTheme } from "@mui/material";
import { tokens } from "../../theme";
import ProcessingIcon from "@mui/icons-material/Autorenew";
import ResolvedIcon from "@mui/icons-material/CheckCircleOutline";
import ComplaintIcon from "@mui/icons-material/ReportProblem";
import Header from "../../Components/global/Header";
import ListAltIcon from "@mui/icons-material/ListAlt";
import Swal from "sweetalert2";
import { useEffect, useState } from "react";

const DashboardPlaignant = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const [stats, setStats] = useState({
    total: 0,
    enCours: 0,
    enAttente: 0,
    resolues: 0,
    traiter: 0,
  });

  useEffect(() => {
    const fetchComplaints = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/dashboard-stats",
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

        setStats({
          total: result.total || 0,
          enCours: result.enCours || 0,
          enAttente: result.enAttente || 0,
          traiter: result.traiter || 0,
          resolues: result.resolues || 0,
        });
      } catch (error) {
        console.error("Erreur:", error);
        Swal.fire("Erreur", "Impossible de récupérer les doléances.", "error");
      }
    };

    fetchComplaints();
  }, []);

  return (
    <Box>
      {/* HEADER */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        m="20px"
      >
        <Header
          title="Tableau de bord"
          subtitle="Bienvenue dans ton tableau de bord"
        />
      </Box>

      {/* Contenu */}
      <Box
        //backgroundImage: `url('/assets/images/images.jpeg')`,
        sx={{
          backgroundImage: `url('/assets/images/cover/téléchargement (11).jpeg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          minHeight: "66vh",
          padding: "20px",
          filter: "contrast(1.2) brightness(1.1)",
        }}
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <Box
          display="grid"
          gridTemplateColumns="repeat(2, 1fr)"
          gridAutoRows="140px"
          gap="20px"
          width="70%"
          maxWidth="1200px"
        >
          {/* Total des doléances */}
          <Box
            backgroundColor={colors.primary[400]}
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            borderRadius="8px"
            boxShadow={`0 4px 10px ${colors.grey[500]}`}
            padding="20px"
          >
            <ListAltIcon
              sx={{
                color: colors.greenAccent[600],
                fontSize: "50px", // Agrandissement de l'icône
              }}
            />
            <Typography
              variant="h2" // Texte principal agrandi
              sx={{
                color: colors.greenAccent[500],
                fontWeight: "bold",
              }}
            >
              {stats.total}
            </Typography>
            <Typography
              variant="subtitle1" // Sous-titre
              sx={{
                color: colors.grey[300],
              }}
            >
              Total des doléances exprimées
            </Typography>
          </Box>

          {/* Doléances en attente */}
          <Box
            backgroundColor={colors.primary[400]}
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            borderRadius="8px"
            boxShadow={`0 4px 10px ${colors.grey[500]}`}
            padding="20px"
          >
            <ComplaintIcon
              sx={{
                color: colors.greenAccent[600],
                fontSize: "50px", // Agrandissement de l'icône
              }}
            />
            <Typography
              variant="h2"
              sx={{
                color: colors.greenAccent[500],
                fontWeight: "bold",
              }}
            >
              {stats.enAttente}
            </Typography>
            <Typography
              variant="subtitle1" // Sous-titre
              sx={{
                color: colors.grey[300],
              }}
            >
              Doléances en attente
            </Typography>
          </Box>

          {/* Doléances en cours */}
          <Box
            backgroundColor={colors.primary[400]}
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            borderRadius="8px"
            boxShadow={`0 4px 10px ${colors.grey[500]}`}
            padding="20px"
          >
            <ProcessingIcon
              sx={{
                color: colors.greenAccent[600],
                fontSize: "50px", // Agrandissement de l'icône
              }}
            />
            <Typography
              variant="h2"
              sx={{
                color: colors.greenAccent[500],
                fontWeight: "bold",
              }}
            >
              {stats.enCours}
            </Typography>
            <Typography
              variant="subtitle1" // Sous-titre
              sx={{
                color: colors.grey[300],
              }}
            >
              Doléances en cours
            </Typography>
          </Box>

          {/* Doléances résolues */}
          <Box
            backgroundColor={colors.primary[400]}
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            borderRadius="8px"
            boxShadow={`0 4px 10px ${colors.grey[500]}`}
            padding="20px"
          >
            <ResolvedIcon
              sx={{
                color: colors.greenAccent[600],
                fontSize: "50px", // Agrandissement de l'icône
              }}
            />
            <Typography
              variant="h2"
              sx={{
                color: colors.greenAccent[500],
                fontWeight: "bold",
              }}
            >
              {stats.resolues}
            </Typography>
            <Typography
              variant="subtitle1" // Sous-titre
              sx={{
                color: colors.grey[300],
              }}
            >
              Doléances résolues
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardPlaignant;
