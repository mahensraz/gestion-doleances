import { Box, Button, TextField, useTheme } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import useMediaQuery from "@mui/material/useMediaQuery";
import Header from "../../../Components/global/Header";
import { tokens } from "../../../theme";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const AddType = () => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const navigate = useNavigate();

  const handleListType = () => {
    navigate("../type_doleance", { relative: "path" });
  };

  const handleFormSubmit = async (values, { resetForm }) => {
    const token = localStorage.getItem("token"); // Récupération du token

    try {
      const response = await fetch("http://127.0.0.1:8000/api/types", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nom: values.nom_type,
          description: values.description,
          score_priorite: parseInt(values.score_priorite, 10), // Conversion en entier
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Une erreur est survenue");
      }

      const result = await response.json();
      Swal.fire({
        title: "Succès",
        text: result.message,
        icon: "success",
        showConfirmButton: false,
        timer: 2000,
      });
      resetForm(); // Réinitialiser le formulaire après la soumission réussie
      handleListType(); // Redirige vers la liste des types de doléances
    } catch (error) {
      Swal.fire("Erreur", error.message, "error");
    }
  };

  return (
    <Box m="20px">
      <Header
        title="AJOUTER UN TYPE DE DOLÉANCE"
        subtitle="Ajouter un nouveau type"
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
                type="number"
                label="Score de priorisation (sur 10) *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.score_priorite}
                name="score_priorite"
                error={!!touched.score_priorite && !!errors.score_priorite}
                helperText={touched.score_priorite && errors.score_priorite}
                sx={{ gridColumn: "span 2" }}
              />
              <TextField
                fullWidth
                variant="filled"
                type="text"
                label="Description *"
                onBlur={handleBlur}
                onChange={handleChange}
                value={values.description}
                name="description"
                error={!!touched.description && !!errors.description}
                helperText={touched.description && errors.description}
                sx={{ gridColumn: "span 4" }}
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
                Ajouter
              </Button>
            </Box>
          </form>
        )}
      </Formik>
    </Box>
  );
};

const checkoutSchema = yup.object().shape({
  nom_type: yup.string().required("Champ requis"),
  description: yup.string().required("Champ requis"),
  score_priorite: yup
    .number()
    .typeError("Doit être un nombre valide")
    .moreThan(0, "Le score de priorité doit être strictement supérieur à 0")
    .max(10, "Le score de priorité doit être inférieur ou égal à 10")
    .required("Champ requis"),
});
const initialValues = {
  nom_type: "",
  description: "",
  score_priorite: "",
};

export default AddType;
