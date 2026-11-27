import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import storeConfig from "../../config/storeConfig";
import { useAuth } from "../../context/AuthContext";
import useNoIndex from "../../hooks/useNoIndex";
import usePageTitle from "../../hooks/usePageTitle";
import getErrorMessage from "../../utils/errorMessage";
import Logo from "../../components/Logo";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-background px-4 py-3 text-base text-foreground focus:border-primary ${
    hasError ? "border-red-600" : "border-primary/20"
  }`;

export default function Login() {
  useNoIndex();
  usePageTitle("Admin login");
  const { admin, status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const destination = location.state?.from?.pathname || "/admin";

  // Already logged in: go straight to the dashboard
  if (status === "ready" && admin) return <Navigate to={destination} replace />;

  const errors = {};
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Enter your password.";
  const showError = (field) => (touched[field] ? errors[field] : undefined);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    setError(null);

    const firstInvalid = ["email", "password"].find((field) => errors[field]);
    if (firstInvalid) {
      document.getElementById(`login-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login(values.email.trim(), values.password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Link to="/" aria-label={`${storeConfig.name} home`}>
        <Logo />
      </Link>

      <div className="mt-8 w-full max-w-md rounded-2xl border border-primary/15 p-6 sm:p-8">
        <h1 className="font-display text-3xl font-medium text-primary">Admin login</h1>
        <p className="mt-1 text-sm text-foreground/60">Sign in to manage your store.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-primary">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(showError("email"))}
              aria-describedby={showError("email") ? "login-email-error" : undefined}
              className={inputClass(showError("email"))}
            />
            {showError("email") && (
              <p id="login-email-error" className="mt-1.5 text-sm text-red-700">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-primary">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(showError("password"))}
                aria-describedby={showError("password") ? "login-password-error" : undefined}
                className={`${inputClass(showError("password"))} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-2 text-sm text-foreground/60 hover:text-primary"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {showError("password") && (
              <p id="login-password-error" className="mt-1.5 text-sm text-red-700">
                {errors.password}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center rounded-full bg-primary px-8 py-4 text-base font-medium text-background transition-colors hover:bg-primary/85 disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
