import { auth } from "./firebase";
import { API_URL, firebaseBackendLogin } from "../services/authService";

// The SkyRoute token expires, but the Firebase session behind it lasts. When
// the API rejects a token, renew it once and repeat the request.

const originalFetch = window.fetch.bind(window);
let renewal: Promise<string | null> | null = null;

function renewToken() {
  renewal ??= (async () => {
    await auth.authStateReady();
    if (!auth.currentUser) return null;

    const idToken = await auth.currentUser.getIdToken();
    return (await firebaseBackendLogin(idToken)).token;
  })()
    .catch(() => null)
    .finally(() => {
      renewal = null;
    });

  return renewal;
}

window.fetch = async (input, init) => {
  const response = await originalFetch(input, init);
  const url = String(input);
  const headers = new Headers(init?.headers);

  if (
    response.status !== 401 ||
    !url.startsWith(API_URL) ||
    url.startsWith(`${API_URL}/auth/`) ||
    !headers.has("Authorization")
  ) {
    return response;
  }

  const token = await renewToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
    return originalFetch(input, { ...init, headers });
  }

  localStorage.removeItem("skyroute-token");
  localStorage.removeItem("skyroute-user");
  window.location.assign("/login");
  return response;
};

// Free hosting sleeps when idle; start waking it as soon as the site opens.
originalFetch(`${API_URL}/health`, { mode: "no-cors" }).catch(() => {});
