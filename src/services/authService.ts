
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  
  getIdToken,
  sendEmailVerification,
  signOut,

} from "firebase/auth";

import { auth } from "../config/firebase";

export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: Omit<AuthUser, "name">;
  };
}

export async function firebaseBackendLogin(idToken: string) {
  const response = await fetch(`${API_URL}/auth/firebase`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ idToken }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Authentication failed");
  }

  const data = result as AuthResponse;

  const user: AuthUser = {
    ...data.data.user,
    name: `${data.data.user.firstName} ${data.data.user.lastName}`.trim(),
  };

  localStorage.setItem("skyroute-token", data.data.token);
  localStorage.setItem("skyroute-user", JSON.stringify(user));

  return {
    token: data.data.token,
    user,
  };
}

export async function loginUser(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const idToken = await getIdToken(credential.user, true);

  return firebaseBackendLogin(idToken);
}
export async function registerUser(
  firstName: string,
  lastName: string,
  email: string,
  password: string
): Promise<void> {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await updateProfile(credential.user, {
    displayName: `${firstName.trim()} ${lastName.trim()}`,
  });

  await sendEmailVerification(credential.user).catch(() => {});
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);

  localStorage.removeItem("skyroute-token");
  localStorage.removeItem("skyroute-user");
}

export const validateEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

