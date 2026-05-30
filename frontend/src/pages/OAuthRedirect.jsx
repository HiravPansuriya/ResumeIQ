import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setCredentials } from "../store/authSlice";
import Loader from "../components/ui/Loader";

/**
 * OAuthRedirect — Handles the callback from Spring Boot OAuth2.
 *
 * The backend redirects here with:
 *   /oauth2/redirect?token=...&name=...&email=...
 *
 * We extract the query params, store them in Redux + localStorage,
 * and redirect to the dashboard.
 */
export default function OAuthRedirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const token = searchParams.get("token");
    const name = searchParams.get("name");
    const email = searchParams.get("email");
    const provider = searchParams.get("provider");
    const createdAt = searchParams.get("createdAt");

    if (token) {
      const user = { name: name || "", email: email || "", provider: provider || "GOOGLE", createdAt };
      dispatch(setCredentials({ token, user }));
      navigate("/dashboard", { replace: true });
    } else {
      // No token — redirect to login with error
      navigate("/login", { replace: true });
    }
  }, [searchParams, dispatch, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-fadeIn">
        <Loader variant="spinner" size="lg" />
        <p className="text-sm text-gray-400 animate-pulse">
          Completing sign in…
        </p>
      </div>
    </div>
  );
}
