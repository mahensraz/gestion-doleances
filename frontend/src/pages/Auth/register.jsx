import {
  Box,
  Button,
  debounce,
  Stack,
  TextField,
  useTheme,
} from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../Components/global/Header";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import React, { useCallback, useState } from "react";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { tokens } from "../../theme";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import MuiCard from "@mui/material/Card";
import ColorModeSelect from "../../shared-theme/ColorModeSelect";
import AppTheme from "../../shared-theme/AppTheme";
import axios from "axios";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import { PhotoCamera } from "@mui/icons-material";

const Card = styled(MuiCard)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignSelf: "center",
  width: "100%",
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: "auto",
  [theme.breakpoints.up("sm")]: {
    maxWidth: "60%",
  },
  boxShadow:
    "hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px",
  ...theme.applyStyles("dark", {
    boxShadow:
      "hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px",
  }),
}));

const RegisterContainer = styled(Stack)(({ theme }) => ({
  minHeight: "100%",
  padding: theme.spacing(2),
  [theme.breakpoints.up("sm")]: {
    padding: theme.spacing(4),
  },
  "&::before": {
    content: '""',
    display: "block",
    position: "absolute",
    zIndex: -1,
    inset: 0,
    backgroundImage:
      "radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))",
    backgroundRepeat: "no-repeat",
    ...theme.applyStyles("dark", {
      backgroundImage:
        "radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))",
    }),
  },
}));

const Register = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");

  const [sexe, setSexe] = React.useState("");
  const handleChanges = (event) => {
    setSexe(event.target.value);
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

  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const navigate = useNavigate();
  const handleSignin = () => {
    navigate("/");
  };

  const handleFormSubmit = async (values, { resetForm }) => {
    const parent = values.a_enfants ? 1 : 0;
    const nbrEnfants = values.a_enfants ? parseInt(values.nbr_enfants) || 0 : 0;

    try {
      const formData = new FormData();
      formData.append("nom", values.nom);
      formData.append("prenom", values.prenom);
      formData.append("sexe", sexe);
      formData.append("a_enfants", parent);
      formData.append("nbr_enfants", nbrEnfants); // Use the updated value
      formData.append("adresse", adresse);
      formData.append("longitude", coordinates.lon);
      formData.append("latitude", coordinates.lat);
      formData.append("email", values.email);
      formData.append("telephone", values.telephone);
      formData.append("password", values.password);
      formData.append("image", values.image);
      formData.append("password_confirmation", values.confirme_password);
      formData.append("role", "plaignant");
      const response = await fetch("http://127.0.0.1:8000/api/register", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      //console.log(result);

      if (!response.ok) {
        // Si la réponse n'est pas ok, on lance une erreur avec les données renvoyées
        throw new Error(result.message || "Une erreur est survenue");
      }
      Swal.fire({
        title: "Succès",
        text: result.message,
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
      resetForm(); // Réinitialiser le formulaire après la soumission réussie
      navigate("/");
    } catch (error) {
      Swal.fire("Erreur", error.message, "error");
    }
  };

  return (
    <AppTheme>
      <CssBaseline enableColorScheme />
      <RegisterContainer>
        <ColorModeSelect
          sx={{ position: "fixed", top: "1rem", right: "1rem" }}
        />
        <Card>
          <Box>
            <Header subtitle="INSCRIPTION" />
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
                    "& > div": {
                      gridColumn: isNonMobile ? undefined : "span 4",
                    },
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
                    sx={{ gridColumn: "span 2" }}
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
                    sx={{ gridColumn: "span 2" }}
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
                    sx={{ gridColumn: "span 2" }}
                  />
                  <TextField
                    fullWidth
                    variant="filled"
                    type="password"
                    label="Confirmer votre mot de passe *"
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
                  <FormControl sx={{ m: 1,minWidth: 120 }} size="little">
                    <InputLabel>Sexe</InputLabel>
                    <Select value={sexe} onChange={handleChanges}>
                      <MenuItem value={"masculin"}>Masculin</MenuItem>
                      <MenuItem value={"féminin"}>Féminin</MenuItem>
                      <MenuItem value={"autre"}>Autre</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={values.a_enfants}
                        onChange={(e) => {
                          setFieldValue("a_enfants", e.target.checked);
                          // Reset the number of children field if the user unchecks "Êtes-vous parent?"
                          if (!e.target.checked) {
                            setFieldValue("nbr_enfants", "");
                          }
                        }}
                      />
                    }
                    label="Êtes-vous parent?"
                  />

                  {values.a_enfants && ( // Only show this field when "a_enfants" is true
                    <TextField
                      fullWidth
                      variant="filled"
                      type="number"
                      label="Nombre d'enfants"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.nbr_enfants}
                      name="nbr_enfants"
                      error={!!touched.nbr_enfants && !!errors.nbr_enfants}
                      helperText={touched.nbr_enfants && errors.nbr_enfants}
                      sx={{ gridColumn: "span 2" }}
                    />
                  )}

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
                    onClick={handleSignin}
                    sx={{
                      backgroundColor: colors.redAccent[600],
                      color: colors.grey[100],
                      fontSize: "14px",
                      fontWeight: "bold",
                      padding: "10px 20px",
                      margin: "0 8px 0 0",
                    }}
                  >
                    ANNULER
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
                    INSCRIRE
                  </Button>
                </Box>
              </form>
            )}
          </Formik>
        </Card>
      </RegisterContainer>
    </AppTheme>
  );
};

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
  a_enfants: yup.boolean(),
  nbr_enfants: yup.lazy((value) =>
    typeof value === "number" && value > 0
      ? yup.number().min(1, "Nombre d'enfants requis").required("Champ requis")
      : yup.number().notRequired()
  ),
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
  a_enfants: false,
  nbr_enfants: "",
  image: null,
};

export default Register;
