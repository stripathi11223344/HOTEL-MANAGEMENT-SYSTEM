import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grand Horizon Hotel",
  description: "Hotel Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-100">

        <div className="min-h-screen flex">

          {/* Sidebar */}
          <aside className="w-64 bg-slate-950 text-white fixed left-0 top-0 bottom-0">

            <div className="px-6 py-7 border-b border-slate-800">

              <h1 className="text-xl font-bold">
                Grand Horizon
              </h1>

              <p className="text-xs text-slate-400 mt-1">
                Hotel Management
              </p>

            </div>

            <nav className="px-4 py-6 space-y-2">

              <Link
                href="/"
                className="block px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                🏠 Dashboard
              </Link>

              <Link
                href="/rooms"
                className="block px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                🛏️ Rooms
              </Link>

              <Link
                href="/bookings"
                className="block px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                📅 Bookings
              </Link>

              <Link
                href="/guests"
                className="block px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                👥 Guests
              </Link>

            </nav>

            <div className="absolute bottom-0 left-0 right-0 px-6 py-5 border-t border-slate-800">

              <p className="text-xs text-slate-500">
                Hotel Management System
              </p>

              <p className="text-xs text-slate-600 mt-1">
                v1.0
              </p>

            </div>

          </aside>

          {/* Main Content */}
          <div className="ml-64 flex-1 min-h-screen">
            {children}
          </div>

        </div>

      </body>
    </html>
  );
}