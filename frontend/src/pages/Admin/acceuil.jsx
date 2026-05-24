import { useState } from "react";
import Sidebar from "../../Components/global/Sidebar";
import Topbar from "../../Components/global/Topbar";
import { Outlet } from "react-router-dom";

export const AdminPage = () => {
    const [isSidebar, setIsSidebar] = useState(true);
  return (
    <div className="app">
      <Sidebar className="sidebar" isSidebar={isSidebar} />
      <main className="content">
        <Topbar setIsSidebar={setIsSidebar} />
        <Outlet/>
      </main>
    </div>
  );
};


export const TechnicienPage = () => {
    const [isSidebar, setIsSidebar] = useState(true);
  return (
    <div className="app">
      <Sidebar className="sidebar" isSidebar={isSidebar} />
      <main className="content">
        <Topbar setIsSidebar={setIsSidebar} />
        <Outlet/>
      </main>
    </div>
  );
};




export const PlaignantPage = () => {
    const [isSidebar, setIsSidebar] = useState(true);
  return (
    <div className="app">
      <Sidebar className="sidebar" isSidebar={isSidebar} />
      <main className="content">
        <Topbar setIsSidebar={setIsSidebar} />
        <Outlet/>
      </main>
    </div>
  );
};

