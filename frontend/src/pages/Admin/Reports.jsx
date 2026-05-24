import { Box, Button } from "@mui/material";
import Header from "../../Components/global/Header";
import { tokens } from "../../theme";
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "@emotion/react";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import "leaflet-routing-machine";
import { getDistance } from "geolib";

const Report = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const centre = [-25.0312799, 46.9899092]; // Coordonnées du centre

  // Fonction pour calculer la distance entre deux points en kilomètres
  const calculateDistance = (start, end) => {
    const distance = getDistance(
      { latitude: start[0], longitude: start[1] },
      { latitude: end[0], longitude: end[1] }
    );
    return (distance / 1000).toFixed(2); // Retourne la distance en km
  };

  const [data, setData] = useState([]);

  const role = localStorage.getItem("role");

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://127.0.0.1:8000/api/doleances", {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des données");
        }

        const result = await response.json();
        const geoData = result.map((d) => ({
          id: d.id,
          adresse: d.adresse,
          latitude: parseFloat(d.latitude),
          longitude: parseFloat(d.longitude),
          priorite: d.priorite,
          photo_preuve: d.photo_preuve,
          titre: d.titre,
          description: d.description,
        }));

        setData(geoData);
      } catch (error) {
        console.error("Erreur:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <Box m="20px">
      {role === "admin" ? (
        <Header
          title="Visualisations cartographiques"
          subtitle="Apérçu des doléances en attente d'assignation"
        />
      ) : role === "technicien" ? (
        <Header
          title="Visualisations cartographiques"
          subtitle="Apérçu des doléances en attente de traitement"
        />
      ) : null}{" "}
      <Box
        height="65vh"
        border={`1px solid ${colors.grey[100]}`}
        borderRadius="4px"
      >
        <MapContainer
          center={centre} // Coordonnées de départ
          zoom={7}
          style={{ width: "100%", height: "100%" }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Marquer le centre avec une icône Maison */}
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

          {data.map((location) => {
            // Calculer la distance pour chaque doléance
            const distanceFromCentre = calculateDistance(centre, [
              location.latitude,
              location.longitude,
            ]);

            return (
              <Marker
                key={location.id}
                position={[location.latitude, location.longitude]}
                icon={createCustomIcon(getColorMarqer(location.priorite))}
              >
                <Popup
                  autoPan={true}
                  autoPanPadding={[50, 50]}
                  offset={[0, -20]}
                  maxWidth="300"
                >
                  <div
                    style={{
                      maxHeight: "250px", // Hauteur maximale pour gérer les débordements
                      overflowY: "auto", // Ajout d'un défilement vertical
                      textAlign: "center",
                      padding: "10px", // Ajout de marges intérieures pour espacer le contenu
                      boxSizing: "border-box", // Inclut les marges dans le calcul des dimensions
                    }}
                  >
                    <h3
                      style={{
                        marginTop: "0", // Réduit l'espace au-dessus du titre
                        marginBottom: "10px", // Ajout d'espacement sous le titre
                        fontSize: "16px", // Taille de police ajustée
                      }}
                    >
                      {location.titre}
                    </h3>
                    <p style={{ marginBottom: "10px" }}>
                      {location.description}
                    </p>
                    {location.photo_preuve && (
                      <img
                        src={`http://127.0.0.1:8000/storage/doleances/photo_preuve/${location.photo_preuve}`}
                        alt="Doléance"
                        style={{
                          width: "100%",
                          maxWidth: "250px",
                          height: "auto",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                        }}
                      />
                    )}
                    {/* Afficher la distance dans le popup */}
                    <p>
                      <strong>Situé à : </strong>
                      {distanceFromCentre} km
                    </p>
                    <Button
                      endIcon={<MdKeyboardDoubleArrowRight />}
                      onClick={() => navigate(`../doleances/${location.id}`)}
                      sx={{
                        backgroundColor: colors.blueAccent[700],
                        color: colors.grey[100],
                        fontSize: "14px",
                        fontWeight: "bold",
                        marginTop: "8px",
                        padding: "8px 20px",
                      }}
                    >
                      Consulter
                    </Button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
          <div
            style={{
              position: "absolute",
              top: "20px", // Positionnement en haut de la carte
              right: "20px", // Positionnement à droite
              backgroundColor: "#fff",
              color: colors.primary[500],
              padding: "10px",
              borderRadius: "8px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              zIndex: 1000, // S'assurer que la légende soit au-dessus de la carte
              display: "flex",
              flexDirection: "column", // Empile les éléments de la légende verticalement
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <i
                style={{
                  background: getColorMarqer("Urgent"),
                  width: "15px",
                  height: "15px",
                  display: "inline-block",
                  marginRight: "5px",
                }}
              ></i>{" "}
              Urgent
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <i
                style={{
                  background: getColorMarqer("forte"),
                  width: "15px",
                  height: "15px",
                  display: "inline-block",
                  marginRight: "5px",
                }}
              ></i>{" "}
              Forte
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <i
                style={{
                  background: getColorMarqer("moyen"),
                  width: "15px",
                  height: "15px",
                  display: "inline-block",
                  marginRight: "5px",
                }}
              ></i>{" "}
              Moyen
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <i
                style={{
                  background: getColorMarqer("faible"),
                  width: "15px",
                  height: "15px",
                  display: "inline-block",
                  marginRight: "5px",
                }}
              ></i>{" "}
              Faible
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <i
                style={{
                  backgroundColor: colors.yellowAccent[500], // Exemple de couleur pour le centre de commandement
                  width: "15px",
                  height: "15px",
                  display: "inline-block",
                  marginRight: "5px",
                }}
              ></i>{" "}
              Centre de Commandement
            </div>
          </div>
        </MapContainer>
      </Box>
    </Box>
  );
};

export default Report;
