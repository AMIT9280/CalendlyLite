import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters.")
});

type RegisterValues = z.infer<typeof registerSchema>;

function extractError(error: unknown): string {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { error?: string } } }).response;
    return response?.data?.error || "Unable to register.";
  }
  return "Unable to register.";
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12S17.4 12 24 12c3 0 5.7 1.1 7.8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 3l5.7-5.7C34.1 6.1 29.3 4 24 4c-7.7 0-14.4 4.3-17.7 10.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.5-5.2l-6.2-5.2c-2.1 1.5-4.7 2.4-7.3 2.4-5.3 0-9.7-3.3-11.3-8l-6.6 5.1C9.4 39.6 16.1 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1 2.7-2.8 4.8-5 6.2l.1-.1 6.2 5.2C36.2 39.6 44 34 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: ""
    }
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await register(values);
      toast.success("Account created.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(extractError(error));
    }
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <Link to="/" className="text-xl font-bold tracking-tight text-[#006BFF]">
            Calendly <span className="text-[10px] uppercase tracking-[0.18em] text-[#4f87ee]">Lite</span>
          </Link>
          <a
            href="#"
            className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            Talk to sales
          </a>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-64px)] w-full max-w-6xl grid-cols-1 px-4 py-8 lg:grid-cols-2 lg:items-center lg:gap-8">
        <section
          className="relative hidden min-h-[560px] overflow-hidden rounded-3xl border border-[#d9e7ff] bg-[#f3f8ff] p-10 lg:block"
          style={{
            backgroundImage: "url('/auth-pattern.svg')",
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-white/20 to-white/0" />
          <div className="relative z-10 max-w-sm">
            <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#006BFF] shadow-sm">
              Calendly Lite
            </p>
            <h2 className="mt-5 text-3xl font-semibold leading-tight text-slate-900">
              Build your schedule and share booking links in minutes.
            </h2>
            <p className="mt-4 text-sm leading-6 text-slate-700">
              Clean availability setup, 30-minute booking slots, and secure authenticated dashboard access.
            </p>
          </div>
        </section>

        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_12px_28px_-20px_rgba(15,23,42,0.25)]">
          <p className="text-center text-sm font-medium text-slate-500">Sign up for free</p>
          <h1 className="mt-2 text-center text-2xl font-semibold text-slate-900">Create your account</h1>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <GoogleIcon />
              Continue with Google
            </button>
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <MicrosoftIcon />
              Continue with Microsoft
            </button>
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="name">
              Full name
            </label>
            <input
              id="name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-[#bfd6ff] transition focus:border-[#006BFF] focus:ring"
              {...form.register("name")}
            />
            {form.formState.errors.name ? (
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.name.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-[#bfd6ff] transition focus:border-[#006BFF] focus:ring"
              {...form.register("email")}
            />
            {form.formState.errors.email ? (
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.email.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-[#bfd6ff] transition focus:border-[#006BFF] focus:ring"
              {...form.register("password")}
            />
            {form.formState.errors.password ? (
              <p className="mt-1 text-xs text-rose-600">{form.formState.errors.password.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="w-full rounded-lg bg-[#006BFF] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0056cc] disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {form.formState.isSubmitting ? "Creating..." : "Get started"}
          </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-[#006BFF] hover:text-[#0056cc]">
              Log in
            </Link>
          </p>

          <p className="mt-4 text-center text-xs leading-5 text-slate-500">
            By creating an account, you agree to our Terms and Privacy Policy.
          </p>
        </div>
      </main>
    </div>
  );
}
