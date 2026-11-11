
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Reviews from './pages/Reviews.tsx';
import SearchResults from './pages/SearchResults';
import FlightDetails from './pages/FlightDetails';
import AirlineExplorer from './pages/AirlineExplorer';
import RouteExplorer from './pages/RouteExplorer';
import PassengerDetails from './pages/PassengerDetails';
import Payment from './pages/Payment';
import BookingSuccess from './pages/BookingSuccess';
import MyBookings from './pages/MyBookings';
import BookingDetails from './pages/BookingDetails';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import AITravelAssistant from './pages/AITravelAssistant';
import AdminDashboard from './admin/AdminDashboard';
import ManageUsers from './admin/ManageUsers';
import ManageBookings from './admin/ManageBookings';
import ManageAirlines from './admin/ManageAirlines';
import ManageRoutes from './admin/ManageRoutes';
import Analytics from './admin/Analytics';
import AIChatWidget from './components/AIChatWidget';
import PlanMyTrip from './pages/PlanMyTrip';
import CompareFlights from "./pages/CompareFlights";
import SmartBudget from "./pages/SmartBudget";
import ManageReviews from './admin/ManageReviews.tsx';
import SeatSelection from './pages/SeatSelection';
import CheckIn from './pages/CheckIn';
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/flight/:id" element={<FlightDetails />} />
        <Route path="/airlines" element={<AirlineExplorer />} />
        <Route path="/routes" element={<RouteExplorer />} />
        <Route path="/booking" element={<PassengerDetails />} />
        <Route path="/seats" element={<SeatSelection />} />
        <Route path="/passengers" element={<PassengerDetails />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/booking-success" element={<BookingSuccess />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/booking/:id" element={<BookingDetails />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/assistant" element={<AITravelAssistant />} />
         <Route path="/plan-trip" element={<PlanMyTrip />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/bookings" element={<ManageBookings />} />
        <Route path="/admin/airlines" element={<ManageAirlines />} />
        <Route path="/admin/routes" element={<ManageRoutes />} />
        <Route path="/admin/analytics" element={<Analytics />} />
        <Route path="/compare-flights" element={<CompareFlights />} />
        <Route path="/smart-budget" element={<SmartBudget />} />
        <Route path="/admin/reviews" element={<ManageReviews />} />
        <Route path="/check-in/:bookingId" element={<CheckIn />} />
        <Route path="*" element={<Home />} />
       
      </Routes>
      <AIChatWidget />
    </AuthProvider>
  );
}
