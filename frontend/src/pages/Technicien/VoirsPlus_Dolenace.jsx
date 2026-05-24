import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
//import * as yup from "yup";
import { Box, TextField, Typography, useMediaQuery } from "@mui/material";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../Components/global/Header";
import { Formik } from "formik";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CssVarsProvider } from "@mui/joy/styles";
import Textarea from "@mui/joy/Textarea";
import { styled } from "@mui/material/styles";
import Button from "@mui/material/Button";
//import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import dayjs from "dayjs";
import DownloadIcon from "@mui/icons-material/Download";
import { AttachFile, PhotoCamera } from "@mui/icons-material";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";

import "leaflet-routing-machine";
import { getDistance } from "geolib";

const VoirsPlusDoleance = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const { id } = useParams(); // Récupérer l'ID de la doléance depuis l'URL
  const [doleance, setDoleance] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const [traitement, setTraitement] = React.useState("");
  const handleChanges = (event) => {
    setTraitement(event.target.value);
  };

  const centre = [-25.0312799, 46.9899092]; // Coordonnées du centre

  // Fonction pour calculer la distance entre deux points en kilomètres
  const calculateDistance = (start, end) => {
    const distance = getDistance(
      { latitude: start[0], longitude: start[1] },
      { latitude: end[0], longitude: end[1] }
    );
    return (distance / 1000).toFixed(2); // Retourne la distance en km
  };

  const VisuallyHiddenInput = styled("input")({
    clip: "rect(0 0 0 0)",
    clipPath: "inset(50%)",
    height: 1,
    position: "absolute",
    bottom: 0,
    left: 0,
    whiteSpace: "nowrap",
    width: 1,
  });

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

  // retour à la liste
  const handleListComplaint = () => {
    navigate("../manageComplaints");
  };

  const handleFormSubmit = async (values) => {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("id_doleance", id);
    console.log(traitement);
    console.log(commentaire);
    formData.append("statut", traitement);
    if (values.photo_traitement) {
      formData.append("photo_traitement", values.photo_traitement);
    }

    if (values.rapport_traitement) {
      formData.append("rapport_traitement", values.rapport_traitement);
    }

    if (commentaire) {
      formData.append("motif_traitement", commentaire);
    }
    try {
      const response = await fetch("http://127.0.0.1:8000/api/traitement", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });
      const result = await response.json();
      console.log(result);
      if (!response.ok) {
        throw new Error(result.message || "Une erreur est survenue");
      }
      Swal.fire({
        title: "Succès",
        text: result.message,
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
      navigate("../manageComplaints");
    } catch (error) {
      console.log(error);

      Swal.fire(
        "Erreur",
        "Impossible d'enregistre le traitement de la doleance.",
        "error"
      );
    }
  };

  useEffect(() => {
    // Fonction pour récupérer les détails de la doléance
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
          throw new Error(
            "Erreur lors de la récupération des détails de la doléance"
          );
        }

        const result = await response.json();
        setDoleance(result); // Mise à jour du state avec les détails de la doléance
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
        Swal.fire(
          "Erreur",
          "Impossible de récupérer les détails de la doléance.",
          "error"
        );
      }
    };

    if (id) fetchDoleanceDetails();
  }, [id]);

  if (!doleance) return <Typography>Chargement...</Typography>;

  const distanceFromCentre = calculateDistance(centre, [
    doleance.latitude,
    doleance.longitude,
  ]);

  return (
    <Box m="20px">
      <Header title="DETAILS" subtitle="Détails de la doléance" />
      <Formik
        onSubmit={handleFormSubmit}
        initialValues={initialValues}
        // validationSchema={checkoutSchema}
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
                {/* <MapContainer
                  center={[doleance.latitude, doleance.longitude]}
                  zoom={14}
                  style={{ width: "100%", height: "100%" }}
                  scrollWheelZoom={false}
                  whenCreated={(map) => {
                    const routingControl = L.Routing.control({
                      waypoints: [
                        L.latLng(centre[0], centre[1]), // Centre
                        L.latLng(doleance.latitude, doleance.longitude), // Position de la doléance
                      ],
                      routeWhileDragging: true,
                    }).addTo(map); // Ajouter l'itinéraire sur la carte
                  }}
                ></MapContainer> */}
                <MapContainer
                  center={[doleance.latitude, doleance.longitude]} // Coordonnées de départ
                  zoom={14}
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

                  <Marker
                    key={doleance.id}
                    position={[doleance.latitude, doleance.longitude]}
                    icon={createCustomIcon(getColorMarqer(doleance.priorite))}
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
                          {doleance.titre}
                        </h3>
                        <p style={{ marginBottom: "10px" }}>
                          {doleance.description}
                        </p>
                        {doleance.photo_preuve && (
                          <img
                            src={`http://127.0.0.1:8000/storage/doleances/photo_preuve/${doleance.photo_preuve}`}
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

                        {/* Affichage du lien de téléchargement pour la pièce justificative */}
                        {doleance.pices_justificatives && (
                          <a
                            href={`http://127.0.0.1:8000/storage/doleances/pieces_justificatives/${doleance.pices_justificatives}`}
                            download
                            style={{
                              display: "inline-block",
                              marginTop: "10px",
                              textDecoration: "none",
                              backgroundColor: colors.greenAccent[500], // Couleur de fond pour le bouton
                              color: "white", // Couleur du texte
                              padding: "8px 12px", // Espacement du bouton
                              borderRadius: "5px", // Coins arrondis
                              fontSize: "14px",
                              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Légère ombre
                            }}
                          >
                            <DownloadIcon style={{ fontSize: "18px" }} />
                            Télécharger la pièce justificative
                          </a>
                        )}
                        {/* Afficher la distance dans le popup */}
                        <p>
                          <strong>Situé à : </strong>
                          {distanceFromCentre} km
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between", // Espacement entre les éléments de la légende
                    padding: "10px",
                    backgroundColor: "#fff",
                    color: colors.primary[500],
                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    borderRadius: "8px",
                    marginTop: "10px",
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
              </Box>
              <Box
                display="grid"
                width="50%"
                gap="10px"
                gridTemplateColumns="repeat(4, minmax(0, 1fr))"
                sx={{
                  "& > div": { gridColumn: isNonMobile ? undefined : "span 4" },
                }}
              >
                <Box
                  sx={{
                    backgroundColor: colors.grey[100],
                    // padding: "2px 0 4px 10px",
                    // borderRadius: "8px",
                    padding: "0px 22px",
                    borderRadius: "8px",
                    border: `1px solid ${colors.grey[300]}`,
                    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
                    gridColumn: "span 4",
                    //width: "520px",
                    margin: "0 auto", // Centrage horizontal
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: "bold",
                      marginBottom: "12px",
                      textAlign: "center",
                      color: colors.grey[800],
                    }}
                  >
                    Informations sur la Doléance
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "max-content auto", // Ajuste les colonnes : libellés + contenu
                      gap: "8px",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color: colors.grey[700],
                        textAlign: "right",
                        paddingRight: "8px", // Espace pour les deux-points
                      }}
                    >
                      Nom du Plaignant :
                    </Typography>
                    <Typography sx={{ color: colors.grey[700] }}>
                      {doleance.utilisateur.nom} {doleance.utilisateur.prenom}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color: colors.grey[700],
                        textAlign: "right",
                        paddingRight: "8px", // Espace pour les deux-points
                      }}
                    >
                      Contact :
                    </Typography>
                    <Typography sx={{ color: colors.grey[700] }}>
                      {doleance.utilisateur.email}{" "}
                      {doleance.utilisateur.telephone}
                    </Typography>

                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color: colors.grey[700],
                        textAlign: "right",
                        paddingRight: "8px",
                      }}
                    >
                      Type de doléance :
                    </Typography>
                    <Typography sx={{ color: colors.grey[700] }}>
                      {doleance.typedoleance.nom}
                    </Typography>

                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color: colors.grey[700],
                        textAlign: "right",
                        paddingRight: "8px",
                      }}
                    >
                      Adresse :
                    </Typography>
                    <Typography
                      sx={{
                        color: colors.grey[700],
                        wordWrap: "break-word",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {doleance.utilisateur.adresse}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color: colors.grey[700],
                        textAlign: "right",
                        paddingRight: "8px", // Espace pour les deux-points
                      }}
                    >
                      Commentaire :
                    </Typography>
                    <Typography sx={{ color: colors.grey[700] }}>
                      {doleance.commentaireAdmin}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: "bold",
                        color: colors.grey[700],
                        textAlign: "right",
                        paddingRight: "8px",
                      }}
                    >
                      Date de soumission :
                    </Typography>
                    <Typography
                      sx={{
                        color: colors.grey[700],
                        wordWrap: "break-word",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {/* Formatage de la date */}
                      {doleance.created_at
                        ? dayjs(doleance.created_at).format(
                            "DD MMMM YYYY, HH:mm"
                          )
                        : "Non spécifié"}
                    </Typography>
                  </Box>
                </Box>

                {/* <TextField
                  fullWidth
                  variant="filled"
                  type="file"
                  onChange={(e) =>
                    setFieldValue("rapport", e.currentTarget.files[0])
                  }
                  name="rapport"
                  error={!!touched.rapport && !!errors.rapport}
                  helperText={touched.rapport && errors.rapport}
                  sx={{ gridColumn: "span 4" }}
                /> */}

                <FormControl
                  sx={{ m: 1, minWidth: 120, marginRight: "16px" }}
                  size="small"
                >
                  <InputLabel>Résultat</InputLabel>
                  <Select value={traitement} onChange={handleChanges}>
                    <MenuItem value={""}>-- Sélectionnez --</MenuItem>
                    <MenuItem value={"résoulu"}>Résolue</MenuItem>
                    <MenuItem value={"non resolu"}>Non résolue</MenuItem>
                    <MenuItem value={"rejeté"}>Rejeté</MenuItem>
                  </Select>
                </FormControl>

                {/* Condition pour afficher les champs selon le traitement */}
                {traitement !== "" && (
                  <>
                    {/* Afficher Picture et Rapport si le traitement est "résoulu" */}
                    {traitement === "résoulu" && (
                      <>
                        <Box sx={{ gridColumn: "span 1" }}>
                          <label htmlFor="photo-upload">
                            <input
                              accept="image/jpeg, image/png, image/jpg, image/gif, image/svg+xml"
                              id="photo-upload"
                              type="file"
                              style={{ display: "none" }}
                              onChange={(e) => {
                                const file = e.currentTarget.files[0];
                                const allowedTypes = [
                                  "image/jpeg",
                                  "image/png",
                                  "image/jpg",
                                  "image/gif",
                                  "image/svg+xml",
                                ];
                                if (file && !allowedTypes.includes(file.type)) {
                                  alert(
                                    "Veuillez sélectionner une image valide (jpeg, png, jpg, gif, svg)."
                                  );
                                  e.target.value = null; // Réinitialise si invalide
                                } else {
                                  setFieldValue("photo_traitement", file); // Enregistre si valide
                                }
                              }}
                            />
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                backgroundColor: colors.blueAccent[500],
                                color: colors.grey[100],
                                padding: "10px 15px",
                                borderRadius: "5px",
                                cursor: "pointer",
                                border: `1px solid ${colors.grey[100]}`,
                                textAlign: "center",
                                "&:hover": {
                                  backgroundColor: colors.blueAccent[600],
                                },
                              }}
                            >
                              <PhotoCamera sx={{ marginRight: "8px" }} />
                              Picture
                            </Box>
                          </label>
                          <Box
                            sx={{
                              marginTop: "8px",
                              fontSize: "0.875rem",
                              color: colors.greenAccent[100],
                            }}
                          >
                            {touched.photo_traitement && errors.photo_traitement
                              ? errors.photo_traitement
                              : values.photo_traitement
                                ? `Fichier sélectionné : ${values.photo_traitement.name}`
                                : "Aucune image choisie"}
                          </Box>
                        </Box>

                        <Box sx={{ gridColumn: "span 1" }}>
                          <label htmlFor="file-upload">
                            <input
                              accept=".doc,.docx,.xls,.xlsx,.pdf,.txt"
                              id="file-upload"
                              type="file"
                              style={{ display: "none" }}
                              onChange={(e) => {
                                const file = e.currentTarget.files[0];
                                const allowedTypes = [
                                  "application/msword", // .doc
                                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
                                  "application/vnd.ms-excel", // .xls
                                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
                                  "application/pdf", // .pdf
                                  "text/plain", // .txt
                                ];
                                if (file && !allowedTypes.includes(file.type)) {
                                  alert(
                                    "Veuillez sélectionner un fichier valide (doc, docx, xls, xlsx, pdf, txt)."
                                  );
                                  e.target.value = null; // Réinitialise si invalide
                                } else {
                                  setFieldValue("rapport_traitement", file); // Enregistre si valide
                                }
                              }}
                            />
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                backgroundColor: colors.blueAccent[500],
                                color: colors.grey[100],
                                padding: "10px 15px",
                                borderRadius: "5px",
                                cursor: "pointer",
                                border: `1px solid ${colors.grey[100]}`,
                                textAlign: "center",
                                "&:hover": {
                                  backgroundColor: colors.blueAccent[600],
                                },
                              }}
                            >
                              <AttachFile sx={{ marginRight: "8px" }} />
                              Rapport
                            </Box>
                          </label>
                          <Box
                            sx={{
                              marginTop: "8px",
                              fontSize: "0.875rem",
                              color: colors.greenAccent[100],
                            }}
                          >
                            {touched.rapport_traitement &&
                            errors.rapport_traitement
                              ? errors.rapport_traitement
                              : values.rapport_traitement
                                ? `Fichier sélectionné : ${values.rapport_traitement.name}`
                                : "Aucun fichier choisi"}
                          </Box>
                        </Box>
                      </>
                    )}

                    {/* Afficher seulement Rapport et Motif si "non resolu" */}
                    {traitement === "non resolu" && (
                      <>
                        <Box sx={{ gridColumn: "span 1" }}>
                          <label htmlFor="file-upload">
                            <input
                              accept=".doc,.docx,.xls,.xlsx,.pdf,.txt"
                              id="file-upload"
                              type="file"
                              style={{ display: "none" }}
                              onChange={(e) => {
                                const file = e.currentTarget.files[0];
                                const allowedTypes = [
                                  "application/msword", // .doc
                                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
                                  "application/vnd.ms-excel", // .xls
                                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
                                  "application/pdf", // .pdf
                                  "text/plain", // .txt
                                ];
                                if (file && !allowedTypes.includes(file.type)) {
                                  alert(
                                    "Veuillez sélectionner un fichier valide (doc, docx, xls, xlsx, pdf, txt)."
                                  );
                                  e.target.value = null; // Réinitialise si invalide
                                } else {
                                  setFieldValue("rapport_traitement", file); // Enregistre si valide
                                }
                              }}
                            />
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                backgroundColor: colors.blueAccent[500],
                                color: colors.grey[100],
                                padding: "10px 15px",
                                borderRadius: "5px",
                                cursor: "pointer",
                                border: `1px solid ${colors.grey[100]}`,
                                textAlign: "center",
                                "&:hover": {
                                  backgroundColor: colors.blueAccent[600],
                                },
                              }}
                            >
                              <AttachFile sx={{ marginRight: "8px" }} />
                              Rapport
                            </Box>
                          </label>
                          <Box
                            sx={{
                              marginTop: "8px",
                              fontSize: "0.875rem",
                              color: colors.greenAccent[100],
                            }}
                          >
                            {touched.rapport_traitement &&
                            errors.rapport_traitement
                              ? errors.rapport_traitement
                              : values.rapport_traitement
                                ? `Fichier sélectionné : ${values.rapport_traitement.name}`
                                : "Aucun fichier choisi"}
                          </Box>
                        </Box>
                      </>
                    )}

                    {/* Afficher seulement Motif si "rejeté" */}
                    {traitement === "rejeté" && (
                      <Box sx={{ gridColumn: "span 3" }}>
                        <CssVarsProvider>
                          <Textarea
                            minRows={1.5}
                            value={commentaire}
                            onChange={handleChangeComm}
                            placeholder="Motif *"
                            sx={{
                              gridColumn: "span 4",
                              backgroundColor: colors.blueAccent[200],
                              color: colors.primary[900],
                              fontSize: "14px",
                              borderRadius: "8px",
                              border: `1px solid ${colors.grey[300]}`,
                              padding: "10px",
                              "&:focus": {
                                border: `1px solid ${colors.blueAccent[600]}`, // Bordure en focus
                                outline: "none",
                              },
                            }}
                          />
                        </CssVarsProvider>
                      </Box>
                    )}
                  </>
                )}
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

// const checkoutSchema = yup.object().shape({
//     nom_prenom: yup.string().required("Ce champ est requis"),
//     titre: yup.string().required("Ce champ est requis"),
//     score_priorite: yup
//     .number()
//     .typeError("Doit être un nombre")
//     .min(0, "Le score de priorité doit être supérieur ou égal à 0")
//     .max(20, "Le score de priorité doit être inférieur ou égal à 20")
//     .required("Champ requis"),
//   });

export default VoirsPlusDoleance;
