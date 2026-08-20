"use client";

import { useEffect, useState } from "react";

interface Booking {
  bookingId: number;
  guestId: number;
  roomId: number;
  checkIn: string;
  checkOut: string;
  actualCheckOut: string | null;
  numberOfGuests: number;
  totalAmount: number;
  status: string;
}

interface Guest {
  guestId: number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
}

interface Room {
  roomId: number;
  roomNumber: string;
  roomType: string;
  pricePerNight: number;
  capacity: number;
  status: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showNewGuest, setShowNewGuest] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [creatingGuest, setCreatingGuest] = useState(false);

  const [checkingOut, setCheckingOut] =
    useState<number | null>(null);

  const [extending, setExtending] =
    useState<number | null>(null);

  const [cancelling, setCancelling] =
    useState<number | null>(null);

  const [message, setMessage] = useState("");

  const [openAction, setOpenAction] =
    useState<number | null>(null);

  const [actionType, setActionType] =
    useState<"checkout" | "extend" | null>(null);

  const [actualCheckoutDates, setActualCheckoutDates] =
    useState<Record<number, string>>({});

  const [extensionDates, setExtensionDates] =
    useState<Record<number, string>>({});

  const [formData, setFormData] = useState({
    guestId: "",
    roomId: "",
    checkIn: "",
    checkOut: "",
    numberOfGuests: "1",
  });

  const [guestForm, setGuestForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });

  // =========================
  // LOAD BOOKINGS
  // =========================

  const loadBookings = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings`
      );

      if (!response.ok) {
        throw new Error("Failed to load bookings");
      }

      const data = await response.json();
      setBookings(data);
    } catch (error) {
      console.error("Bookings error:", error);
      setMessage("Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // LOAD GUESTS
  // =========================

  const loadGuests = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/guests`
      );

      if (!response.ok) {
        throw new Error("Failed to load guests");
      }

      const data = await response.json();
      setGuests(data);
    } catch (error) {
      console.error("Guests error:", error);
    }
  };

  // =========================
  // LOAD ROOMS
  // =========================

  const loadRooms = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/rooms`
      );

      if (!response.ok) {
        throw new Error("Failed to load rooms");
      }

      const data = await response.json();
      setRooms(data);
    } catch (error) {
      console.error("Rooms error:", error);
    }
  };

  useEffect(() => {
    loadBookings();
    loadGuests();
    loadRooms();
  }, []);

  // =========================
  // CREATE NEW GUEST
  // =========================

  const createGuest = async () => {
    setMessage("");

    if (
      !guestForm.fullName ||
      !guestForm.email ||
      !guestForm.phone ||
      !guestForm.address
    ) {
      setMessage("Please fill in all guest details.");
      return;
    }

    setCreatingGuest(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/guests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: guestForm.fullName,
            email: guestForm.email,
            phone: guestForm.phone,
            address: guestForm.address,
          }),
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result);
      }

      const guestsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/guests`
      );

      if (!guestsResponse.ok) {
        throw new Error(
          "Guest was created but could not be loaded."
        );
      }

      const updatedGuests = await guestsResponse.json();

      setGuests(updatedGuests);

      const newGuest = updatedGuests.find(
        (guest: Guest) =>
          guest.email === guestForm.email
      );

      if (newGuest) {
        setFormData((previous) => ({
          ...previous,
          guestId: String(newGuest.guestId),
        }));
      }

      setGuestForm({
        fullName: "",
        email: "",
        phone: "",
        address: "",
      });

      setShowNewGuest(false);

      setMessage(
        result || "Guest created successfully."
      );
    } catch (error) {
      console.error(
        "Guest creation error:",
        error
      );

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Failed to create guest.");
      }
    } finally {
      setCreatingGuest(false);
    }
  };

  // =========================
  // CREATE BOOKING
  // =========================

  const createBooking = async () => {
    setMessage("");

    if (
      !formData.guestId ||
      !formData.roomId ||
      !formData.checkIn ||
      !formData.checkOut ||
      !formData.numberOfGuests
    ) {
      setMessage(
        "Please fill in all booking details."
      );
      return;
    }

    if (formData.checkOut <= formData.checkIn) {
      setMessage(
        "Check-out date must be after check-in date."
      );
      return;
    }

    const selectedRoom = rooms.find(
      (room) =>
        room.roomId === Number(formData.roomId)
    );

    if (!selectedRoom) {
      setMessage("Please select a valid room.");
      return;
    }

    if (
      selectedRoom.status.toLowerCase() !==
      "available"
    ) {
      setMessage(
        "This room is no longer available."
      );

      await loadRooms();
      return;
    }

    if (
      Number(formData.numberOfGuests) >
      selectedRoom.capacity
    ) {
      setMessage(
        `This room can accommodate only ${selectedRoom.capacity} guests.`
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            guestId: Number(formData.guestId),
            roomId: Number(formData.roomId),
            checkIn: formData.checkIn,
            checkOut: formData.checkOut,
            numberOfGuests: Number(
              formData.numberOfGuests
            ),
          }),
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result);
      }

      setMessage(result);

      await loadBookings();
      await loadRooms();

      setFormData({
        guestId: "",
        roomId: "",
        checkIn: "",
        checkOut: "",
        numberOfGuests: "1",
      });
    } catch (error) {
      console.error(
        "Booking creation error:",
        error
      );

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage(
          "Failed to create booking."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // OPEN ACTION
  // =========================

  const openCheckout = (booking: Booking) => {
    setOpenAction(booking.bookingId);
    setActionType("checkout");

    setActualCheckoutDates(
      (previous) => ({
        ...previous,
        [booking.bookingId]:
          booking.checkOut,
      })
    );

    setMessage("");
  };

  const openExtension = (booking: Booking) => {
    setOpenAction(booking.bookingId);
    setActionType("extend");

    setExtensionDates(
      (previous) => ({
        ...previous,
        [booking.bookingId]:
          booking.checkOut,
      })
    );

    setMessage("");
  };

  const closeAction = () => {
    setOpenAction(null);
    setActionType(null);
  };

  // =========================
  // CHECKOUT
  // =========================

  const checkoutBooking = async (
    booking: Booking
  ) => {
    const actualDate =
      actualCheckoutDates[
        booking.bookingId
      ];

    if (!actualDate) {
      setMessage(
        "Please select the actual checkout date."
      );
      return;
    }

    if (actualDate < booking.checkIn) {
      setMessage(
        "Checkout date cannot be before check-in date."
      );
      return;
    }

    if (actualDate > booking.checkOut) {
      setMessage(
        "For a later date, use Extend Stay."
      );
      return;
    }

    const confirmed = window.confirm(
      `Check out ${getGuestName(
        booking.guestId
      )} on ${actualDate}?`
    );

    if (!confirmed) {
      return;
    }

    setMessage("");
    setCheckingOut(booking.roomId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/checkout/${booking.roomId}?actualCheckOut=${actualDate}`,
        {
          method: "PUT",
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result);
      }

      setMessage(result);

      closeAction();

      await loadBookings();
      await loadRooms();
    } catch (error) {
      console.error(
        "Checkout error:",
        error
      );

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Checkout failed.");
      }
    } finally {
      setCheckingOut(null);
    }
  };

  // =========================
  // EXTEND STAY
  // =========================

  const extendBooking = async (
    booking: Booking
  ) => {
    const newDate =
      extensionDates[
        booking.bookingId
      ];

    if (!newDate) {
      setMessage(
        "Please select a new checkout date."
      );
      return;
    }

    if (newDate <= booking.checkOut) {
      setMessage(
        "New checkout date must be after the current checkout date."
      );
      return;
    }

    const confirmed = window.confirm(
      `Extend ${getGuestName(
        booking.guestId
      )}'s stay until ${newDate}?`
    );

    if (!confirmed) {
      return;
    }

    setMessage("");
    setExtending(booking.bookingId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/extend/${booking.bookingId}?newCheckOut=${newDate}`,
        {
          method: "PUT",
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result);
      }

      setMessage(result);

      closeAction();

      await loadBookings();
      await loadRooms();
    } catch (error) {
      console.error(
        "Extension error:",
        error
      );

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage(
          "Failed to extend booking."
        );
      }
    } finally {
      setExtending(null);
    }
  };

  // =========================
  // CANCEL BOOKING
  // =========================

  const cancelBooking = async (
    booking: Booking
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel the booking for ${getGuestName(
        booking.guestId
      )}?`
    );

    if (!confirmed) {
      return;
    }

    setMessage("");
    setCancelling(booking.bookingId);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/cancel/${booking.bookingId}`,
        {
          method: "PUT",
        }
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result);
      }

      setMessage(result);

      closeAction();

      await loadBookings();
      await loadRooms();
    } catch (error) {
      console.error(
        "Cancellation error:",
        error
      );

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage(
          "Failed to cancel booking."
        );
      }
    } finally {
      setCancelling(null);
    }
  };

  // =========================
  // AVAILABLE ROOMS
  // =========================

  const availableRooms = rooms.filter(
    (room) =>
      room.status.toLowerCase() ===
      "available"
  );

  // =========================
  // HELPERS
  // =========================

  const getGuestName = (
    guestId: number
  ) => {
    const guest = guests.find(
      (guest) =>
        guest.guestId === guestId
    );

    return guest
      ? guest.fullName
      : `Guest #${guestId}`;
  };

  const getRoomInfo = (
    roomId: number
  ) => {
    const room = rooms.find(
      (room) =>
        room.roomId === roomId
    );

    return room
      ? `Room ${room.roomNumber}`
      : `Room #${roomId}`;
  };

  // =========================
  // RENDER
  // =========================

  return (
    <main className="min-h-screen bg-slate-100">

      {/* HEADER */}

      <header className="bg-white border-b border-slate-200 px-8 py-6">

        <p className="text-sm text-slate-400">
          Hotel Management
        </p>

        <h1 className="text-3xl font-bold text-slate-900 mt-1">
          Bookings
        </h1>

      </header>

      <section className="px-8 py-8">

        {/* PAGE HEADER */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

          <p className="text-slate-500">
            View and manage all hotel reservations.
          </p>

          <div className="flex items-center gap-4">

            <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">

              <span className="text-sm text-slate-500">
                Total Bookings
              </span>

              <span className="ml-2 font-bold text-slate-900">
                {bookings.length}
              </span>

            </div>

            <button
              onClick={() => {
                setShowForm(!showForm);
                setMessage("");
              }}
              className="bg-slate-900 text-white px-5 py-3 rounded-xl font-semibold hover:bg-slate-800 transition"
            >
              {showForm
                ? "Close Form"
                : "+ New Booking"}
            </button>

          </div>

        </div>

        {/* MESSAGE */}

        {message && (

          <div className="mb-6 bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm">

            <p className="text-sm font-medium text-slate-700">
              {message}
            </p>

          </div>

        )}

        {/* ========================= */}
        {/* BOOKING FORM */}
        {/* ========================= */}

        {showForm && (

          <div className="bg-white rounded-2xl p-6 mb-8 shadow-sm border border-slate-100">

            <h2 className="text-xl font-bold text-slate-900 mb-6">
              Create New Booking
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">

              {/* GUEST */}

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Guest
                </label>

                <select
                  value={formData.guestId}
                  onChange={(e) => {

                    if (
                      e.target.value ===
                      "new"
                    ) {

                      setShowNewGuest(true);

                      setFormData({
                        ...formData,
                        guestId: "",
                      });

                      return;
                    }

                    setFormData({
                      ...formData,
                      guestId:
                        e.target.value,
                    });

                  }}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                >

                  <option value="">
                    Select Guest
                  </option>

                  {guests.map(
                    (guest) => (

                      <option
                        key={
                          guest.guestId
                        }
                        value={
                          guest.guestId
                        }
                      >
                        {
                          guest.fullName
                        }
                      </option>

                    )
                  )}

                  <option value="new">
                    + Add New Guest
                  </option>

                </select>

              </div>

              {/* ROOM */}

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Available Room
                </label>

                <select
                  value={formData.roomId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      roomId:
                        e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                >

                  <option value="">
                    Select Room
                  </option>

                  {availableRooms.map(
                    (room) => (

                      <option
                        key={
                          room.roomId
                        }
                        value={
                          room.roomId
                        }
                      >
                        Room{" "}
                        {
                          room.roomNumber
                        }{" "}
                        —{" "}
                        {
                          room.roomType
                        }{" "}
                        — ₹
                        {
                          room.pricePerNight
                        }
                        /night
                      </option>

                    )
                  )}

                </select>

              </div>

              {/* CHECK-IN */}

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Check-in
                </label>

                <input
                  type="date"
                  value={
                    formData.checkIn
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      checkIn:
                        e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                />

              </div>

              {/* CHECK-OUT */}

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Check-out
                </label>

                <input
                  type="date"
                  value={
                    formData.checkOut
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      checkOut:
                        e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                />

              </div>

              {/* NUMBER OF GUESTS */}

              <div>

                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Number of Guests
                </label>

                <input
                  type="number"
                  min="1"
                  value={
                    formData.numberOfGuests
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      numberOfGuests:
                        e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
                />

              </div>

            </div>

            {/* NEW GUEST */}

            {showNewGuest && (

              <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-6">

                <div className="flex items-center justify-between mb-5">

                  <div>

                    <h3 className="text-lg font-bold text-slate-900">
                      Add New Guest
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      Enter the guest's details.
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowNewGuest(false)
                    }
                    className="text-slate-400 hover:text-slate-700 text-xl"
                  >
                    ×
                  </button>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                  <div>

                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Full Name
                    </label>

                    <input
                      type="text"
                      placeholder="Enter full name"
                      value={
                        guestForm.fullName
                      }
                      onChange={(e) =>
                        setGuestForm({
                          ...guestForm,
                          fullName:
                            e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                    />

                  </div>

                  <div>

                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Email
                    </label>

                    <input
                      type="email"
                      placeholder="guest@example.com"
                      value={
                        guestForm.email
                      }
                      onChange={(e) =>
                        setGuestForm({
                          ...guestForm,
                          email:
                            e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                    />

                  </div>

                  <div>

                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Phone
                    </label>

                    <input
                      type="tel"
                      placeholder="Phone number"
                      value={
                        guestForm.phone
                      }
                      onChange={(e) =>
                        setGuestForm({
                          ...guestForm,
                          phone:
                            e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                    />

                  </div>

                  <div>

                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Address
                    </label>

                    <input
                      type="text"
                      placeholder="Guest address"
                      value={
                        guestForm.address
                      }
                      onChange={(e) =>
                        setGuestForm({
                          ...guestForm,
                          address:
                            e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-slate-300"
                    />

                  </div>

                </div>

                <button
                  type="button"
                  onClick={createGuest}
                  disabled={
                    creatingGuest
                  }
                  className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {creatingGuest
                    ? "Saving Guest..."
                    : "Save Guest"}
                </button>

              </div>

            )}

            {/* SELECTED GUEST */}

            {formData.guestId && (

              <div className="mt-5 bg-slate-50 rounded-xl p-4">

                {(() => {

                  const selectedGuest =
                    guests.find(
                      (guest) =>
                        guest.guestId ===
                        Number(
                          formData.guestId
                        )
                    );

                  if (!selectedGuest)
                    return null;

                  return (

                    <div className="flex flex-wrap gap-6 text-sm">

                      <div>
                        <span className="text-slate-400">
                          Guest
                        </span>

                        <p className="font-semibold text-slate-900">
                          {
                            selectedGuest.fullName
                          }
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-400">
                          Email
                        </span>

                        <p className="font-semibold text-slate-900">
                          {
                            selectedGuest.email
                          }
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-400">
                          Phone
                        </span>

                        <p className="font-semibold text-slate-900">
                          {
                            selectedGuest.phone
                          }
                        </p>
                      </div>

                    </div>

                  );

                })()}

              </div>

            )}

            {/* SELECTED ROOM */}

            {formData.roomId && (

              <div className="mt-3 bg-slate-50 rounded-xl p-4">

                {(() => {

                  const selectedRoom =
                    rooms.find(
                      (room) =>
                        room.roomId ===
                        Number(
                          formData.roomId
                        )
                    );

                  if (!selectedRoom)
                    return null;

                  return (

                    <div className="flex flex-wrap gap-6 text-sm">

                      <div>
                        <span className="text-slate-400">
                          Room
                        </span>

                        <p className="font-semibold text-slate-900">
                          {
                            selectedRoom.roomNumber
                          }
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-400">
                          Type
                        </span>

                        <p className="font-semibold text-slate-900">
                          {
                            selectedRoom.roomType
                          }
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-400">
                          Price
                        </span>

                        <p className="font-semibold text-slate-900">
                          ₹
                          {selectedRoom.pricePerNight.toLocaleString(
                            "en-IN"
                          )}
                          /night
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-400">
                          Capacity
                        </span>

                        <p className="font-semibold text-slate-900">
                          {
                            selectedRoom.capacity
                          }{" "}
                          guests
                        </p>
                      </div>

                    </div>

                  );

                })()}

              </div>

            )}

            {/* CREATE */}

            <button
              type="button"
              onClick={createBooking}
              disabled={submitting}
              className="mt-6 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-50"
            >
              {submitting
                ? "Creating Booking..."
                : "Create Booking"}
            </button>

          </div>

        )}

        {/* ========================= */}
        {/* BOOKINGS TABLE */}
        {/* ========================= */}

        {loading ? (

          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">

            <p className="text-slate-500">
              Loading bookings...
            </p>

          </div>

        ) : bookings.length === 0 ? (

          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">

            <p className="text-slate-500">
              No bookings found.
            </p>

          </div>

        ) : (

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-slate-50 border-b border-slate-200">

                  <tr>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Booking
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Guest
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Room
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Check-in
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Check-out
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Guests
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Amount
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {bookings.map(
                    (booking) => (

                      <tr
                        key={
                          booking.bookingId
                        }
                        className="border-b border-slate-100"
                      >

                        <td
                          colSpan={9}
                          className="p-0"
                        >

                          {/* MAIN BOOKING ROW */}

                          <div className="grid grid-cols-[100px_1.5fr_1fr_1fr_1fr_90px_120px_120px_190px] items-center hover:bg-slate-50 transition">

                            {/* BOOKING ID */}

                            <div className="px-6 py-5">

                              <span className="font-bold text-slate-900">
                                #
                                {
                                  booking.bookingId
                                }
                              </span>

                            </div>

                            {/* GUEST */}

                            <div className="px-6 py-5">

                              <p className="font-semibold text-slate-900">
                                {getGuestName(
                                  booking.guestId
                                )}
                              </p>

                              <p className="text-xs text-slate-400">
                                Guest #
                                {
                                  booking.guestId
                                }
                              </p>

                            </div>

                            {/* ROOM */}

                            <div className="px-6 py-5">

                              <span className="bg-slate-100 px-3 py-1.5 rounded-lg text-sm font-medium">
                                {getRoomInfo(
                                  booking.roomId
                                )}
                              </span>

                            </div>

                            {/* CHECK IN */}

                            <div className="px-6 py-5 text-sm text-slate-600">
                              {
                                booking.checkIn
                              }
                            </div>

                            {/* CHECK OUT */}

                            <div className="px-6 py-5 text-sm">

                              <p className="text-slate-600">
                                {
                                  booking.checkOut
                                }
                              </p>

                              {booking.actualCheckOut && (

                                <p className="text-xs text-green-600 mt-1">
                                  Actual:{" "}
                                  {
                                    booking.actualCheckOut
                                  }
                                </p>

                              )}

                            </div>

                            {/* GUEST COUNT */}

                            <div className="px-6 py-5 text-sm text-slate-600">
                              👥{" "}
                              {
                                booking.numberOfGuests
                              }
                            </div>

                            {/* AMOUNT */}

                            <div className="px-6 py-5 font-bold text-slate-900">

                              ₹
                              {booking.totalAmount.toLocaleString(
                                "en-IN"
                              )}

                            </div>

                            {/* STATUS */}

                            <div className="px-6 py-5">

                              {booking.status ===
                              "Confirmed" ? (

                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                                  Confirmed
                                </span>

                              ) : booking.status ===
                                "Cancelled" ? (

                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                                  Cancelled
                                </span>

                              ) : booking.status ===
                                "Checked Out" ? (

                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                                  Checked Out
                                </span>

                              ) : (

                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                                  {
                                    booking.status
                                  }
                                </span>

                              )}

                            </div>

                            {/* ACTIONS */}

                            <div className="px-6 py-5">

                              {booking.status ===
                              "Confirmed" ? (

                                <div className="flex flex-col gap-2">

                                  {/* EXTEND STAY */}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      openExtension(
                                        booking
                                      )
                                    }
                                    disabled={
                                      cancelling ===
                                      booking.bookingId ||
                                      checkingOut ===
                                      booking.roomId
                                    }
                                    className="flex items-center justify-center gap-2 bg-blue-600 text-white px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <span>↗</span>
                                    <span>
                                      Extend Stay
                                    </span>
                                  </button>

                                  {/* CHECK OUT */}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      openCheckout(
                                        booking
                                      )
                                    }
                                    disabled={
                                      cancelling ===
                                      booking.bookingId ||
                                      extending ===
                                      booking.bookingId
                                    }
                                    className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <span>✓</span>
                                    <span>
                                      Check Out
                                    </span>
                                  </button>

                                  {/* CANCEL BOOKING */}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      cancelBooking(
                                        booking
                                      )
                                    }
                                    disabled={
                                      cancelling ===
                                      booking.bookingId ||
                                      checkingOut ===
                                      booking.roomId ||
                                      extending ===
                                      booking.bookingId
                                    }
                                    className="flex items-center justify-center gap-2 bg-white text-red-600 border border-red-200 px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-50 hover:border-red-300 active:scale-[0.98] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    {cancelling ===
                                    booking.bookingId ? (
                                      <>
                                        <span className="animate-spin">
                                          ⟳
                                        </span>
                                        <span>
                                          Cancelling...
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <span>×</span>
                                        <span>
                                          Cancel Booking
                                        </span>
                                      </>
                                    )}
                                  </button>

                                </div>

                              ) : booking.status ===
                                "Cancelled" ? (

                                <div className="flex items-center gap-2 text-sm text-red-500 font-medium">
                                  <span>×</span>
                                  <span>
                                    Booking Cancelled
                                  </span>
                                </div>

                              ) : (

                                <span className="text-sm text-slate-400">
                                  Completed
                                </span>

                              )}

                            </div>

                          </div>

                          {/* ========================= */}
                          {/* INLINE EXTEND PANEL */}
                          {/* ========================= */}

                          {openAction ===
                            booking.bookingId &&
                            actionType ===
                              "extend" && (

                            <div className="bg-blue-50 border-t border-blue-100 px-8 py-6">

                              <div className="max-w-4xl">

                                <div className="flex items-center justify-between">

                                  <div>

                                    <h3 className="text-lg font-bold text-slate-900">
                                      Extend Guest Stay
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                      {
                                        getGuestName(
                                          booking.guestId
                                        )
                                      }{" "}
                                      ·{" "}
                                      {getRoomInfo(
                                        booking.roomId
                                      )}
                                    </p>

                                  </div>

                                  <button
                                    type="button"
                                    onClick={
                                      closeAction
                                    }
                                    className="text-slate-400 hover:text-slate-700 text-xl"
                                  >
                                    ×
                                  </button>

                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

                                  <div>

                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                      Current Checkout
                                    </label>

                                    <input
                                      type="date"
                                      value={
                                        booking.checkOut
                                      }
                                      disabled
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-100"
                                    />

                                  </div>

                                  <div>

                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                      New Checkout
                                    </label>

                                    <input
                                      type="date"
                                      value={
                                        extensionDates[
                                          booking.bookingId
                                        ] ||
                                        booking.checkOut
                                      }
                                      min={
                                        booking.checkOut
                                      }
                                      onChange={(e) =>
                                        setExtensionDates(
                                          (
                                            previous
                                          ) => ({
                                            ...previous,
                                            [booking.bookingId]:
                                              e.target.value,
                                          })
                                        )
                                      }
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white"
                                    />

                                  </div>

                                  <div>

                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                      Current Total
                                    </label>

                                    <div className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white font-bold">
                                      ₹
                                      {booking.totalAmount.toLocaleString(
                                        "en-IN"
                                      )}
                                    </div>

                                  </div>

                                </div>

                                <p className="text-xs text-slate-500 mt-4">
                                  The system will check
                                  room availability before
                                  extending the booking.
                                </p>

                                <div className="flex gap-3 mt-5">

                                  <button
                                    type="button"
                                    onClick={() =>
                                      extendBooking(
                                        booking
                                      )
                                    }
                                    disabled={
                                      extending ===
                                      booking.bookingId
                                    }
                                    className="bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                                  >
                                    {extending ===
                                    booking.bookingId
                                      ? "Extending..."
                                      : "Confirm Extension"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={
                                      closeAction
                                    }
                                    className="bg-white border border-slate-200 text-slate-700 px-5 py-3 rounded-xl font-semibold hover:bg-slate-50"
                                  >
                                    Cancel
                                  </button>

                                </div>

                              </div>

                            </div>

                          )}

                          {/* ========================= */}
                          {/* INLINE CHECKOUT PANEL */}
                          {/* ========================= */}

                          {openAction ===
                            booking.bookingId &&
                            actionType ===
                              "checkout" && (

                            <div className="bg-red-50 border-t border-red-100 px-8 py-6">

                              <div className="max-w-4xl">

                                <div className="flex items-center justify-between">

                                  <div>

                                    <h3 className="text-lg font-bold text-slate-900">
                                      Guest Checkout
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                      {
                                        getGuestName(
                                          booking.guestId
                                        )
                                      }{" "}
                                      ·{" "}
                                      {getRoomInfo(
                                        booking.roomId
                                      )}
                                    </p>

                                  </div>

                                  <button
                                    type="button"
                                    onClick={
                                      closeAction
                                    }
                                    className="text-slate-400 hover:text-slate-700 text-xl"
                                  >
                                    ×
                                  </button>

                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

                                  <div>

                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                      Planned Checkout
                                    </label>

                                    <input
                                      type="date"
                                      value={
                                        booking.checkOut
                                      }
                                      disabled
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-100"
                                    />

                                  </div>

                                  <div>

                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                      Actual Checkout
                                    </label>

                                    <input
                                      type="date"
                                      value={
                                        actualCheckoutDates[
                                          booking.bookingId
                                        ] ||
                                        booking.checkOut
                                      }
                                      min={
                                        booking.checkIn
                                      }
                                      max={
                                        booking.checkOut
                                      }
                                      onChange={(e) =>
                                        setActualCheckoutDates(
                                          (
                                            previous
                                          ) => ({
                                            ...previous,
                                            [booking.bookingId]:
                                              e.target.value,
                                          })
                                        )
                                      }
                                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white"
                                    />

                                  </div>

                                  <div>

                                    <label className="block text-sm font-medium text-slate-600 mb-2">
                                      Current Amount
                                    </label>

                                    <div className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white font-bold">
                                      ₹
                                      {booking.totalAmount.toLocaleString(
                                        "en-IN"
                                      )}
                                    </div>

                                  </div>

                                </div>

                                <p className="text-xs text-slate-500 mt-4">
                                  If the guest leaves before
                                  the planned checkout date,
                                  the final amount will be
                                  recalculated automatically.
                                </p>

                                <div className="flex gap-3 mt-5">

                                  <button
                                    type="button"
                                    onClick={() =>
                                      checkoutBooking(
                                        booking
                                      )
                                    }
                                    disabled={
                                      checkingOut ===
                                      booking.roomId
                                    }
                                    className="bg-emerald-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                                  >
                                    {checkingOut ===
                                    booking.roomId
                                      ? "Checking Out..."
                                      : "Confirm Checkout"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={
                                      closeAction
                                    }
                                    className="bg-white border border-slate-200 text-slate-700 px-5 py-3 rounded-xl font-semibold hover:bg-slate-50"
                                  >
                                    Cancel
                                  </button>

                                </div>

                              </div>

                            </div>

                          )}

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>

        )}

      </section>

    </main>
  );
}