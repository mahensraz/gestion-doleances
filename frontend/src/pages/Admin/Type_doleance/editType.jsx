import { Box, Button, TextField, useTheme } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../../Components/global/Header";
import { tokens } from "../../../theme";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { useEffect, useState } from "react";

const EditType = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();
  const { id } = useParams();
  const [initialValues, setInitialValues] = useState({
    nom_type: "",
    description: "",
    score_priorite: "",
  });

  const handleListType = () => {
    navigate("../type_doleance");
  };

  useEffect(() => {
    const fetchTypeDetails = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/types/${id}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        if (!response.ok)
          throw new Error("Erreur lors de la récupération du type de doléance");

        const result = await response.json();
        setInitialValues({
          nom_type: result.nom,
          description: result.description,
          score_priorite: result.score_priorite,
        });
      } catch (error) {
        Swal.fire("Erreur", error.message, "error");
      }
    };

    if (id) fetchTypeDetails();
  }, [id]);

  const handleFormSubmit = async (values, { resetForm }) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/types/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nom: values.nom_type,
          description: values.description,
          score_priorite: parseInt(values.score_priorite, 10),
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
      handleListType();
    } catch (error) {
      Swal.fire("Erreur", error.message, "error");
    }
  };

  return (
    <Box m="20px">
      <Header title="MODIFICATION" subtitle="Modifier un type de doléance" />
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
                label="Nom du type *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.nom_type}
                name="nom_type"
                error={!!touched.nom_type && !!errors.nom_type}
                helperText={touched.nom_type && errors.nom_type}
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
                label="Description *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.description}
                name="description"
                error={!!touched.description && !!errors.description}
                helperText={touched.description && errors.description}
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="number"
                label="Score Priorité *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.score_priorite}
                name="score_priorite"
                error={!!touched.score_priorite && !!errors.score_priorite}
                helperText={touched.score_priorite && errors.score_priorite}
                sx={{ gridColumn: "span 2" }}
              />
            </Box>
            <Box display="flex" justifyContent="end" mt="20px">
              <Button
                onClick={handleListType}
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

const checkoutSchema = yup.object().shape({
  nom_type: yup.string().required("Ce champ est requis"),
  description: yup.string().required("Ce champ est requis"),
  score_priorite: yup
    .number()
    .typeError("Doit être un nombre valide")
    .moreThan(0, "Le score de priorité doit être strictement supérieur à 0")
    .max(10, "Le score de priorité doit être inférieur ou égal à 10")
    .required("Champ requis"),
});

export default EditType;
