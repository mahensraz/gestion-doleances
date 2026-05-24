import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CssBaseline from "@mui/material/CssBaseline";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";
import FormLabel from "@mui/material/FormLabel";
import FormControl from "@mui/material/FormControl";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import MuiCard from "@mui/material/Card";
import { styled } from "@mui/material/styles";
import ForgotPassword from "./ForgotPassword";
//import { SitemarkIcon } from "./CustomIcons";
import AppTheme from "../../shared-theme/AppTheme";
import ColorModeSelect from "../../shared-theme/ColorModeSelect";
import axios from "axios"; // Ajout d'Axios
import { useNavigate } from "react-router-dom";
import { SiShopware } from "react-icons/si";
import { tokens } from "../../theme";
import { useTheme } from "@mui/material/styles";
import Swal from "sweetalert2";

const Card = styled(MuiCard)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignSelf: "center",
  width: "100%",
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: "auto",
  [theme.breakpoints.up("sm")]: {
    maxWidth: "450px",
  },
  boxShadow:
    "hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px",
  ...theme.applyStyles("dark", {
    boxShadow:
      "hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px",
  }),
}));

const SignInContainer = styled(Stack)(({ theme }) => ({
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

export default function SignIn(props) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState("");
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const navigate = useNavigate(); // Utilisation de useNavigate

  const handleClose = () => {
    setOpen(false);
  };

  const handeleSignUp = () => {
    navigate("/Register");
  };

  const validateInputs = () => {
    let isValid = true;

    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError(true);
      setEmailErrorMessage("S'il vous plaît, mettez une adresse email valide.");
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage("");
    }

    if (password.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage(
        "Le mot de passe doit comporter au moins 6 caractères."
      );
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage("");
    }

    return isValid;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateInputs()) return;

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/login", {
        email,
        password,
      });

      const result = response.data;
      console.log(result.status, result.message);

      if (!result.status) {
        Swal.fire({
          title: "Erreur de connexion",
          text: result.message,
          icon: "error",
        });
      } else {
        const { token, role, id, nom, prenom, mail, image, expires_in, telephone, adresse } =
          response.data;

        console.log(expires_in);

        localStorage.setItem("token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("id", id);
        localStorage.setItem("nom", nom);
        localStorage.setItem("prenom", prenom);
        localStorage.setItem("email", mail);
        localStorage.setItem("image", image);
        localStorage.setItem("telephone", telephone);
        localStorage.setItem("adresse", adresse);

        Swal.fire({
          title: "Succès",
          text: result.message,
          icon: "success",
          showConfirmButton: false,
          timer: 2000,
        });

        // Rediriger en fonction du rôle
        switch (role) {
          case "admin":
            navigate("/admin.com");
            break;
          case "technicien":
            navigate("/technicien.com");
            break;
          case "plaignant":
            navigate("/plaignant.com");
            break;
          default:
        }

        // navigate("/admin.com");
      }
    } catch (error) {
      console.error("Erreur lors de la connexion", error);
      // Gérer les erreurs d'authentification ici
    }
  };

  return (
    <AppTheme {...props}>
      <CssBaseline enableColorScheme />
      <SignInContainer direction="column" justifyContent="space-between">
        <ColorModeSelect
          sx={{ position: "fixed", top: "1rem", right: "1rem" }}
        />
        <Card variant="outlined">
          {/* <SitemarkIcon /> */}
          <Typography
            variant="h3"
            color={colors.greenAccent[500]}
            fontWeight="bold"
            className="items-center gap-3 flex text-xl font-extrabold tracking-tight dark:text-white text-slate-900"
            sx={{
              display: "flex", // Utilisation de flexbox pour aligner horizontalement
              justifyContent: "center", 
              alignItems: "center", 
              margin: 0, 
              textAlign: "center", 
            }}
          >
            <SiShopware /> <span>TAKALOU</span>
          </Typography>
          <Typography
            component="h3"
            variant="h4"
            sx={{
              width: "100%",
              textAlign: "center", // Centrer le texte
              marginTop: 1, // Ajoutez un peu d'espace au-dessus du sous-titre
            }}
          >
            SE CONNECTER
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              gap: 2,
            }}
          >
            <FormControl>
              <FormLabel htmlFor="email">Adresse email</FormLabel>
              <TextField
                error={emailError}
                helperText={emailErrorMessage}
                id="email"
                type="email"
                name="email"
                placeholder="razaaa@email.com"
                autoComplete="email"
                autoFocus
                required
                fullWidth
                variant="outlined"
                color={emailError ? "error" : "primary"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>
            <FormControl>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <FormLabel htmlFor="password">Mot de passe</FormLabel>
                {/* <Link
                  component="button"
                  type="button"
                  onClick={handleClickOpen}
                  variant="body2"
                  sx={{ alignSelf: "baseline" }}
                >
                  Mot de passe oublié?
                </Link> */}
              </Box>

              <TextField
                error={passwordError}
                helperText={passwordErrorMessage}
                name="password"
                placeholder="••••••"
                type="password"
                id="password"
                autoComplete="current-password"
                required
                fullWidth
                variant="outlined"
                color={passwordError ? "error" : "primary"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>
            {/* <FormControlLabel
              control={<Checkbox value="remember" color="primary" />}
              label="Remember me"
            /> */}
            <ForgotPassword open={open} handleClose={handleClose} />
            <Button type="submit" fullWidth variant="contained">
              Se connecter
            </Button>
            <Typography sx={{ textAlign: "center" }}>
              Vous n'avez pas de compte ?{" "}
              <span>
                <Link
                  component="button"
                  type="button"
                  onClick={handeleSignUp}
                  variant="body2"
                  sx={{ alignSelf: "center" }}
                >
                  S'inscrire
                </Link>
              </span>
            </Typography>
          </Box>
          <Divider />
        </Card>
      </SignInContainer>
    </AppTheme>
  );
}
