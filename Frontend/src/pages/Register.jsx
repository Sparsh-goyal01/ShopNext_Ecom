import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function Register() {
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationPending, setVerificationPending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/v1/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: email.trim(), password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to register.");
      }

      setVerificationPending(true);
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/v1/verifyEmail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to verify your email.");
      }

      setVerified(true);
      setMessage(data.message);
    } catch (requestError) {
      setError(
        requestError.message || "Unable to verify your email. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = verified
    ? (event) => event.preventDefault()
    : verificationPending
      ? handleVerify
      : handleRegister;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg bg-white p-8 shadow-md"
      >
        <h1 className="mb-6 text-center text-2xl font-bold">
          {verified
            ? "Email verified"
            : verificationPending
              ? "Verify your email"
              : "Register"}
        </h1>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {message}
          </p>
        )}
        {location.state?.email && !verificationPending && !verified && (
          <p className="mb-4 text-sm text-gray-600">
            Enter the password you used when registering. We’ll send a fresh
            verification code to this email.
          </p>
        )}

        {verified ? (
          <Link
            to="/login"
            className="block w-full rounded bg-emerald-600 px-4 py-2 text-center text-white hover:bg-emerald-700"
          >
            Continue to login
          </Link>
        ) : verificationPending ? (
          <>
            <p className="mb-4 text-sm text-gray-600">
              Enter the 6-digit code sent to <strong>{email}</strong>.
            </p>
            <label htmlFor="otp" className="mb-2 block text-gray-700">
              Verification code
            </label>
            <input
              type="text"
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
              className="mb-4 w-full rounded border px-3 py-2 tracking-[0.3em]"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? "Verifying…" : "Verify email"}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setVerificationPending(false);
                setOtp("");
                setError("");
                setMessage("");
              }}
              className="mt-3 w-full text-sm text-emerald-700 hover:underline"
            >
              Back to registration to change email or resend code
            </button>
          </>
        ) : (
          <>
            <div className="mb-4">
              <label htmlFor="name" className="block text-gray-700">
                {location.state?.email ? "Name (optional)" : "Name"}
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded border px-3 py-2"
                required={!location.state?.email}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="email" className="block text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded border px-3 py-2"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="password" className="block text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded border px-3 py-2"
                minLength={8}
                required
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? "Sending code…" : "Register"}
            </button>
            <p className="mt-4 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-emerald-700 hover:underline">
                Login
              </Link>
            </p>
          </>
        )}
      </form>
    </div>
  );
}

export default Register;
