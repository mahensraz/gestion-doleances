import { Box, Button } from "@mui/material";
import Header from "../../Components/global/Header";
import { tokens } from "../../theme";
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "@emotion/react";
import { useNavigate } from "react-router-dom";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";

const Localisation = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const role = localStorage.getItem('role');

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
          jointure: d.jointure,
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
      {/* Vous pouvez mettre un fallback ici si nécessaire */}
      <Box
        height="65vh"
        border={`1px solid ${colors.grey[100]}`}
        borderRadius="4px"
      >
        <MapContainer
          center={[-18.9, 46.9]} // Coordonnées de départ (par exemple Londres)
          zoom={5}
          style={{ width: "100%", height: "100%" }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {data.map((location) => (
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
                  <p style={{ marginBottom: "10px" }}>{location.description}</p>
                  {location.jointure && (
                    <img
                      src={`http://127.0.0.1:8000/storage/uploads/${location.jointure}`}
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
          ))}
        </MapContainer>
      </Box>
    </Box>
  );
};

export default Localisation;
