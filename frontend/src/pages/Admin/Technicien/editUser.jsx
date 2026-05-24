import { Box, Button, TextField, useTheme } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../../Components/global/Header";
import { tokens } from "../../../theme";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { useEffect, useState } from "react";

const EditUser = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  const { id } = useParams();
  const [initialValues, setInitialValues] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    sexe: "",
    adresse: "",
    specialite: "",
  });

  const handleListTechnicien = () => {
    navigate("../manageUsers");
  };

  useEffect(() => {
    const fetchTechnicienDetails = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/utilisateurs/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );
        if (!response.ok)
          throw new Error("Erreur lors de la récupération du technicien");

        const result = await response.json();
        console.log(result);
        setInitialValues({
          nom: result.nom,
          prenom: result.prenom,
          email: result.email,
          telephone: result.telephone,
          specialite: result.technicien.specialite,
        });
      } catch (error) {
        Swal.fire("Erreur", error.message, "error");
      }
    };

    if (id) fetchTechnicienDetails();
  }, [id]);

  const handleFormSubmit = async (values, { resetForm }) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/utilisateurs/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nom: values.nom,
          prenom: values.prenom,
          email: values.email,
          telephone: values.telephone,
          specialite: values.specialite,
        }),
      });

      if (!response.ok) throw new Error("Erreur lors de la modification");

      Swal.fire("Succès", "Le type doléance a été modifié.", "success");
      Swal.fire({
        title: "Succès",
        text: "Le type doléance a été modifié.",
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
      resetForm();
      handleListTechnicien();
    } catch (error) {
      Swal.fire("Erreur", error.message, "error");
    }
  };

  return (
    <Box m="20px">
      <Header title="MODIFICATION" subtitle="Modifier l'information du technicien" />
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
                label="Prenom "
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.prenom}
                name="prenom"
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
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
                label="Specialité *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.specialite}
                name="specialite"
                error={!!touched.specialite && !!errors.specialite}
                helperText={touched.specialite && errors.specialite}
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="number"
                label="telephone *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.telephone}
                name="telephone"
                error={!!touched.telephone && !!errors.telephone}
                helperText={touched.telephone && errors.telephone}
                sx={{ gridColumn: "span 2" }}
              />
            </Box>
            <Box display="flex" justifyContent="end" mt="20px">
              <Button
                onClick={handleListTechnicien}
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
                Modifier
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

const phoneRegExp =
  /^((\+[1-9]{1,4}[ -]?)|(\([0-9]{2,3}\)[ -]?)|([0-9]{2,4})[ -]?)*?[0-9]{3,4}[ -]?[0-9]{3,4}$/;

const checkoutSchema = yup.object().shape({
  nom: yup.string().required("Ce champ est requis"),
  prenom: yup.string(),
  specialite: yup.string().required("Ce champ est requis"),
  email: yup.string().email("Email invalide").required("Champ requis"),
  telephone: yup
    .string()
    .matches(phoneRegExp, "Numéro de téléphone invalide")
    .required("Champ requis"),
});

export default EditUser;
