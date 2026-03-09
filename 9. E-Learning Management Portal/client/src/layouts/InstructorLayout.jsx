import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import InstructorSidebar from "../components/instructor/InstructorSidebar";
import { Outlet } from "react-router-dom";

const InstructorLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <InstructorSidebar />
        <main className="flex-1 p-4 bg-gray-100">
          <Outlet />
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default InstructorLayout;
