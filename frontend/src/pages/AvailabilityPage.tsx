import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import api, { type Availability } from "../api/api";

const availabilitySchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD."),
    startTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Use HH:mm.")
      .regex(/^([01]\d|2[0-3]):(00|30)$/, "Use 30-minute increments."),
    endTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Use HH:mm.")
      .regex(/^([01]\d|2[0-3]):(00|30)$/, "Use 30-minute increments.")
  })
  .superRefine((value, ctx) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate()
    ).padStart(2, "0")}`;

    if (value.date < todayStr) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["date"],
        message: "Date cannot be in the past."
      });
    }

    if (value.endTime <= value.startTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "End time must be after start time."
      });
    }
  });

type AvailabilityValues = z.infer<typeof availabilitySchema>;

type Meridiem = "AM" | "PM";

function to12Hour(value: string): { hour: number; minute: "00" | "30"; meridiem: Meridiem } {
  const [hRaw, mRaw] = value.split(":").map(Number);
  const meridiem: Meridiem = hRaw >= 12 ? "PM" : "AM";
  const hour = hRaw % 12 === 0 ? 12 : hRaw % 12;
  const minute: "00" | "30" = mRaw >= 30 ? "30" : "00";
  return { hour, minute, meridiem };
}

function to24Hour(hour: number, minute: "00" | "30", meridiem: Meridiem): string {
  let h = hour % 12;
  if (meridiem === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${minute}`;
}

function prettyTime(value: string): string {
  const { hour, minute, meridiem } = to12Hour(value);
  return `${String(hour).padStart(2, "0")}:${minute} ${meridiem}`;
}

function TimePicker({
  label,
  value,
  error,
  onChange
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [{ hour, minute, meridiem }, setDraft] = useState(to12Hour(value));
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const quickTimes = ["09:00", "10:00", "11:00", "13:00", "15:00", "17:00"];

  useEffect(() => {
    setDraft(to12Hour(value));
  }, [value]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const commit = (nextHour: number, nextMinute: "00" | "30", nextMeridiem: Meridiem) => {
    setDraft({ hour: nextHour, minute: nextMinute, meridiem: nextMeridiem });
    onChange(to24Hour(nextHour, nextMinute, nextMeridiem));
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between rounded-lg border bg-white px-3 py-2 text-sm text-slate-800 outline-none ring-[#bfd6ff] transition hover:bg-slate-50 focus:border-[#006BFF] focus:ring ${
          error ? "border-rose-400" : "border-slate-300"
        }`}
      >
        <span>{prettyTime(value)}</span>
        <span className="text-slate-400">🕒</span>
      </button>

      {open ? (
        <div className="absolute z-40 mt-2 w-full min-w-[320px] rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Quick select</p>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {quickTimes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  const parsed = to12Hour(t);
                  commit(parsed.hour, parsed.minute, parsed.meridiem);
                }}
                className="rounded-lg border border-slate-200 px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                {prettyTime(t)}
              </button>
            ))}
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2">
            {(["AM", "PM"] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => commit(hour, minute, period)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  meridiem === period
                    ? "bg-[#006BFF] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Hour</p>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 12 }).map((_, idx) => {
              const h = idx + 1;
              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => commit(h, minute, meridiem)}
                  className={`rounded-lg px-2 py-2 text-sm font-medium transition ${
                    hour === h
                      ? "bg-[#eaf2ff] text-[#0f73ff]"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {String(h).padStart(2, "0")}
                </button>
              );
            })}
          </div>

          <p className="mb-2 mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Minutes</p>
          <div className="grid grid-cols-2 gap-2">
            {(["00", "30"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => commit(hour, m, meridiem)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  minute === m
                    ? "bg-[#eaf2ff] text-[#0f73ff]"
                    : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                :{m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-3 w-full rounded-lg bg-[#006BFF] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0056cc]"
          >
            Done
          </button>
        </div>
      ) : null}

      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

function extractError(error: unknown): string {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { error?: string } } }).response;
    return response?.data?.error || "Something went wrong.";
  }
  return "Something went wrong.";
}

export default function AvailabilityPage() {
  const [items, setItems] = useState<Availability[]>([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const form = useForm<AvailabilityValues>({
    resolver: zodResolver(availabilitySchema),
    mode: "onChange",
    defaultValues: { date: "", startTime: "09:00", endTime: "17:00" }
  });

  const selectedDate = form.watch("date");
  const startTime = form.watch("startTime");
  const endTime = form.watch("endTime");
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const calendarCells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];

    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [currentMonth]);

  useEffect(() => {
    (async () => {
      try {
        const response = await api.get<{ availabilities: Availability[] }>("/availability");
        setItems(response.data.availabilities);
      } catch (error) {
        toast.error(extractError(error));
      }
    })();
  }, []);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const response = await api.post<{ availability: Availability }>("/availability", values);
      setItems((prev) => {
        return [response.data.availability, ...prev];
      });
      toast.success("Availability saved.");
      form.reset({
        date: "",
        startTime: values.startTime,
        endTime: values.endTime
      });
    } catch (error) {
      toast.error(extractError(error));
    }
  });

  const formatDateKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-gradient-to-r from-[#f6f9ff] to-white px-6 py-6">
        <p className="text-base font-semibold text-slate-700">Schedule</p>
        <h2 className="mt-1 text-2xl font-semibold text-[#1f6cf0] lg:text-3xl">Working hours (default)</h2>
        <p className="mt-1 text-base text-slate-500">Active on: 1 event type</p>
      </div>

      <div className="px-6 py-6">
        <h3 className="text-xl font-semibold lg:text-2xl">Date-specific hours</h3>
        <p className="text-base text-slate-500">Pick a date from the calendar and define your availability window.</p>

        <form className="mt-4 space-y-5 rounded-2xl border border-slate-200 bg-[#fafcff] p-4 md:p-5" onSubmit={onSubmit}>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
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
                onClick={() =>
                  setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Next
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center">
              {weekdayNames.map((day) => (
                <div key={day} className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {day}
                </div>
              ))}

              {calendarCells.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="h-9" />;
                }
                const key = formatDateKey(cell);
                const disabled = key < todayStr;
                const isSelected = selectedDate === key;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      form.setValue("date", key, { shouldValidate: true, shouldDirty: true });
                    }}
                    className={`h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isSelected
                        ? "scale-[1.02] bg-[#006BFF] text-white shadow"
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

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Selected Date</label>
            <input
              readOnly
              value={selectedDate || "No date selected"}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
            />
            {form.formState.errors.date ? (
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.date.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TimePicker
              label="Start Time"
              value={startTime}
              error={form.formState.errors.startTime?.message}
              onChange={(value) => form.setValue("startTime", value, { shouldValidate: true, shouldDirty: true })}
            />
            <TimePicker
              label="End Time"
              value={endTime}
              error={form.formState.errors.endTime?.message}
              onChange={(value) => form.setValue("endTime", value, { shouldValidate: true, shouldDirty: true })}
            />
          </div>

          <button
            type="submit"
            disabled={form.formState.isSubmitting || !form.formState.isValid}
            className="w-full rounded-lg bg-[#006BFF] px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0056cc] hover:shadow-md disabled:cursor-not-allowed disabled:translate-y-0 disabled:bg-blue-300 disabled:shadow-none"
          >
            {form.formState.isSubmitting ? "Saving..." : "Save Availability"}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-500">
          Saved items are available in the <strong>Saved slots</strong> page.
        </p>
      </div>
    </section>
  );
}
