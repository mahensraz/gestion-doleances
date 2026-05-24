import * as React from "react";
import Button from "@mui/joy/Button";
import FormControl from "@mui/joy/FormControl";
import FormLabel from "@mui/joy/FormLabel";
import Input from "@mui/joy/Input";
import Modal from "@mui/joy/Modal";
import ModalDialog from "@mui/joy/ModalDialog";
import DialogTitle from "@mui/joy/DialogTitle";
import DialogContent from "@mui/joy/DialogContent";
import Stack from "@mui/joy/Stack";

import axios from "axios";

export default function AddDoleance({ open, handleOpen, FetchData }) {

  const [mydata, setmydata] = React.useState({
    titre: "",
    description: "",
    id_user: "",
    id_type: "",
    adresse: "",
    jointure: "",
  });
  const handleAllInput = (e) => {
    setmydata((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mydata) {
      try {
        await axios.post("http://localhost:8080/api/doleances", mydata);
      } catch (error) {
        console.log(error);
      }
    }
    FetchData();
    handleOpen();
  };
  return (
    <React.Fragment>
      <Modal open={open} onClose={handleOpen}>
        <ModalDialog>
          <DialogTitle>Ajout d'un Doleance</DialogTitle>
          <DialogContent>Veuillez remplir tout les champ</DialogContent>
          <form onSubmit={handleSubmit}>
            <Stack spacing={2} direction="column">
              <Stack direction="row" spacing={3}>
                <FormControl>
                  <FormLabel>Titre</FormLabel>
                  <Input
                    autoFocus
                    name="titre"
                    required
                    placeholder="Titre de votre doléance"
                    sx={{ width: 250 }}
                    onChange={handleAllInput}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Description</FormLabel>
                  <Input
                    autoFocus
                    required
                    name="description"
                    placeholder="description"
                    sx={{ width: 250 }}
                    onChange={handleAllInput}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>id_user</FormLabel>
                  <Input
                    autoFocus
                    required
                    placeholder="id_user"
                    sx={{ width: 250 }}
                    onChange={handleAllInput}
                    name="id_user"
                  />
                </FormControl>
              </Stack>
              <Stack direction="row" spacing={3}>
                <FormControl>
                  <FormLabel>id_type</FormLabel>
                  <Input
                    autoFocus
                    required
                    placeholder="id_type"
                    sx={{ width: 250 }}
                    onChange={handleAllInput}
                    name="id_type"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Adresse</FormLabel>
                  <Input
                    autoFocus
                    required
                    placeholder="adresse"
                    sx={{ width: 250 }}
                    onChange={handleAllInput}
                    name="adresse"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Jointure</FormLabel>
                  <Input
                    autoFocus
                    required
                    placeholder="jointure"
                    sx={{ width: 250 }}
                    onChange={handleAllInput}
                    name="jointure"
                  />
                </FormControl>
              </Stack>
            </Stack>
            <Stack
              direction="row"
              spacing={2}
              sx={{
                flex: 1,
                textAlign: "center",
                alignContent: "center",
                marginTop: "5%",
              }}
            >
              <Button type="submit">Submit</Button>
              <Button variant="outlined" color="danger" onClick={handleOpen}>
                Annuler
              </Button>
            </Stack>
          </form>
        </ModalDialog>
      </Modal>
    </React.Fragment>
  );
}



// export default function AddPersonnel() {
//     return <div> Ajout Doleance</div>
// }