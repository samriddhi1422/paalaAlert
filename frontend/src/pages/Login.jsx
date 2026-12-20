
import { useState } from "react";
import {
  signIn,
  signOut,
  fetchAuthSession,
} from "aws-amplify/auth";
import { useNavigate, Link } from "react-router-dom";
import { LockKeyhole, Phone, ArrowRight } from "lucide-react";
import Logo from "../Components/Logo";
import { getFarmerProfile } from "../Services/farmerService";

export default function Login() {
  const navigate = useNavigate();

  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);

      // Clear an existing Cognito session for this test.
      try {
        await signOut();
      } catch {
        // No existing session.
      }

      const result = await signIn({
        username: `+91${mobile}`,
        password,
        options: {
          authFlowType: "USER_AUTH",
          preferredChallenge: "PASSWORD",
        },
      });

      console.log("Sign-in result:", result);

      if (!result.isSignedIn) {
        setError(
          `Additional authentication required: ${result.nextStep.signInStep}`
        );
        return;
      }

      // Get Cognito access token.
      const session = await fetchAuthSession();
      const accessToken = session.tokens?.accessToken?.toString();

      if (!accessToken) {
        throw new Error("Authentication token not found.");
      }

      // Fetch the matching farmer profile from backend.
      const farmer = await getFarmerProfile(accessToken);

      if (!farmer?.farmerId) {
        throw new Error("Farmer registration details were not found.");
      }

      // Store farmer profile, not password or tokens.
      sessionStorage.setItem(
        "paalaFarmer",
        JSON.stringify(farmer)
      );

      navigate("/dashboard", { replace: true });

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-5">
      <div className="w-full max-w-md rounded-3xl bg-white border border-forest-100 p-8 shadow-sm">

        <div className="flex justify-center mb-6">
          <Logo size="sm" />
        </div>

        <h1 className="text-2xl font-bold text-forest-800 text-center">
          Welcome Back!
        </h1>

        <p className="text-sm text-ink/60 text-center mt-2">
          Login to access your farm dashboard.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <label className="block text-sm font-semibold text-ink">
            Mobile Number

            <div className="flex items-center gap-3 mt-2 border border-forest-200 rounded-2xl px-4">
              <Phone size={18} className="text-forest-600" />
              <span>+91</span>

              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) =>
                  setMobile(e.target.value.replace(/\D/g, ""))
                }
                placeholder="9876543210"
                className="w-full py-3 outline-none"
                required
              />
            </div>
          </label>

          <label className="block text-sm font-semibold text-ink">
            Password

            <div className="flex items-center gap-3 mt-2 border border-forest-200 rounded-2xl px-4">
              <LockKeyhole size={18} className="text-forest-600" />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full py-3 outline-none"
                required
              />
            </div>
          </label>

          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 rounded-2xl bg-forest-600 py-4 font-bold text-white hover:bg-forest-800 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
            {!loading && <ArrowRight size={19} />}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          New farmer?{" "}
          <Link
            to="/onboarding"
            className="font-bold text-forest-700"
          >
            Register here
          </Link>
        </p>

      </div>
    </div>
  );
}
