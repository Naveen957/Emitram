import './App.css'
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Mainlayout from './layouts/Mainlayout';
import Dashboard from './pages/Dashboard';
import NotificationBanner from './pages/NotificationBanner';
import Notification from './pages/Notification'
import Usermanagement from './pages/Usermanagement';
import ManageCategories from './components/ManageCategorie';
import Uploads from './pages/Uploads';
import FranchiseReport from './pages/FranchiseReport';
import Login from './pages/Login';
import Managelinks from './pages/Managelinks';
import SalesReport from './pages/SalesReport';
import Servicereport from './pages/Servicereport';
import Resetpassword from './pages/Resetpassword';
import Designation from './pages/Designation';
import AddStaff from './pages/AddStaff';
import Staffmanagement from './pages/Staffmanagement';
import Maps from './pages/Maps'
import ViewUser from './components/ViewUser';
import Forgotpassword from './pages/Forgotpassword';
import Newuser from './pages/Newuser';
import ScrollNotification from './pages/ScrollNotification';
import UploadPosters from './pages/UploadPosters'
import ViewPosters from './pages/ViewPosters'
import AddCategory from './pages/AddCategory'
import TrainingStatus from './pages/TrainingStatus';
import TrainerReport from './pages/TrainerReport';
import AllCategorie from './components/AllCategorys';
import SubCategorys from './components/SubCategorys';
import ViewEditTools from './pages/ViewEditTools';
import ViewStaff from './components/ViewStaff';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}


function App() {
  return (
    <>

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgotpassword" element={<Forgotpassword/>}/>
        <Route path="/admin" element={<ProtectedRoute> <Mainlayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="notification" element={<Notification />} />
          <Route path="usermanagement" element={<Usermanagement />} />
          <Route path="notificationbanner" element={<NotificationBanner />} />
          <Route path="adminuploads" element={<Uploads />} />
          <Route path='franchisereport' element={<FranchiseReport />} />
          <Route path='servicereport' element={<Servicereport />} />
          <Route path="managelinks" element={<Managelinks />} />
          <Route path="resetpassword" element={<Resetpassword />} />
          <Route path="designation" element={<Designation />} />
          <Route path='addstaff' element={<AddStaff/>}/>
          <Route path="salesreport" element={<SalesReport />} />
          <Route path="staffmanagement" element={<Staffmanagement />} />
          <Route path="manageCategories" element={<ManageCategories />} />
          <Route path="ViewUser/:id" element={<ViewUser />} />
          <Route path="ViewStaff/:id" element={<ViewStaff />} />
          <Route path="maps" element={<Maps />} />
          <Route path='newuser' element={<Newuser />} />
          <Route path='scrollnotification' element={<ScrollNotification />} />
          <Route path='uploadposter' element={<UploadPosters />} />
          <Route path='viewposters' element={<ViewPosters/>}/>
          <Route path='poster-category' element={<AddCategory/>}/>
          <Route path='trainingstatus' element={<TrainingStatus />}/>
          <Route path='trainer-report' element={<TrainerReport/>}/>
          <Route path='allcategory' element={<AllCategorie />} />
          <Route path='subcategory' element={<SubCategorys />}/>
          <Route path='ViewEditTools' element={<ViewEditTools/>}/>
        </Route>
      </Routes>
      <ToastContainer />
    </>
  )
}

export default App
