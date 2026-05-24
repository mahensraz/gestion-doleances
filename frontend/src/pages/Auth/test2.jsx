import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
// import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
// import { renderToString } from 'react-dom/server';
import { tokens } from "../../theme";
import { useTheme } from "@emotion/react";

const GeographyChart = () => {
  const [data, setData] = useState([]);
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const customIcon = L.divIcon({
    className: "custom-icon",
    html: `
      <svg xmlns="http://www.w3.org/2000/svg" height="30" viewBox="0 0 24 24" width="30">
        <path fill="${colors.redAccent[500]}" d="M12 2C8.13 2 5 5.13 5 9c0 4.28 4.14 9.34 6.16 11.57.4.46 1.08.46 1.48 0C14.86 18.34 19 13.28 19 9c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5 14.5 7.62 14.5 9s-1.12 2.5-2.5 2.5z"/>
      </svg>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
  });
  

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/cartographie", {
          method: "GET",
          headers: {
            Accept: "application/json",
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
        }));

        setData(geoData);
      } catch (error) {
        console.error("Erreur:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <MapContainer
      center={[-18.9, 46.9]} // Coordonnées de départ (par exemple Londres)
      zoom={4}
      style={{ width: "100%", height: "500px" }}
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
          icon={customIcon}
        >
          <Popup>{location.adresse}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default GeographyChart;
