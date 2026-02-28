import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function GoogleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12S17.4 12 24 12c3 0 5.7 1.1 7.8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 3l5.7-5.7C34.1 6.1 29.3 4 24 4c-7.7 0-14.4 4.3-17.7 10.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.5-5.2l-6.2-5.2c-2.1 1.5-4.7 2.4-7.3 2.4-5.3 0-9.7-3.3-11.3-8l-6.6 5.1C9.4 39.6 16.1 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1 2.7-2.8 4.8-5 6.2l.1-.1 6.2 5.2C36.2 39.6 44 34 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-600">Loading...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard/availability" replace />;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="h-9 border-b border-slate-200 bg-[#f4f7fb]">
        <div className="mx-auto flex h-full w-full max-w-[1280px] items-center justify-end px-4 text-xs font-medium text-slate-600">
          <span>English</span>
          <span className="mx-2">|</span>
          <span>Talk to sales</span>
        </div>
      </div>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-4">
          <p className="text-3xl font-semibold tracking-tight text-[#006BFF]">
            Calendly <span className="align-middle text-sm uppercase tracking-[0.22em] text-[#4f87ee]">Lite</span>
          </p>
          <div className="flex items-center gap-3">
            <Link to="/login" className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900">
              Log In
            </Link>
            <Link to="/register" className="rounded-lg bg-[#006BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0056cc]">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="relative overflow-hidden bg-[#f8fbff]">
        <div className="home-orb-pulse absolute right-[18%] top-6 h-[540px] w-[540px] rounded-[28%_72%_55%_45%/45%_35%_65%_55%] bg-gradient-to-br from-[#db5eff] to-[#8f46ff] opacity-90" />
        <div className="home-orb-pulse-delayed absolute right-[8%] top-[180px] h-[560px] w-[560px] rounded-full bg-[#0f8dff] opacity-85" />

        <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-10 px-4 py-12 xl:grid-cols-[1fr_1.2fr]">
          <section className="pt-6">
            <h1 className="max-w-xl text-5xl font-extrabold leading-[1.05] text-[#0d3762] md:text-6xl">
              Easy scheduling ahead
            </h1>
            <p className="mt-5 max-w-xl text-base leading-[1.55] text-[#4f6b8b] md:text-[18px]">
              Join 20 million professionals who easily book meetings with the #1 scheduling tool.
            </p>

            <div className="mt-8 max-w-md space-y-3">
              <Link
                to="/register"
                className="flex items-center gap-3 rounded-xl bg-[#0f73ff] px-3 py-2.5 text-[17px] font-semibold text-white shadow-sm transition hover:bg-[#005fe0]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-white">
                  <GoogleIcon />
                </span>
                Sign up with Google
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-3 rounded-xl bg-[#0f3f66] px-3 py-2.5 text-[17px] font-semibold text-white shadow-sm transition hover:bg-[#0d3554]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-white">
                  <MicrosoftIcon />
                </span>
                Sign up with Microsoft
              </Link>

              <div className="flex items-center gap-4 pt-2">
                <div className="h-px flex-1 bg-slate-300" />
                <span className="text-sm font-medium text-slate-500">OR</span>
                <div className="h-px flex-1 bg-slate-300" />
              </div>

              <p className="text-base text-slate-700">
                <Link to="/register" className="font-semibold text-[#0f73ff] underline underline-offset-4 hover:text-[#005fe0]">
                  Sign up free with email.
                </Link>{" "}
                No credit card required
              </p>
            </div>
          </section>

          <section className="relative pt-6">
            <div className="home-mock-float overflow-hidden rounded-[24px] border border-[#d7e4f7] bg-white shadow-[0_30px_80px_-45px_rgba(2,27,72,0.5)]">
              <div className="border-b border-[#e3ebf8] px-8 py-6">
                <h2 className="text-3xl font-semibold text-[#0d3762] md:text-4xl">Share your booking page</h2>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr_0.8fr]">
                <div className="border-r border-[#e3ebf8] p-6">
                  <p className="text-2xl font-semibold text-[#45698f]">ACME Inc.</p>
                  <div className="mt-6 h-12 w-12 rounded-full bg-[#0f8dff]" />
                  <p className="mt-4 text-xl font-semibold text-[#1a3d63]">Client Check-in</p>
                  <p className="mt-3 text-base text-[#58789d]">30 min</p>
                  <p className="mt-1 text-base text-[#58789d]">Zoom</p>
                </div>

                <div className="border-r border-[#e3ebf8] p-6">
                  <p className="text-xl font-semibold text-[#1a3d63]">Select a Date & Time</p>
                  <p className="mt-3 text-base text-[#58789d]">July 2024</p>
                  <div className="mt-4 grid grid-cols-7 gap-2 text-center text-sm font-semibold text-[#5f7ea0]">
                    {["S","M","T","W","T","F","S"].map((d) => <div key={d}>{d}</div>)}
                    {Array.from({ length: 35 }).map((_, idx) => {
                      const n = idx + 1;
                      const active = [16, 17, 19, 22, 23, 24, 25, 30, 31].includes(n);
                      return (
                        <div
                          key={idx}
                          className={`rounded-lg py-2 text-base ${active ? "bg-[#eaf2ff] text-[#0f73ff]" : "text-[#6f8aa8]"}`}
                        >
                          {n <= 31 ? n : n - 31}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-base text-[#58789d]">Monday, July 22</p>
                  <div className="mt-4 space-y-2">
                    {["10:00am", "11:00am", "1:00pm", "2:30pm", "4:00pm"].map((slot, i) => (
                      <button
                        key={slot}
                        type="button"
                        className={`w-full rounded-lg border px-3 py-2 text-base font-semibold ${
                          i === 1
                            ? "border-[#0f73ff] bg-[#0f73ff] text-white"
                            : "border-[#b8d3ff] text-[#0f73ff] hover:bg-[#f1f6ff]"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
