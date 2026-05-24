import React, { useEffect, useState, useRef } from "react"; // Keep useRef and useEffect at the top
import { useParams } from "react-router-dom";
import { Box, Typography, useMediaQuery } from "@mui/material";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../Components/global/Header";
import { Formik } from "formik";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Button from "@mui/material/Button";
import DownloadIcon from "@mui/icons-material/Download";
import "leaflet-routing-machine";
import { getDistance } from "geolib";

const Test = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const { id } = useParams();
  const [doleance, setDoleance] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const [traitement, setTraitement] = React.useState("");
  const handleChanges = (event) => {
    setTraitement(event.target.value);
  };

  const centre = [-25.0312799, 46.9899092]; // Coordonnées du centre

  const calculateDistance = (start, end) => {
    const distance = getDistance(
      { latitude: start[0], longitude: start[1] },
      { latitude: end[0], longitude: end[1] }
    );
    return (distance / 1000).toFixed(2); // Retourne la distance en km
  };

  const [commentaire, setCommentaire] = useState("");
  const handleChangeComm = (event) => {
    setCommentaire(event.target.value);
  };

  const getColorMarqer = (priorite) => {
    switch (priorite) {
      case "Urgent":
        return colors.redAccent[500];
      case "forte":
        return colors.blueAccent[500];
      case "moyen":
        return colors.greenAccent[500];
      case "faible":
        return colors.grey[500];
      default:
        return colors.grey[500];
    }
  };

  const createCustomIcon = (color) =>
    L.divIcon({
      className: "custom-icon",
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" height="30" viewBox="0 0 24 24" width="30">
          <path fill="${color}" d="M12 2C8.13 2 5 5.13 5 9c0 4.28 4.14 9.34 6.16 11.57.4.46 1.08.46 1.48 0C14.86 18.34 19 13.28 19 9c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5 14.5 7.62 14.5 9s-1.12 2.5-2.5 2.5z"/>
        </svg>
      `,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
    });

  const [initialValues, setInitialValues] = useState({
    nom_prenom: "",
    titre: "",
    type_doleance: "",
    description: "",
    adresse: "",
    statut: "",
    id_technicien: "",
    rapport: null,
  });

  const handleListComplaint = () => {
    navigate("../manageComplaints");
  };

  // Use ref unconditionally here
  const mapRef = useRef(); // Référence pour la carte

  // Call fetchDoleanceDetails inside useEffect (conditionally based on ID)
  useEffect(() => {
    const fetchDoleanceDetails = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/doleances/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des détails de la doléance");
        }

        const result = await response.json();
        setDoleance(result);
        setInitialValues({
          nom_prenom: `${result.utilisateur.nom} ${result.utilisateur.prenom}`,
          titre: result.titre,
          type_doleance: result.typedoleance.nom,
          description: result.description,
          adresse: result.adresse,
          statut: result.statut,
          priorite: result.priorite,
          id_technicien: result.id_technicien,
        });
      } catch (error) {
        Swal.fire("Erreur", "Impossible de récupérer les détails de la doléance.", "error");
      }
    };

    if (id) fetchDoleanceDetails();
  }, [id]);

  // Handle map interaction effect only after the doleance is loaded
  useEffect(() => {
    if (mapRef.current && doleance) {
      const map = mapRef.current.leafletElement;
      const routingControl = L.Routing.control({
        waypoints: [
          L.latLng(centre[0], centre[1]), // Centre
          L.latLng(doleance.latitude, doleance.longitude), // Position de la doléance
        ],
        routeWhileDragging: true,
      }).addTo(map);
    }
  }, [doleance]); // Depend on `doleance` state

  if (!doleance) return <Typography>Chargement...</Typography>;

  const distanceFromCentre = calculateDistance(centre, [
    doleance.latitude,
    doleance.longitude,
  ]);

  return (
    <Box m="20px">
      <Header title="DETAILS" subtitle="Détails de la doléance" />
      <Formik
        initialValues={initialValues}
        enableReinitialize
      >
        {({
          values,
          errors,
          touched,
          handleBlur,
          handleChange,
          handleSubmit,
          setFieldValue,
        }) => (
          <form onSubmit={handleSubmit}>
            <Box display="flex">
              <Box
                height="55vh"
                width="50%"
                marginRight="10px"
                border={`1px solid ${colors.grey[100]}`}
                borderRadius="4px"
              >
                <MapContainer
                  center={[doleance.latitude, doleance.longitude]}
                  zoom={14}
                  style={{ width: "100%", height: "100%" }}
                  scrollWheelZoom={false}
                  ref={mapRef} // Référence à la carte
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* Marqueurs */}
                  <Marker
                    position={centre}
                    icon={L.divIcon({
                      className: "custom-icon",
                      html: `
                        <svg xmlns="http://www.w3.org/2000/svg" height="30" viewBox="0 0 24 24" width="30">
                          <path fill="#FFD700" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
                        </svg>
                      `,
                      iconSize: [30, 30],
                      iconAnchor: [15, 30],
                    })}
                  >
                    <Popup>
                      <div style={{ textAlign: "center" }}>
                        <strong>Centre Medical de Tôlagnaro</strong>
                        <p>Ce point représente le centre de commandement.</p>
                      </div>
                    </Popup>
                  </Marker>

                  <Marker
                    position={[doleance.latitude, doleance.longitude]}
                    icon={createCustomIcon(getColorMarqer(doleance.priorite))}
                  >
                    <Popup>
                      <div style={{ textAlign: "center" }}>
                        <h3>{doleance.titre}</h3>
                        <p>{doleance.description}</p>
                        {/* Autres contenus */}
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </Box>
            </Box>
            <Box display="flex" justifyContent="end" mt="20px">
              <Button
                onClick={handleListComplaint}
                sx={{
                  backgroundColor: colors.redAccent[600],
                  color: colors.grey[100],
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "10px 20px",
                  margin: "0 8px",
                }}
              >
                Annuler
              </Button>

              <Button
                type="submit"
                sx={{
                  backgroundColor: colors.greenAccent[600],
                  color: colors.grey[100],
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "10px 20px",
                }}
              >
                Enregistrer
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

export default Test;
