// src/Admin/pages/Dashboard/Dashboard.jsx
import React, { useEffect, useState } from "react";
import Card from "../../components/form/Card";
import { FaBed, FaUsers, FaCalendarCheck, FaDollarSign, FaPlus } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { Button } from "../../components/form/Buttons";

/**
 * Dashboard - Admin overview
 * - Mobile-first responsive layout (Tailwind)
 * - Uses Card component for consistent styling
 * - Placeholder loading + sample data (replace with API calls later)
 */

export default function Dashboard() {
  const [loading, setLoading] = useState(true);

  // Sample KPI data (replace with real API results)
  const [kpis, setKpis] = useState({
    totalRooms: 0,
    activeBookings: 0,
    guests: 0,
    revenue: 0,
  });

  // Sample recent bookings (replace with API results)
  const [recentBookings, setRecentBookings] = useState([]);

  // Simulate data fetch on mount (replace with real fetch/useEffect)
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      setKpis({
        totalRooms: 120,
        activeBookings: 48,
        guests: 210,
        revenue: 45200,
      });

      setRecentBookings([
        { id: "BKG12345", guest: "John Doe", room: "Deluxe Suite", date: "2025-09-01" },
        { id: "BKG12346", guest: "Jane Smith", room: "King Room", date: "2025-09-02" },
        { id: "BKG12347", guest: "Samuel Lee", room: "Executive Suite", date: "2025-09-03" },
      ]);

      setLoading(false);
    }, 300); // short delay to show loading states

    return () => clearTimeout(t);
  }, []);

  // Small reusable KPI card
  function KpiCard({ icon, label, value, loading }) {
    return (
      <Card>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gray-100 rounded-full shrink-0">{icon}</div>
          <div>
            <p className="text-gray-500 text-sm">{label}</p>
            <h2 className="text-xl font-bold">
              {loading ? <span className="inline-block w-24 h-5 bg-gray-200 rounded animate-pulse" /> : value}
            </h2>
          </div>
        </div>
      </Card>
    );
  }

  // Format revenue
  const formatCurrency = (n) =>
    typeof n === "number" ? `₦${n.toLocaleString()}` : n;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        <div className="flex gap-2">
          {/* Quick action buttons - use Link so routing is consistent */}
          <Link to="/admin/add-room" className="inline-block">
            <Button
              text={
                <span className="inline-flex items-center gap-2">
                  <FaPlus /> Add Room
                </span>
              }
              styles={{ padding: "8px 12px" }}
            />
          </Link>

          <Link to="/admin/create-booking" className="inline-block">
            <Button
              text="Create Booking"
              styles={{ padding: "8px 12px", backgroundColor: "#d81b60", color: "#fff" }}
            />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard
          icon={<FaBed className="text-indigo-600 text-2xl" />}
          label="Total Rooms"
          value={kpis.totalRooms}
          loading={loading}
        />
        <KpiCard
          icon={<FaCalendarCheck className="text-pink-600 text-2xl" />}
          label="Active Bookings"
          value={kpis.activeBookings}
          loading={loading}
        />
        <KpiCard
          icon={<FaUsers className="text-green-600 text-2xl" />}
          label="Guests"
          value={kpis.guests}
          loading={loading}
        />
        <KpiCard
          icon={<FaDollarSign className="text-yellow-600 text-2xl" />}
          label="Revenue"
          value={loading ? null : formatCurrency(kpis.revenue)}
          loading={loading}
        />
      </div>

      {/* Main content grid: Recent Bookings + Quick stats panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Bookings (occupies two columns on lg) */}
        <div className="lg:col-span-2">
          <Card headTitle="Recent Bookings">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-gray-50 text-gray-700">
                    <th className="px-4 py-2">Booking ID</th>
                    <th className="px-4 py-2">Guest</th>
                    <th className="px-4 py-2">Room</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2" aria-hidden="true"></th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4 mx-auto" />
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3 mx-auto" />
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-1/4 mx-auto" />
                        </div>
                      </td>
                    </tr>
                  )}

                  {!loading && recentBookings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                        No recent bookings available.
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    recentBookings.map((booking) => (
                      <tr key={booking.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{booking.id}</td>
                        <td className="px-4 py-3">{booking.guest}</td>
                        <td className="px-4 py-3">{booking.room}</td>
                        <td className="px-4 py-3">{booking.date}</td>
                        <td className="px-4 py-3 text-right">
                          <Link to="/admin/manage-bookings" className="text-sm text-pink-600 hover:underline">
                            View all
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right column: quick panels */}
        <div className="space-y-6">
          <Card headTitle="Occupancy Overview">
            <div className="flex flex-col gap-3">
              <div className="text-sm text-gray-600">Today's occupancy</div>
              <div className="w-full bg-gray-100 rounded h-4 overflow-hidden">
                {/* placeholder progress (replace with real percent) */}
                <div className="h-4 bg-pink-600" style={{ width: "62%" }} />
              </div>
              <div className="text-xs text-gray-500">62% of rooms occupied</div>
            </div>
          </Card>

          <Card headTitle="Quick Actions">
            <div className="flex flex-col gap-2">
              <Link to="/admin/add-room" className="block">
                <button className="w-full text-left px-3 py-2 rounded hover:bg-gray-50 border">
                  Add Room
                </button>
              </Link>
              <Link to="/admin/create-booking" className="block">
                <button className="w-full text-left px-3 py-2 rounded hover:bg-gray-50 border">
                  Create Booking
                </button>
              </Link>
              <Link to="/admin/manage-user" className="block">
                <button className="w-full text-left px-3 py-2 rounded hover:bg-gray-50 border">
                  Manage Users
                </button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
