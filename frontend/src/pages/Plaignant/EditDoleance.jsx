import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as yup from "yup";
import {
  Box,
  Button,
  debounce,
  FormControl,
  InputLabel,
  List,
  ListItem,
  MenuItem,
  Select,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../Components/global/Header";
import { Formik } from "formik";
import axios from "axios";

const EditDoleance = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const { id } = useParams(); // Récupérer l'ID de la doléance depuis l'URL
  const [doleance, setDoleance] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [dataType, setdataType] = React.useState([]);
  const type_doleance = [];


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

  const [initialValues, setInitialValues] = useState({
    titre: "",
    type_doleance: "",
    description: "",
    adresse: "",
  });

  // retour à la liste
  const handleListComplaint = () => {
    navigate("../ListDoleance");
  };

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
          titre: result.titre,
          id_type: result.typedoleance.id,
          description: result.description,
          adresse: result.adresse,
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

  const sendJsonData = async (values) => {
    console.log("id_type envoyé:", values.id_type); // Afficher la valeur de id_type
    try {
      const token = localStorage.getItem("token");
      const id_user = localStorage.getItem("id");
      const formData = new FormData();
      console.log(values.adresse);
      console.log(coordinates.lat);
      console.log(coordinates.lon);
      formData.append("titre", values.titre);
      formData.append("description", values.description);
      formData.append("id_user", id_user);
      formData.append("id_type", parseInt(values.id_type, 10)); // Conversion en entier
      formData.append("adresse", values.adresse);
      formData.append("latitude", coordinates.lat);
      formData.append("longitude", coordinates.lon);

      const jsonResponse = await fetch(`http://127.0.0.1:8000/api/doleances/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await jsonResponse.json();
      if (!jsonResponse.ok) {
        throw new Error(result.message || "Une erreur est survenue");
      }
      return result;
    } catch (error) {
      //Swal.fire("Erreur", error.message, "error");
      throw error; // Relance l'erreur pour être gérée dans handleFormSubmit
    }
  };

  const handleFormSubmit = async (values) => {
    console.log("Valeurs soumises :", values);
    try {
      const Resultat = await sendJsonData(values);
      console.log(Resultat);

      // Vérifie et envoie le fichier si `values.jointure` est valide
      // if (values.jointure) {
      //   const JointureData = await sendImage(
      //     values.jointure,
      //     Resultat.doleance.id
      //   );
      //   console.log(JointureData);
      // }

      Swal.fire({
        title: "Succès",
        text: Resultat.message,
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
      navigate("../ListDoleance");
    } catch (error) {
      console.log("Erreur:", error.message);
    }
  };

  if (!doleance) return <Typography>Chargement...</Typography>;

  return (
    <Box m="20px">
      <Header title="MODIFICATION" subtitle="Modifier une doléance" />
      <Formik
        onSubmit={handleFormSubmit}
        initialValues={initialValues}
        validationSchema={checkoutSchema}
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
                  value={values.adresse}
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
                onClick={handleFormSubmit}
                type="submit"
                sx={{
                  backgroundColor: colors.greenAccent[600],
                  color: colors.grey[100],
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "10px 20px",
                }}
              >
                Modifier
              </Button>
              {/* <Button
                  type="submit"
                  color="secondary"
                  variant="contained"
                  href="ListDoleance"
                >
                  Create New User
                </Button> */}
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

const checkoutSchema = yup.object().shape({
  description: yup.string().required("Ce champ est requis"),
  adresse: yup.string().required("Ce champ est requis"),
  titre: yup.string().required("Ce champ est requis"),
  score_priorite: yup.string().required("Ce champ est requis"),
});

export default EditDoleance;
