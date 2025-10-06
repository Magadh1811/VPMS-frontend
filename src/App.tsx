import { BrowserRouter as Router, Routes, Route } from "react-router";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";

// Pages
import Home from "./pages/Dashboard/Home";
import BookSpot from "./pages/Booking/BookSpot";
import MyBookings from "./pages/Booking/MyBookings";
import AdminPanel from "./pages/Admin/AdminPanel";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Protected Layout (after login) */}
        <Route element={<AppLayout />}>
          <Route index path="/parking/occupancy" element={<Home />} />
          <Route path="/parking/book" element={<BookSpot />} />
          <Route path="/parking/history" element={<MyBookings />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Route>

        {/* Auth Pages */}
        <Route path="/auth/login" element={<SignIn />} />
        <Route path="/auth/signup" element={<SignUp />} />

        {/* 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
