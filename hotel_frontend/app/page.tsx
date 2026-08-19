"use client";

import { useEffect, useState } from "react";

interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  totalGuests: number;
  totalBookings: number;
  totalRevenue: number;
}

export default function Home() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    totalGuests: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`,
          {
            cache: "no-store",
          }
        );

      if (!response.ok) {
        throw new Error(
          "Unable to load dashboard data."
        );
      }

      const data = await response.json();

      setStats({
        totalRooms: data.totalRooms ?? 0,
        availableRooms: data.availableRooms ?? 0,
        occupiedRooms: data.occupiedRooms ?? 0,
        totalGuests: data.totalGuests ?? 0,
        totalBookings: data.totalBookings ?? 0,
        totalRevenue: data.totalRevenue ?? 0,
      });
    } catch (err) {
      console.error("Dashboard API error:", err);
      setError(
        "Unable to connect to the hotel backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const refreshDashboard = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const occupancyRate =
    stats.totalRooms > 0
      ? Math.round(
          (stats.occupiedRooms /
            stats.totalRooms) *
            100
        )
      : 0;

  const availablePercentage =
    stats.totalRooms > 0
      ? Math.round(
          (stats.availableRooms /
            stats.totalRooms) *
            100
        )
      : 0;

  const occupiedPercentage =
    stats.totalRooms > 0
      ? Math.round(
          (stats.occupiedRooms /
            stats.totalRooms) *
            100
        )
      : 0;

  return (
    <main className="min-h-screen bg-slate-100">

      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}

      <header className="bg-white border-b border-slate-200 px-6 md:px-8 py-6">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

          <div>

            <p className="text-sm text-slate-400">
              Hotel Management System
            </p>

            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mt-1">
              Dashboard
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Welcome back, Administrator. Here's your
              hotel's current overview.
            </p>

          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={refreshDashboard}
              disabled={refreshing}
              className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition disabled:opacity-50"
            >
              {refreshing
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>

            <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold">
              Administrator
            </div>

          </div>

        </div>

      </header>

      {/* ========================= */}
      {/* CONTENT */}
      {/* ========================= */}

      <section className="px-6 md:px-8 py-8 max-w-[1600px] mx-auto">

        {/* ERROR */}

        {error && (

          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl px-5 py-4">

            <div className="flex items-center justify-between gap-4">

              <div>

                <p className="font-semibold text-red-700">
                  Dashboard connection error
                </p>

                <p className="text-sm text-red-600 mt-1">
                  {error}
                </p>

              </div>

              <button
                onClick={refreshDashboard}
                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700"
              >
                Retry
              </button>

            </div>

          </div>

        )}

        {/* ========================= */}
        {/* KPI CARDS */}
        {/* ========================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {/* TOTAL ROOMS */}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Total Rooms
                </p>

                <p className="text-4xl font-bold text-slate-900 mt-3">
                  {loading ? "—" : stats.totalRooms}
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  Hotel inventory
                </p>

              </div>

              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-xl">
                🏨
              </div>

            </div>

          </div>

          {/* AVAILABLE */}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Available Rooms
                </p>

                <p className="text-4xl font-bold text-green-600 mt-3">
                  {loading
                    ? "—"
                    : stats.availableRooms}
                </p>

                <p className="text-xs text-green-600 mt-2">
                  {availablePercentage}% of rooms
                </p>

              </div>

              <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-xl">
                ✓
              </div>

            </div>

          </div>

          {/* OCCUPIED */}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Occupied Rooms
                </p>

                <p className="text-4xl font-bold text-orange-500 mt-3">
                  {loading
                    ? "—"
                    : stats.occupiedRooms}
                </p>

                <p className="text-xs text-orange-500 mt-2">
                  {occupiedPercentage}% occupancy
                </p>

              </div>

              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-xl">
                🛏️
              </div>

            </div>

          </div>

          {/* REVENUE */}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Total Revenue
                </p>

                <p className="text-3xl font-bold text-slate-900 mt-4">
                  ₹
                  {loading
                    ? "—"
                    : stats.totalRevenue.toLocaleString(
                        "en-IN"
                      )}
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  Booking revenue
                </p>

              </div>

              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-xl">
                ₹
              </div>

            </div>

          </div>

        </div>

        {/* ========================= */}
        {/* SECONDARY STATS */}
        {/* ========================= */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">

          {/* GUESTS */}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Total Guests
                </p>

                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {loading
                    ? "—"
                    : stats.totalGuests}
                </p>

              </div>

              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
                👥
              </div>

            </div>

          </div>

          {/* BOOKINGS */}

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Total Bookings
                </p>

                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {loading
                    ? "—"
                    : stats.totalBookings}
                </p>

              </div>

              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-xl">
                📅
              </div>

            </div>

          </div>

        </div>

        {/* ========================= */}
        {/* MAIN OVERVIEW */}
        {/* ========================= */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-5">

          {/* OCCUPANCY */}

          <div className="xl:col-span-2 bg-white rounded-2xl p-7 border border-slate-100 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  Room Occupancy
                </p>

                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  {occupancyRate}%
                </h2>

              </div>

              <div className="text-right">

                <p className="text-sm text-slate-400">
                  Current status
                </p>

                <p className="text-sm font-semibold text-slate-700 mt-1">
                  {stats.occupiedRooms} of{" "}
                  {stats.totalRooms} rooms occupied
                </p>

              </div>

            </div>

            {/* PROGRESS BAR */}

            <div className="mt-7">

              <div className="h-5 bg-slate-100 rounded-full overflow-hidden">

                <div
                  className="h-full bg-orange-500 rounded-full transition-all duration-700"
                  style={{
                    width: `${occupancyRate}%`,
                  }}
                />

              </div>

            </div>

            {/* LEGEND */}

            <div className="flex flex-wrap gap-8 mt-6">

              <div className="flex items-center gap-2">

                <span className="w-3 h-3 rounded-full bg-orange-500" />

                <span className="text-sm text-slate-500">
                  Occupied
                </span>

                <span className="text-sm font-bold text-slate-900">
                  {stats.occupiedRooms}
                </span>

              </div>

              <div className="flex items-center gap-2">

                <span className="w-3 h-3 rounded-full bg-green-500" />

                <span className="text-sm text-slate-500">
                  Available
                </span>

                <span className="text-sm font-bold text-slate-900">
                  {stats.availableRooms}
                </span>

              </div>

            </div>

          </div>

          {/* QUICK ACTIONS */}

          <div className="bg-slate-900 rounded-2xl p-7 text-white shadow-sm">

            <p className="text-sm text-slate-400">
              Operations
            </p>

            <h2 className="text-2xl font-bold mt-1">
              Quick Actions
            </h2>

            <div className="space-y-3 mt-6">

              <a
                href="/bookings"
                className="flex items-center justify-between bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-4 py-4 transition"
              >

                <div className="flex items-center gap-3">

                  <span className="text-xl">
                    📅
                  </span>

                  <span className="font-semibold">
                    New Booking
                  </span>

                </div>

                <span>→</span>

              </a>

              <a
                href="/rooms"
                className="flex items-center justify-between bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-4 py-4 transition"
              >

                <div className="flex items-center gap-3">

                  <span className="text-xl">
                    🏨
                  </span>

                  <span className="font-semibold">
                    Manage Rooms
                  </span>

                </div>

                <span>→</span>

              </a>

              <a
                href="/guests"
                className="flex items-center justify-between bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-4 py-4 transition"
              >

                <div className="flex items-center gap-3">

                  <span className="text-xl">
                    👥
                  </span>

                  <span className="font-semibold">
                    Manage Guests
                  </span>

                </div>

                <span>→</span>

              </a>

            </div>

          </div>

        </div>

        {/* ========================= */}
        {/* HOTEL STATUS */}
        {/* ========================= */}

        <div className="mt-5 bg-white rounded-2xl p-7 border border-slate-100 shadow-sm">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

            <div>

              <p className="text-sm font-medium text-slate-500">
                Hotel Status
              </p>

              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                Today's Overview
              </h2>

            </div>

            <div className="flex items-center gap-2">

              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />

              <span className="text-sm font-semibold text-green-600">
                System Operational
              </span>

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">

            <div className="bg-slate-50 rounded-xl p-5">

              <p className="text-sm text-slate-500">
                Room Availability
              </p>

              <p className="text-xl font-bold text-slate-900 mt-2">
                {stats.availableRooms} rooms
              </p>

              <p className="text-xs text-green-600 mt-1">
                Ready for booking
              </p>

            </div>

            <div className="bg-slate-50 rounded-xl p-5">

              <p className="text-sm text-slate-500">
                Active Occupancy
              </p>

              <p className="text-xl font-bold text-slate-900 mt-2">
                {stats.occupiedRooms} rooms
              </p>

              <p className="text-xs text-orange-500 mt-1">
                Currently occupied
              </p>

            </div>

            <div className="bg-slate-50 rounded-xl p-5">

              <p className="text-sm text-slate-500">
                Guest Records
              </p>

              <p className="text-xl font-bold text-slate-900 mt-2">
                {stats.totalGuests} guests
              </p>

              <p className="text-xs text-blue-600 mt-1">
                Registered guests
              </p>

            </div>

          </div>

        </div>

        {/* ========================= */}
        {/* FOOTER SUMMARY */}
        {/* ========================= */}

        <div className="mt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-sm text-slate-400">

          <p>
            Grand Horizon Hotel · Management Dashboard
          </p>

          <p>
            {stats.totalBookings} total bookings · ₹
            {stats.totalRevenue.toLocaleString(
              "en-IN"
            )}{" "}
            revenue
          </p>

        </div>

      </section>

    </main>
  );
}