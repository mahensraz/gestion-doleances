import { Box, Button, debounce, TextField, useTheme } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../../Components/global/Header";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import React, { useCallback, useState } from "react";
import { tokens } from "../../../theme";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import axios from "axios";
import { PhotoCamera } from '@mui/icons-material';

export default function AddUser() {
  const isNonMobile = useMediaQuery("(min-width:600px)");

  const [sexe, setSexe] = React.useState("");
  const handleChanges = (event) => {
    setSexe(event.target.value);
  };

  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const navigate = useNavigate();
  const handleList = () => {
    navigate("../manageUsers");
  };

  const [adresse, setAdresse] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [coordinates, setCoordinates] = useState({ lat: null, lon: null });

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

  const handleFormSubmit = async (values, { resetForm }) => {
    const parent = values.a_enfants ? 1 : 0;
    //console.log(parent);
    try {
      const formData = new FormData();
      formData.append("nom", values.nom);
      formData.append("prenom", values.prenom);
      formData.append("sexe", sexe);
      formData.append("a_enfants", 0);
      formData.append("nbr_enfants", 0);
      formData.append("adresse", adresse);
      formData.append("longitude", coordinates.lon);
      formData.append("latitude", coordinates.lat);
      formData.append("email", values.email);
      formData.append("telephone", values.telephone);
      formData.append("password", values.password);
      formData.append("specialite", values.specialite);
      formData.append("image", values.image);
      formData.append("password_confirmation", values.confirme_password);
      formData.append("role", "technicien");

      const response = await fetch("http://127.0.0.1:8000/api/register", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      //console.log(result);

      if (!response.ok) {
        const errorData = await response.json();
        //console.log(errorData);
        throw new Error(errorData.message || "Une erreur est survenue");
      }
      Swal.fire({
        title: "Succès",
        text: result.message,
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
      resetForm(); // Réinitialiser le formulaire après la soumission réussie
      navigate("../manageUsers");
    } catch (error) {
      Swal.fire("Erreur", error.message, "error");
    }
  };

  return (
    <Box m="20px">
      <Box>
        <Header
          title="INSCRIRE UN TECHNICIEN"
          subtitle="Créer un compte technicien"
        />
      </Box>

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
                label="Nom *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.nom}
                name="nom"
                error={!!touched.nom && !!errors.nom}
                helperText={touched.nom && errors.nom}
                sx={{ gridColumn: "span 0.5" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Prénom"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.prenom}
                name="prenom"
                error={!!touched.prenom && !!errors.prenom}
                helperText={touched.prenom && errors.prenom}
                sx={{ gridColumn: "span 0.5" }}
              />

              <TextField
                fullWidth
                variant="filled"
                type="email"
                label="Adresse email *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.email}
                name="email"
                error={!!touched.email && !!errors.email}
                helperText={touched.email && errors.email}
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="password"
                label="Mot de passe *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.password}
                name="password"
                error={!!touched.password && !!errors.password}
                helperText={touched.password && errors.password}
                sx={{ gridColumn: "span 0.5" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="password"
                label="Confirmer mot de passe *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.confirme_password}
                name="confirme_password"
                error={
                  !!touched.confirme_password && !!errors.confirme_password
                }
                helperText={
                  touched.confirme_password && errors.confirme_password
                }
                sx={{ gridColumn: "span 0.5" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="tel"
                label="Téléphone *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.telephone}
                name="telephone"
                error={!!touched.telephone && !!errors.telephone}
                helperText={touched.telephone && errors.telephone}
                sx={{ gridColumn: "span 2" }}
              />

              <Box sx={{ gridColumn: "span 2", position: "relative" }}>
                <TextField
                  fullWidth
                  variant="filled"
                  type="text"
                  label="Adresse *"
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

              <FormControl sx={{ minWidth: 120 }} size="little">
                <InputLabel>Sexe</InputLabel>
                <Select value={sexe} onChange={handleChanges}>
                  <MenuItem value={"masculin"}>Masculin</MenuItem>
                  <MenuItem value={"féminin"}>Féminin</MenuItem>
                  <MenuItem value={"autre"}>Autre</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Spécialite *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.specialite}
                name="specialite"
                error={!!touched.specialite && !!errors.specialite}
                helperText={touched.specialite && errors.specialite}
                sx={{ gridColumn: "span 2" }}
              />
              <Box sx={{ gridColumn: "span 2" }}>
                <label htmlFor="image-upload">
                  <input
                    accept="image/jpeg, image/png, image/jpg, image/gif, image/svg+xml"
                    id="image-upload"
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
                        setFieldValue("image", file); // Enregistre si valide
                      }
                    }}
                  />
                  <Box
                    sx={{
                      display: "inline-block",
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
                    Choisir photo de profil
                  </Box>
                </label>
                <Box
                  sx={{
                    marginTop: "8px",
                    fontSize: "0.875rem",
                    color: colors.greenAccent[100],
                  }}
                >
                  {touched.image && errors.image
                    ? errors.image
                    : values.image
                      ? `Fichier sélectionné : ${values.image.name}`
                      : "Aucune image choisie"}
                </Box>
              </Box>
            </Box>
            <Box display="flex" justifyContent="end" mt="20px">
              <Button
                onClick={handleList}
                sx={{
                  backgroundColor: colors.redAccent[600],
                  color: colors.grey[100],
                  fontSize: "14px",
                  fontWeight: "bold",
                  padding: "10px 20px",
                  margin: "0 8px 0 0",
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
                Ajouter
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
}

const phoneRegExp =
  /^((\+[1-9]{1,4}[ -]?)|(\([0-9]{2,3}\)[ -]?)|([0-9]{2,4})[ -]?)*?[0-9]{3,4}[ -]?[0-9]{3,4}$/;

const checkoutSchema = yup.object().shape({
  nom: yup.string().required("Champ requis"),
  prenom: yup.string(),
  email: yup.string().email("Email invalide").required("Champ requis"),
  password: yup.string().required("Champ requis"),
  // telephone: yup.string().required("Champ requis"),
  confirme_password: yup
    .string()
    .oneOf(
      [yup.ref("password"), null],
      "Les mots de passe doivent correspondre"
    )
    .required("Champ requis"),
  telephone: yup
    .string()
    .matches(phoneRegExp, "Numéro de téléphone invalide")
    .required("Champ requis"),
  // adresse: yup.string().required("Champ requis"),
  specialite: yup.string().required("Champ requis"),
  image: yup.mixed(),
});

const initialValues = {
  nom: "",
  prenom: "",
  email: "",
  password: "",
  confirme_password: "",
  telephone: "",
  sexe: "",
  adresse: "",
  specialite: "",
  image: null,
};
