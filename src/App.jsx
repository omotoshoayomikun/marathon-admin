import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'

// import './App.css'
import Layout from './Admin/Layout/Layout'
import Dashboard from './Admin/pages/Dashboard'
import AddUser from './Admin/pages/user/AddUser'
import ManageUser from './Admin/pages/user/ManageUser'
import AddRoom from './Admin/pages/Room/AddRoom'
import ManageRoom from './Admin/pages/Room/ManageRoom'
import CreateBooking from './Admin/pages/Booking/CreateBooking'
import ManageBookings from './Admin/pages/Booking/ManageBookings'
import SignIn from './Admin/pages/Auth/SignIn';
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  const [count, setCount] = useState(0)

  return (
    <AuthProvider>
      <Routes>
        <Route path="/admin/signin" element={<SignIn />} />

        {/* Protected admin routes */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/add-user"
          element={
            <PrivateRoute>
              <Layout>
                <AddUser />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/manage-user"
          element={
            <PrivateRoute>
              <Layout>
                <ManageUser />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/add-room"
          element={
            <PrivateRoute>
              <Layout>
                <AddRoom />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/manage-room"
          element={
            <PrivateRoute>
              <Layout>
                <ManageRoom />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/create-booking"
          element={
            <PrivateRoute>
              <Layout>
                <CreateBooking />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/manage-bookings"
          element={
            <PrivateRoute>
              <Layout>
                <ManageBookings />
              </Layout>
            </PrivateRoute>
          }
        />
      </Routes>
    </AuthProvider>
  )
}

export default App
