import {
  Box,
  Button,
  debounce,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  useTheme,
} from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../Components/global/Header";
import { tokens } from "../../theme";
import { useNavigate } from "react-router-dom";
import React, { useCallback, useState } from "react";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Swal from "sweetalert2";
import axios from "axios";
import ListItemIcon from "@mui/material/ListItemIcon";
import Send from "@mui/icons-material/Send";
import { AttachFile, PhotoCamera } from "@mui/icons-material";

const AddDoleance = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Localisation
  const [adresse, setAdresse] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [coordinates, setCoordinates] = useState({ lat: null, lon: null });

  // Fonction de debounce qui attend 500 ms avant de déclencher l'API
  const fetchSuggestions = useCallback(
    debounce(async (input) => {
      try {
        const response = await axios.get(
          `https://api.locationiq.com/v1/autocomplete.php`,
          {
            params: {
              key: "pk.9b6ea7aeaf1bcc4591142deadf064396",
              q: input,
              limit: 5,
            },
          }
        );
        setSuggestions(response.data);
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des suggestions :",
          error
        );
      }
    }, 500),
    []
  );

  const handleInputChange = (e) => {
    const input = e.target.value;
    setAdresse(input);

    if (input.length > 2) {
      fetchSuggestions(input); // Appel de la fonction de debounce
    } else {
      setSuggestions([]); // Pas de suggestions pour moins de 3 caractères
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setAdresse(suggestion.display_name);
    setCoordinates({ lat: suggestion.lat, lon: suggestion.lon });
    setSuggestions([]);
  };

  const navigate = useNavigate();

  const [dataType, setdataType] = React.useState([]);
  const type_doleance = [];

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

  React.useEffect(() => {
    fetchTypeData();
  }, []);

  dataType.map((items) => {
    if (!type_doleance.some((type) => type.id === items.id)) {
      type_doleance.push({
        id: items.id,
        nom: items.nom,
        description: items.description,
      });
    }
  });

  const handleListDoleance = () => {
    navigate("../ListDoleance", { relative: "path" });
  };

  const sendJsonData = async (values) => {
    console.log("données:", values);
    try {
      const token = localStorage.getItem("token");
      const id_user = localStorage.getItem("id");
      const formData = new FormData();
      console.log(adresse);
      formData.append("titre", values.titre);
      formData.append("description", values.description);
      formData.append("id_user", id_user);
      formData.append("id_type", parseInt(values.id_type, 10)); // Conversion en entier
      formData.append("adresse", adresse);
      formData.append("latitude", coordinates.lat);
      formData.append("longitude", coordinates.lon);

      const jsonResponse = await fetch("http://127.0.0.1:8000/api/doleances", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await jsonResponse.json();
      return result;
    } catch (error) {
      //Swal.fire("Erreur", error.message, "error");
      throw error; // Relance l'erreur pour être gérée dans handleFormSubmit
    }
  };

  const sendUpload = async (photoPreuve, piecesJustificatives, idDoleance) => {
    try {
      const formData = new FormData();

      // Ajout des fichiers et de l'ID doléance au FormData
      if (photoPreuve) {
        formData.append("photo_preuve", photoPreuve);
      }
      if (piecesJustificatives) {
        formData.append("pices_justificatives", piecesJustificatives);
      }
      formData.append("idDoleance", idDoleance);

      // Envoi de la requête
      const response = await fetch("http://127.0.0.1:8000/api/uploadfile", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      // Gestion de la réponse
      console.log("Succès", "Fichiers téléchargés avec succès.", "success");
      return result;
    } catch (error) {
      Swal.fire("Erreur", error.message, "error");
      throw error;
    }
  };

  const handleFormSubmit = async (values) => {
    console.log("Valeurs soumises :", values);

    try {
      // Envoi des données JSON
      const resultat = await sendJsonData({
        titre: values.titre,
        description: values.description,
        id_user: values.id_user,
        id_type: values.id_type,
        adresse: values.adresse,
        latitude: values.latitude,
        longitude: values.longitude,
      });

      console.log("Résultat JSON :", resultat);

      // Envoi des fichiers si disponibles
      if (values.photo_preuve || values.pieces_justificatives) {
        const uploadResult = await sendUpload(
          values.photo_preuve,
          values.pieces_justificatives,
          resultat.doleance.id // Utilise l'ID retourné
        );

        console.log("Résultat Upload :", uploadResult);
      }

      // Succès
      Swal.fire({
        title: "Succès",
        text: resultat.message || "Doléance ajoutée avec succès.",
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });

      navigate("../ListDoleance"); // Redirection
    } catch (error) {
      console.error("Erreur :", error.message);

      Swal.fire({
        title: "Erreur",
        text: error.message || "Une erreur est survenue lors de la soumission.",
        icon: "error",
      });
    }
  };

  return (
    <Box m="20px">
      <Header
        title="Formulaire de Soumission"
        subtitle="Soumèttre une nouvelle doléance"
      />

      <Formik
        onSubmit={handleFormSubmit}
        initialValues={initialValues}
        validationSchema={checkoutSchema}
      >
        {({
          values,
          errors,
          touched,
          handleBlur,
          handleChange,
          handleSubmit,
          setFieldValue, // Utilisez setFieldValue pour gérer le fichier jointure
        }) => (
          <form onSubmit={handleSubmit}>
            <Box
              display="grid"
              gap="30px"
              gridTemplateColumns="repeat(4, minmax(0, 1fr))"
              sx={{
                "& > div": { gridColumn: isNonMobile ? undefined : "span 4" },
              }}
            >
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Nature ou titre de votre doléance *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.titre}
                name="titre"
                error={!!touched.titre && !!errors.titre}
                helperText={touched.titre && errors.titre}
                sx={{ gridColumn: "span 2" }}
              />
              <FormControl
                fullWidth
                variant="filled"
                sx={{ gridColumn: "span 2" }}
              >
                <InputLabel>Catégorie de la doléance *</InputLabel>
                <Select
                  name="id_type"
                  value={values.id_type}
                  onChange={(e) => {
                    setFieldValue("id_type", e.target.value); // Utilisation de setFieldValue
                  }}
                  onBlur={handleBlur}
                  error={!!touched.id_type && !!errors.id_type}
                  helpertext={touched.id_type && errors.id_type}
                >
                  {type_doleance.map((type, index) => (
                    <MenuItem key={index} value={type.id}>
                      {type.nom}
                      {/* {"    >>>    "}{type.description} */}
                    </MenuItem>
                  ))}
                </Select>

                {touched.id_type && errors.id_type && (
                  <p style={{ color: "red", fontSize: "10px" }}>
                    {errors.id_type}
                  </p>
                )}
              </FormControl>
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Ses déscriptions *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.description}
                name="description"
                error={!!touched.description && !!errors.description}
                helperText={touched.description && errors.description}
                sx={{ gridColumn: "span 4" }}
              />
              <Box sx={{ gridColumn: "span 2", position: "relative" }}>
                <TextField
                  fullWidth
                  variant="filled"
                  type="text"
                  label="Adresse de la doléance"
                  onChange={handleInputChange}
                  value={adresse}
                  name="adresse"
                  error={!!touched.adresse && !!errors.adresse}
                  helperText={touched.adresse && errors.adresse}
                />

                {suggestions.length > 0 && (
                  <List
                    sx={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      bgcolor: "background.paper",
                      zIndex: 10,
                      maxHeight: 200,
                      overflow: "auto",
                    }}
                  >
                    {suggestions.map((suggestion, index) => (
                      <ListItem
                        button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion.display_name}
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
              {/* {coordinates.lat && coordinates.lon && (
                <Box mt={2}>
                  <p>Latitude : {coordinates.lat}</p>
                  <p>Longitude : {coordinates.lon}</p>
                </Box>
              )} */}
              {/* <TextField
                fullWidth
                variant="filled"
                type="file"
                onChange={(e) =>
                  setFieldValue("jointure", e.currentTarget.files[0])
                }
                name="jointure"
                error={!!touched.jointure && !!errors.jointure}
                helperText={touched.jointure && errors.jointure}
                sx={{ gridColumn: "span 2" }}
              /> */}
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
                        setFieldValue("photo_preuve", file); // Enregistre si valide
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
                    Choisir la photo pour preuve
                  </Box>
                </label>
                <Box
                  sx={{
                    marginTop: "8px",
                    fontSize: "0.875rem",
                    color: colors.greenAccent[100],
                  }}
                >
                  {touched.photo_preuve && errors.photo_preuve
                    ? errors.photo_preuve
                    : values.photo_preuve
                      ? `Fichier sélectionné : ${values.photo_preuve.name}`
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
                        setFieldValue("pieces_justificatives", file); // Enregistre si valide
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
                    Choisir la pièce justificative
                  </Box>
                </label>
                <Box
                  sx={{
                    marginTop: "8px",
                    fontSize: "0.875rem",
                    color: colors.greenAccent[100],
                  }}
                >
                  {touched.pieces_justificatives && errors.pieces_justificatives
                    ? errors.pieces_justificatives
                    : values.pieces_justificatives
                      ? `Fichier sélectionné : ${values.pieces_justificatives.name}`
                      : "Aucun fichier choisi"}
                </Box>
              </Box>
            </Box>
            <Box display="flex" justifyContent="end" mt="20px">
              <Button
                onClick={handleListDoleance}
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
                onClick={handleFormSubmit}
                type="submit"
                sx={{
                  backgroundColor: colors.greenAccent[600],
                  color: colors.grey[100],
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "10px 10px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                Soumettre
                {/* <ListItemIcon sx={{ marginLeft: "4px", alignItems: "center",paddingRight: "-38px" }}>
                  <Send fontSize="small" />
                </ListItemIcon> */}
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

const checkoutSchema = yup.object().shape({
  titre: yup.string().required("Champ requis"),
  id_type: yup
    .number()
    .positive("Le type de doléance est requis")
    .integer("Le type de doléance est requis")
    .required("Champ requis"),
  description: yup.string().required("Champ requis"),
  // adresse: yup.string().required("Champ requis"),
  // jointure: yup.mixed().nullable(), // Valider le champ jointure comme un type mixte, optionnel
});

const initialValues = {
  titre: "",
  id_type: "",
  description: "",
  adresse: "",
  pieces_justificatives: null,
  photo_preuve: null,
};

export default AddDoleance;
