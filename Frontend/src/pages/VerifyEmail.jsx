import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function VerifyEmail() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg bg-white p-8 shadow-md"
      >
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
          Verify your email
        </h1>
        {message && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {message}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {verified ? (
          <Link
            to="/login"
            state={{
              email: email.trim(),
              message: "Your email is verified. You can now sign in.",
            }}
            className="block w-full rounded-lg bg-emerald-600 px-4 py-2 text-center text-white hover:bg-emerald-700"
          >
            Continue to login
          </Link>
        ) : (
          <>
            <div className="mb-4">
              <label
                htmlFor="verification-email"
                className="mb-2 block text-sm font-medium text-gray-600"
              >
                Email
              </label>
              <input
                type="email"
                id="verification-email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 p-2 text-gray-700 focus:border-emerald-500 focus:ring focus:ring-emerald-200"
              />
            </div>
            <div className="mb-6">
              <label
                htmlFor="verification-otp"
                className="mb-2 block text-sm font-medium text-gray-600"
              >
                6-digit code
              </label>
              <input
                type="text"
                id="verification-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                required
                className="w-full rounded-lg border border-gray-300 p-2 tracking-[0.3em] text-gray-700 focus:border-emerald-500 focus:ring focus:ring-emerald-200"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? "Verifying…" : "Verify email"}
            </button>
            <p className="mt-4 text-center text-sm text-gray-600">
              Need a fresh code?{" "}
              <Link
                to="/login"
                state={{ email: email.trim() }}
                className="font-medium text-emerald-700 hover:underline"
              >
                Sign in again to request one
              </Link>
            </p>
          </>
        )}
      </form>
    </div>
  );
}

export default VerifyEmail;
