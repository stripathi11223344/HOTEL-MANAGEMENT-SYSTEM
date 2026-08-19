"use client";

import { useEffect, useState } from "react";

interface Room {
  roomId: number;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  capacity: number;
  status: string;
}

const hotelImages = [
  "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
];

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/rooms`)
      .then((response) => response.json())
      .then((data) => {
        setRooms(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Rooms API error:", error);
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-100">

      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-8 py-6">
        <div>
          <p className="text-sm text-slate-400">
            Hotel Management
          </p>

          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Rooms
          </h1>
        </div>
      </header>

      {/* Content */}
      <section className="px-8 py-8">

        <div className="flex items-center justify-between mb-8">

          <div>
            <p className="text-slate-500">
              Manage rooms, availability and pricing.
            </p>
          </div>

          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
            <span className="text-sm text-slate-500">
              Total Rooms
            </span>

            <span className="ml-2 font-bold text-slate-900">
              {rooms.length}
            </span>
          </div>

        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <p className="text-slate-500">
              Loading rooms...
            </p>
          </div>
        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">

            {rooms.map((room, index) => {

              const isAvailable =
                room.status.toLowerCase() === "available";

              return (
                <div
                  key={room.roomId}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300"
                >

                  {/* Image */}
                  <div className="relative h-56 overflow-hidden">

                    <img
                      src={hotelImages[index % hotelImages.length]}
                      alt={`${room.roomType} Room`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />

                    {/* Status */}
                    <div className="absolute top-4 right-4">

                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          isAvailable
                            ? "bg-green-500 text-white"
                            : "bg-orange-500 text-white"
                        }`}
                      >
                        {room.status}
                      </span>

                    </div>

                    {/* Room number */}
                    <div className="absolute bottom-4 left-4">

                      <span className="bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-sm font-medium">
                        Room {room.roomNumber}
                      </span>

                    </div>

                  </div>

                  {/* Details */}
                  <div className="p-6">

                    <div className="flex items-start justify-between">

                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400">
                          Room Type
                        </p>

                        <h2 className="text-xl font-bold text-slate-900 mt-1">
                          {room.roomType}
                        </h2>
                      </div>

                      <div className="text-right">

                        <p className="text-xl font-bold text-slate-900">
                          ₹{room.pricePerNight.toLocaleString("en-IN")}
                        </p>

                        <p className="text-xs text-slate-400">
                          per night
                        </p>

                      </div>

                    </div>

                    <div className="border-t border-slate-100 my-5" />

                    <div className="flex items-center justify-between">

                      <span className="text-sm text-slate-500">
                        👥 {room.capacity} Guests
                      </span>

                      <span
                        className={`text-sm font-semibold ${
                          isAvailable
                            ? "text-green-600"
                            : "text-orange-600"
                        }`}
                      >
                        {isAvailable
                          ? "Ready to book"
                          : "Currently occupied"}
                      </span>

                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        )}

      </section>

    </main>
  );
}