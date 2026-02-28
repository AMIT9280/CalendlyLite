import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/api';

type PublicLinkDetails = {
  slug: string;
  hostName: string;
  availableDates: string[];
};

type SlotsPayload = {
  date: string;
  slots: string[];
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function extractError(error: unknown): string {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { error?: string } } }).response;
    return response?.data?.error || "Request failed.";
  }
  return "Request failed.";
}

export default function BookingPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [details, setDetails] = useState<PublicLinkDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const friendlyDate = useMemo(() => {
    if (!selectedDate) {
      return "";
    }
    return new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }, [selectedDate]);

  const minDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const availableSet = useMemo(() => new Set(details?.availableDates ?? []), [details]);

  const calendarCells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [currentMonth]);

  useEffect(() => {
    if (!slug) {
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const response = await api.get<PublicLinkDetails>(`/booking-links/${slug}`);
        setDetails(response.data);
      } catch (error) {
        if (typeof error === "object" && error && "response" in error) {
          const status = (error as { response?: { status?: number } }).response?.status;
          if (status === 404) {
            setNotFound(true);
            return;
          }
        }
        toast.error(extractError(error));
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const loadSlots = async (date: string) => {
    if (!slug) {
      return;
    }
    try {
      setSlotsLoading(true);
      setSelectedSlot(null);
      const response = await api.get<SlotsPayload>(`/booking-links/${slug}/slots`, {
        params: { date }
      });
      setSlots(response.data.slots);
    } catch (error) {
      toast.error(extractError(error));
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleDateSelection = async (date: string) => {
    if (!details) {
      return;
    }

    if (!details.availableDates.includes(date)) {
      toast.error("This date is not available for booking.");
      return;
    }

    setSelectedDate(date);
    await loadSlots(date);
  };

  const formatDateKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleBook = async () => {
    if (!slug || !selectedDate || !selectedSlot) {
      return;
    }

    try {
      setBooking(true);
      await api.post(`/bookings/${slug}`, { date: selectedDate, startTime: selectedSlot });
      toast.success("Booking confirmed.");
      setBookingDone(true);
      await loadSlots(selectedDate);
      setSelectedSlot(null);
    } catch (error) {
      toast.error(extractError(error));
      await loadSlots(selectedDate);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f9ff]">
        <p className="text-sm text-slate-600">Loading booking page...</p>
      </div>
    );
  }

  if (notFound || !details) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">404: Link not found</h1>
          <p className="mt-2 text-sm text-slate-500">This booking URL does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f9ff] px-4 py-8">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back
          </button>
          <Link
            to="/"
            className="text-sm font-semibold tracking-tight text-[#006BFF] hover:text-[#0056cc]"
          >
            Calendly <span className="text-[10px] uppercase tracking-[0.18em] text-[#4f87ee]">Lite</span>
          </Link>
          <Link
            to="/dashboard"
            className="rounded-lg border border-[#006BFF] px-3 py-1.5 text-sm font-medium text-[#006BFF] hover:bg-[#f1f6ff]"
          >
            Dashboard
          </Link>
        </div>

        <header className="rounded-2xl border border-slate-200 bg-white px-6 py-5">
          <h1 className="text-2xl font-semibold text-slate-900">Book with {details.hostName}</h1>
          <p className="mt-1 text-sm text-slate-500">Choose date, then select a 30-minute slot.</p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_28px_-20px_rgba(15,23,42,0.25)]">
          <h2 className="text-lg font-semibold text-slate-900">Future Available Dates</h2>
          <div className="mt-4 rounded-xl border border-slate-200 bg-[#fbfdff] p-4">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setCurrentMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                  );
                }}
                className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
              >
                Prev
              </button>
              <p className="text-sm font-semibold text-slate-800">
                {currentMonth.toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric"
                })}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCurrentMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                  );
                }}
                className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
              >
                Next
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center">
              {WEEKDAYS.map((day) => (
                <div key={day} className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {day}
                </div>
              ))}
              {calendarCells.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="h-10" />;
                }

                const key = formatDateKey(cell);
                const inPast = key < minDate;
                const isAvailable = availableSet.has(key);
                const isSelected = selectedDate === key;
                const disabled = inPast || !isAvailable;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={disabled}
                    onClick={async () => {
                      await handleDateSelection(key);
                    }}
                    className={`h-10 rounded-lg text-sm font-medium transition ${
                      isSelected
                        ? "bg-[#006BFF] text-white"
                        : disabled
                          ? "cursor-not-allowed bg-slate-100 text-slate-400"
                          : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-[#f1f6ff] hover:text-[#0056cc]"
                    }`}
                  >
                    {cell.getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          {details.availableDates.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No future dates available.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {details.availableDates.map((date) => (
                <button
                  key={date}
                  type="button"
                  onClick={async () => {
                    await handleDateSelection(date);
                  }}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    selectedDate === date
                      ? "border-[#006BFF] bg-[#006BFF] text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric"
                  })}
                </button>
              ))}
            </div>
          )}
        </section>

        {selectedDate ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_28px_-20px_rgba(15,23,42,0.25)]">
            <h2 className="text-lg font-semibold text-slate-900">Time Slots</h2>
            <p className="mt-1 text-sm text-slate-500">{friendlyDate}</p>

            {slotsLoading ? (
              <p className="mt-3 text-sm text-slate-500">Loading slots...</p>
            ) : slots.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No slots left for this date.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      selectedSlot === slot
                        ? "border-[#006BFF] bg-[#006BFF] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={!selectedSlot || booking}
              onClick={handleBook}
              className="mt-6 rounded-lg bg-[#006BFF] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#0056cc] disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {booking ? "Booking..." : selectedSlot ? `Book ${selectedSlot}` : "Select a slot"}
            </button>
          </section>
        ) : null}

        {bookingDone ? (
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <h2 className="text-lg font-semibold text-emerald-800">Booking confirmed</h2>
            <p className="mt-1 text-sm text-emerald-700">
              Your slot has been successfully booked.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setBookingDone(false);
                  setSelectedSlot(null);
                }}
                className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
              >
                Book another slot
              </button>
              <Link
                to="/"
                className="rounded-lg bg-[#006BFF] px-4 py-2 text-sm font-medium text-white hover:bg-[#0056cc]"
              >
                Go to Home
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
