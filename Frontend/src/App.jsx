import "./App.css";
import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import UserLayout from "./layout/UserLayout";
import PublicLayout from "./layout/PublicLayout";
import TrainerLayout from "./layout/TrainerLayout";

// Lazy load components
const Home = lazy(() => import("./components/public/home"));
const About = lazy(() => import("./components/public/about"));
const Certifications = lazy(() => import("./components/public/certifications"));
const Franchise = lazy(() => import("./components/public/franchise"));
const Gallery = lazy(() => import("./components/public/gallery"));
const Contact = lazy(() => import("./components/public/contact"));
const Registration = lazy(() => import("./components/public/Registration"));
const Privacypolicy = lazy(() => import("./components/public/privacypolicy"));
const Refundpolicy = lazy(() => import("./components/public/refundpolicy"));
const Termsconditions = lazy(() => import("./components/public/termsconditions"));
const Testimonials = lazy(() => import("./components/public/Testimonials"));
const Services = lazy(() => import("./components/public/Services"));
const Disclaimer = lazy(() => import("./components/public/Disclaimer"));
const Shop = lazy(() => import("./components/public/shop"));



//user pages
const Login = lazy(() => import("./components/user/pages/Login"));
const Dashboard = lazy(() => import("./components/user/pages/Dashboard"));
const AgreementPage = lazy(() => import("./components/user/pages/Agreementpage"));
const ChangeDp = lazy(()=> import("./components/user/pages/ChangeDp"))
const Notification = lazy(() => import("./components/user/pages/Notification"));
const TrainerNotification = lazy(() => import("./components/trainer/pages/Notification"));
const TrainingSchedule = lazy(() => import("./components/user/pages/TrainingSchedule"));
const AvailableService = lazy(() => import('./components/user/pages/AvailableService'));
const FranchiseReport = lazy(()=>import('./components/user/pages/FranchiseReport'))
const ResetPassword = lazy(()=>import('./components/user/components/Resetpassword'));
const Userprofile = lazy(()=>import('./components/user/pages/UserProfile'));
const Receipts = lazy(()=>import('./components/user/pages/Reciepts'))
const TrainingHistory = lazy(()=>import('./components/user/pages/TrainingHistory'));

//trainer pages
const TrainerDashboard = lazy(() => import('./components/trainer/pages/TrainerDashboard'))
const Customers = lazy(() => import('./components/trainer/pages/Customers'))
const NewSessions = lazy(() => import('./components/trainer/pages/NewSessions'))
const SetAvailability = lazy(() => import('./components/trainer/pages/SetAvailability'))


function App() {
  const Spinner = (
    <div className="flex items-center justify-center h-96">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin text-gray-400"></div>
    </div>
  );

  function ProtectedRoute({ children }) {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      return <Navigate to="/" replace />;
    }

    return children;
  }

  return (
    <Router>
      <Suspense fallback={Spinner}>
        <Routes>
          {/* Public Layout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/certifications" element={<Certifications />} />
            <Route path="/franchise" element={<Franchise />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/register" element={<Registration />} />
            <Route path="/privacy-policy" element={<Privacypolicy />} />
            <Route path="/refund-policy" element={<Refundpolicy />} />
            <Route path="/terms-conditions" element={<Termsconditions />} />
            <Route path="/disclaimer" element={<Disclaimer />} />
            <Route path="/testimonial" element={<Testimonials />} />
            <Route path="/services" element={<Services />} />
            <Route path="/shop" element={<Shop />} />
          </Route>

          {/* User Layout */}
          <Route path="/login" element={<Login />} />
          <Route path="/agreement" element={<AgreementPage />} />
          <Route path="/schedule-training" element={<TrainingSchedule />} />
          <Route path="/user" element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="notifications" element={<Notification />} />
            <Route path="userprofile" element={<Userprofile/>}/>
            <Route path="changedp" element={<ChangeDp />} />
            <Route path="availableservices" element={<AvailableService />} />
            <Route path="resetpassword" element={<ResetPassword />} />
            <Route path="report"  element={<FranchiseReport/>}/>
            <Route path="receipts" element={<Receipts />} />
            <Route path="training-history"  element={<TrainingHistory/>}/>
          </Route>

          {/* Trainer Layout */}
          <Route path="/trainer" element={<ProtectedRoute><TrainerLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<TrainerDashboard />} />
            <Route path="customers" element={<Customers />} />
            <Route path="new-session" element={<NewSessions />} />
            <Route path="set-availability" element={<SetAvailability />} />
             <Route path="notifications" element={<TrainerNotification />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
