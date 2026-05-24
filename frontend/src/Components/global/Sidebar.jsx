import { useState } from "react";
import { ProSidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { Link } from "react-router-dom";
import "react-pro-sidebar/dist/css/styles.css";
import { tokens } from "../../theme";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
//import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
// import ContactsOutlinedIcon from "@mui/icons-material/ContactsOutlined";
// import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import Groups2Outlined from "@mui/icons-material/Groups2Outlined";
import { SiShopware } from "react-icons/si";

const Item = ({ title, to, icon, selected, setSelected }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  return (
    <MenuItem
      active={selected === title}
      style={{
        color: colors.grey[100],
      }}
      onClick={() => setSelected(title)}
      icon={icon}
    >
      <Typography>{title}</Typography>
      <Link to={to} />
    </MenuItem>
  );
};

const Sidebar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selected, setSelected] = useState("Acceuil");

  const role = localStorage.getItem("role");

  return (
    <Box
      sx={{
        //position, // Sidebar fixe sur le côté
        height: "100vh", // Occupe 100% de la hauteur de la fenêtre

        "& .pro-sidebar-inner": {
          background: `${colors.primary[400]} !important`,
        },
        "& .pro-icon-wrapper": {
          backgroundColor: "transparent !important",
        },
        "& .pro-inner-item": {
          padding: "5px 35px 5px 20px !important",
        },
        "& .pro-inner-item:hover": {
          color: "#868dfb !important",
        },
        "& .pro-menu-item.active": {
          color: "#6870fa !important",
        },
      }}
    >
      <ProSidebar collapsed={isCollapsed} className="">
        <Menu iconShape="square">
          {/* LOGO AND MENU ICON */}
          <MenuItem
            onClick={() => setIsCollapsed(!isCollapsed)}
            icon={isCollapsed ? <MenuOutlinedIcon /> : undefined}
            style={{
              margin: "10px 0 30px 0",
              color: colors.grey[100],
            }}
          >
            {!isCollapsed && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography
                  variant="h3"
                  color={colors.greenAccent[400]}
                  fontWeight="bold"
                  className="items-center gap-3 ml-3 flex text-xl font-extrabold tracking-tight dark:text-white text-slate-900"

                  sx={{ m: "0 0 0 0" }}
                >
                  <SiShopware /> <span>TAKALOU</span>
                </Typography>
                {/* <Link
                  to="/admin.com"
                  icon={<HomeOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                  className="items-center gap-3 ml-3 flex text-xl font-extrabold tracking-tight dark:text-white text-slate-900"
                >
                  <SiShopware /> <span>TAKALOU</span>
                </Link> */}
                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                  <MenuOutlinedIcon />
                </IconButton>
              </Box>
            )}
          </MenuItem>

          {/* PROFIL */}
          {/* {!isCollapsed && (
            <Box mb="25px">
              <Box textAlign="center">
                <Typography
                  variant="h3"
                  color={colors.greenAccent[500]}
                  fontWeight="bold"
                  sx={{ m: "10px 0 0 0" }}
                >
                  DOLEANCE APP
                </Typography>
              </Box>
            </Box>
          )} */}

          {/* Menu Items */}
          <Box paddingLeft={isCollapsed ? undefined : "10%"}>
            {/* Menu spécifique à l'administrateur */}
            {role === "admin" && (
              <>
                <Item
                  title="Acceuil"
                  to="/admin.com"
                  icon={<HomeOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                <Typography
                  variant="h6"
                  color={colors.grey[300]}
                  sx={{ m: "15px 0 5px 20px" }}
                >
                  {/* _____ */}
                </Typography>
                <Item
                  title="Liste des techniciens"
                  to="/admin.com/manageUsers"
                  icon={<Groups2Outlined />}
                  selected={selected}
                  setSelected={setSelected}
                />
                {/* <Item
                  title="Profile"
                  to="/admin.com/manageUsers"
                  icon={<PersonOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                /> */}

                {/* <Item
                  title="Notifications"
                  to="/admin.com/notification"
                  icon={<NotificationsOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                /> */}

                <Typography
                  variant="h6"
                  color={colors.grey[300]}
                  sx={{ m: "15px 0 5px 20px" }}
                >
                  {/* _____ */}
                </Typography>
                <Item
                  title="Doléances en attente"
                  to="/admin.com/manageComplaints"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                <Item
                  title="Doléances en cours"
                  to="/admin.com/DoleanceEnCours"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />

                <Item
                  title="Catégories doléances"
                  to="/admin.com/type_doleance"
                  icon={<DescriptionOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                <Item
                  title="Historiques"
                  to="/admin.com/historique_admin"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />

                <Item
                  title="Localisation"
                  to="/admin.com/map"
                  icon={<MapOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
              </>
            )}

            {/* Menu spécifique au technicien */}
            {role === "technicien" && (
              <>
                <Item
                  title="Acceuil"
                  to="/technicien.com"
                  icon={<HomeOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />

                <Typography
                  variant="h6"
                  color={colors.grey[300]}
                  sx={{ m: "15px 0 5px 20px" }}
                >
                  {/* _____ */}
                </Typography>
                {/* <Item
                  title="Mon profil"
                  to="/technicien.com/manageUsers"
                  icon={<PersonOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                /> */}

                {/* <Item
                  title="Mes notifications"
                  to="/technicien.com/notification"
                  icon={<NotificationsOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                /> */}

                <Typography
                  variant="h6"
                  color={colors.grey[300]}
                  sx={{ m: "15px 0 5px 20px" }}
                >
                  {/* _____ */}
                </Typography>

                <Item
                  title="Doléances en cours"
                  to="/technicien.com/manageComplaints"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                <Item
                  title="Historiques"
                  to="/technicien.com/historiqueTechnicien"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                <Item
                  title="Localisation"
                  to="/technicien.com/map2"
                  icon={<MapOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                {/* <Item
                  title="Localisation"
                  to="/technicien.com/Localisation"
                  icon={<MapOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                /> */}
              </>
            )}

            {/* Menu spécifique au plaignant */}
            {role === "plaignant" && (
              <>
                <Item
                  title="Acceuil"
                  to="/plaignant.com"
                  icon={<HomeOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />

                <Typography
                  variant="h6"
                  color={colors.grey[300]}
                  sx={{ m: "15px 0 5px 20px" }}
                >
                  {/* _____ */}
                </Typography>
                <Item
                  title="Mon profil"
                  to="/plaignant.com/UserProfile"
                  icon={<PersonOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                {/* <Item
                  title="Mes Notifiactions"
                  to="/plaignant.com/notification"
                  icon={<NotificationsOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                /> */}

                <Typography
                  variant="h6"
                  color={colors.grey[300]}
                  sx={{ m: "15px 0 5px 20px" }}
                >
                  {/* _____ */}
                </Typography>
                <Item
                  title="Voir mes doléances"
                  to="/plaignant.com/ListDoleance"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
                <Item
                  title="Voir mes historiques"
                  to="/plaignant.com/MesHistorique"
                  icon={<ListAltOutlinedIcon />}
                  selected={selected}
                  setSelected={setSelected}
                />
              </>
            )}
          </Box>
        </Menu>
      </ProSidebar>
    </Box>
  );
};

export default Sidebar;
