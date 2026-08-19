"use client";

import { useEffect, useState } from "react";

interface Guest {
  guestId: number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
}

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/guests`)
      .then((response) => response.json())
      .then((data) => {
        setGuests(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Guests API error:", error);
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-100">

      <header className="bg-slate-900 text-white px-8 py-5">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold">
            Grand Horizon Hotel
          </h1>

          <p className="text-slate-400 text-sm">
            Hotel Management System
          </p>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-8 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            Guests
          </h2>

          <p className="text-slate-500 mt-2">
            Manage registered hotel guests
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-500">
            Loading guests...
          </div>
        ) : guests.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
            <p className="text-slate-500">
              No guests found.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                      Guest
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                      Email
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                      Phone
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                      Address
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">
                      Registered
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {guests.map((guest) => (

                    <tr
                      key={guest.guestId}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >

                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {guest.fullName}
                          </p>

                          <p className="text-xs text-slate-400">
                            Guest #{guest.guestId}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {guest.email}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {guest.phone}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {guest.address}
                      </td>

                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {new Date(guest.createdAt).toLocaleDateString("en-IN")}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>
        )}

      </section>

    </main>
  );
}