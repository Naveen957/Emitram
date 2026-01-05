

import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { ToastContainer } from "react-toastify";

export default function Mainlayout() {
    return (
        <div className="flex min-h-screen w-full overflow-hidden h-[100vh]">
            {/* Sidebar */}
            <div className="overflow-y-auto">
                <Sidebar />
            </div>
            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden overflow-y-auto">
                <Navbar />
                <ToastContainer/>
                {/* Page content */}
                <main className="flex-1 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
