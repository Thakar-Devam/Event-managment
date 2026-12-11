import { Route, Routes } from 'react-router'
import AppLayout from './components/layout/AppLayout'
import { PORTAL } from './components/layout/nav'
import Billing from './pages/Billing'
import Calendar from './pages/Calendar'
import Catalog from './pages/Catalog'
import Catering from './pages/Catering'
import ClientDesigns from './pages/client/Designs'
import ClientFeedback from './pages/client/Feedback'
import ClientGuests from './pages/client/Guests'
import ClientHome from './pages/client/Home'
import ClientIdeas from './pages/client/Ideas'
import ClientPayments from './pages/client/Payments'
import ClientProfile from './pages/ClientProfile'
import Clients from './pages/Clients'
import Dashboard from './pages/Dashboard'
import DesignStudio from './pages/DesignStudio'
import EventHub from './pages/event/EventHub'
import Events from './pages/Events'
import Leads from './pages/Leads'
import Login from './pages/Login'
import Messages from './pages/Messages'
import NotFound from './pages/NotFound'
import QuoteBuilder from './pages/QuoteBuilder'
import Quotations from './pages/Quotations'
import Rentals from './pages/Rentals'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import StaffPayroll from './pages/StaffPayroll'
import VendorCalendar from './pages/vendor/Calendar'
import VendorPayments from './pages/vendor/Payments'
import VendorProfile from './pages/vendor/Profile'
import VendorRequests from './pages/vendor/Requests'
import VendorSchedule from './pages/vendor/Schedule'
import Vendors from './pages/Vendors'
import Venues from './pages/Venues'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout role="staff" />}>
        <Route index element={<Dashboard />} />
        <Route path="leads" element={<Leads />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:id" element={<ClientProfile />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id/:tab?" element={<EventHub />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="design-studio" element={<DesignStudio />} />
        <Route path="quotations" element={<Quotations />} />
        <Route path="quotations/:id" element={<QuoteBuilder />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="messages" element={<Messages />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="venues" element={<Venues />} />
        <Route path="catering" element={<Catering />} />
        <Route path="rentals" element={<Rentals />} />
        <Route path="staff" element={<StaffPayroll />} />
        <Route path="billing" element={<Billing />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="client" element={<AppLayout role="client" />}>
        <Route index element={<ClientHome />} />
        <Route path="ideas" element={<ClientIdeas />} />
        <Route path="designs" element={<ClientDesigns />} />
        <Route path="payments" element={<ClientPayments />} />
        <Route path="guests" element={<ClientGuests />} />
        <Route path="messages" element={<Messages portalUser={PORTAL.clientId} />} />
        <Route path="feedback" element={<ClientFeedback />} />
      </Route>
      <Route path="vendor" element={<AppLayout role="vendor" />}>
        <Route index element={<VendorRequests />} />
        <Route path="calendar" element={<VendorCalendar />} />
        <Route path="schedule" element={<VendorSchedule />} />
        <Route path="payments" element={<VendorPayments />} />
        <Route path="messages" element={<Messages portalUser={PORTAL.vendorId} />} />
        <Route path="profile" element={<VendorProfile />} />
      </Route>
      <Route path="login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
