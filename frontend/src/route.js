import React from "react";
import { Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Admin/dashboard";
import DashboardPlaignant from "./pages/Plaignant/dashboardPlaignant";
import ListDoleance from "./pages/Plaignant/ListDoleance";
import ManageComplaints from "./pages/Admin/Admin_doleance/ManageComplaints";
import ManageUsers from "./pages/Admin/Technicien/ManageUsers";
import Report from "./pages/Admin/Reports";
import ComplaintsType from "./pages/Admin/Type_doleance/TypeComplaints";
import AdminNotification from "./pages/Admin/NotificationComplaints";
import {
  AdminPage,
  TechnicienPage,
  PlaignantPage,
} from "./pages/Admin/acceuil";
import SignIn from "./pages/Auth/SignIn";
import Register from "./pages/Auth/register";
import ProtectedRoute from "./ProtectedRoute";
import AddDoleance from "./pages/Plaignant/AddDoleance";
import AddType from "./pages/Admin/Type_doleance/addType";
import AddUser from "./pages/Admin/Technicien/addUser";
import EditType from "./pages/Admin/Type_doleance/editType";
import DoleanceDetails from "./pages/Admin/Admin_doleance/DoleanceDetails";
import VoirsPlusDoleance from "./pages/Technicien/VoirsPlus_Dolenace";
//import LocationIQAutocomplete from "./pages/Auth/test";
import GeographyChart from "./pages/Auth/test2";
import UserProfile from "./pages/Plaignant/Profil";
import HistoriqueAdmin from "./pages/Admin/Admin_doleance/Historique";
import HistoriqueTechnicien from "./pages/Technicien/Historique_traitement";
import MesHistorique from "./pages/Plaignant/Mes_historique";
import EditUser from "./pages/Admin/Technicien/editUser";
import EditDoleance from "./pages/Plaignant/EditDoleance";
import ListDoleanceEnCours from "./pages/Technicien/Doleance_enCours";
import Localisation from "./pages/Technicien/localisation";
import DashboardTechnicien from "./pages/Technicien/dashboard_Technicien";
import Test from "./pages/Technicien/test";
import DoleanceEnCours from "./pages/Admin/Admin_doleance/DoleanceEnCours";

const Router = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/map2" element={<GeographyChart />} />

        {/* Route admin protégées */}
        <Route
          path="admin.com"
          element={
            <ProtectedRoute roleRequired="admin">
              <AdminPage />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="manageUsers" element={<ManageUsers />} />
          <Route path="AddTechnicien" element={<AddUser />} />

          <Route path="manageComplaints" element={<ManageComplaints />} />
          <Route path="DoleanceEnCours" element={<DoleanceEnCours />} />
          <Route path="historique_admin" element={<HistoriqueAdmin />} />
          <Route path="doleances/:id" element={<DoleanceDetails />} />

          <Route path="type_doleance" element={<ComplaintsType />} />
          <Route path="AddType" element={<AddType />} />
          <Route path="EditUser/:id" element={<EditUser />} />
          <Route path="EditType/:id" element={<EditType />} />

          <Route path="map" element={<Report />} />
          <Route path="notification" element={<AdminNotification />} />
        </Route>

        {/* Route technicien protégées */}
        <Route
          path="technicien.com"
          element={
            <ProtectedRoute roleRequired="technicien">
              <TechnicienPage />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardTechnicien />} />
          <Route path="manageComplaints" element={<ManageComplaints />} />
          {/* <Route path="ListDoleanceEnCours" element={<ListDoleanceEnCours />} /> */}
          <Route path="doleances/:id" element={<VoirsPlusDoleance />} />
          <Route path="manageUsers" element={<ManageUsers />} />
          <Route path="map2" element={<Report />} />
          <Route path="notification" element={<AdminNotification />} />
          <Route
            path="historiqueTechnicien"
            element={<HistoriqueTechnicien />}
          />
          <Route path="map/:id" element={<Test />} />

          {/* <Route path="Localisation" element={<Localisation />} /> */}
        </Route>

        {/* Route plaignant protégées */}
        <Route
          path="plaignant.com"
          element={
            <ProtectedRoute roleRequired="plaignant">
              <PlaignantPage />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPlaignant />} />
          <Route path="ListDoleance" element={<ListDoleance />} />
          <Route path="AddDoleance" element={<AddDoleance />} />
          <Route path="notification" element={<AdminNotification />} />
          <Route path="UserProfile" element={<UserProfile />} />
          <Route path="EditDoleance/:id" element={<EditDoleance />} />
          <Route path="MesHistorique" element={<MesHistorique />} />
        </Route>
      </Routes>
    </div>
  );
};

export default Router;
