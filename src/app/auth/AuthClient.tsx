"use client";

import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState, useTransition } from "react";
import {
  getRedirectResult,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithRedirect,
} from "firebase/auth";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { firebaseAuth } from "@/lib/firebase-client";

function getErrorMessageFromUnknown(err: unknown) {
  const e = err as any;
  const code = e?.code ? String(e.code) : "";
  const message = e?.message ? String(e.message) : "";
  if (code) return `${code}${message ? `: ${message}` : ""}`;
  return message || "Unknown error";
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.8 3.3 14.6 2.4 12 2.4 6.8 2.4 2.6 6.6 2.6 11.8S6.8 21.2 12 21.2c6.9 0 9.2-4.8 9.2-7.3 0-.5-.1-.9-.1-1.3H12z"
      />
      <path
        fill="#34A853"
        d="M3.8 7.4l3.2 2.3c.9-1.8 2.7-3.1 5-3.1 1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.8 3.3 14.6 2.4 12 2.4 8.3 2.4 5.1 4.5 3.8 7.4z"
      />
      <path
        fill="#4A90E2"
        d="M12 21.2c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1.1-3.4 1.1-3.9 0-5.1-2.6-5.4-3.8l-3.2 2.5c1.3 3 4.5 4.9 8.6 4.9z"
      />
      <path
        fill="#FBBC05"
        d="M3.4 16.3l3.2-2.5c-.2-.5-.3-1.1-.3-1.7 0-.6.1-1.2.3-1.7L3.4 7.9c-.5 1.1-.8 2.4-.8 3.9s.3 2.8.8 4.5z"
      />
    </svg>
  );
}

export function AuthClient({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [googleBusy, setGoogleBusy] = useState(false);

  function resetNotices() {
    setError("");
    setMessage("");
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await getRedirectResult(firebaseAuth);
        if (!active || !result?.user) return;

        const firebaseIdToken = await result.user.getIdToken();
        const flow = sessionStorage.getItem("googleAuthFlow") || "login";
        const registerRole = sessionStorage.getItem("googleRegisterRole") || "BUYER";
        const storeName = sessionStorage.getItem("googleStoreName") || "";
        sessionStorage.removeItem("googleAuthFlow");
        sessionStorage.removeItem("googleRegisterRole");
        sessionStorage.removeItem("googleStoreName");

        const res = await signIn("credentials", {
          firebaseIdToken,
          registerRole: flow === "register" ? registerRole : undefined,
          storeName: flow === "register" ? storeName : undefined,
          redirect: false,
          callbackUrl,
        });

        if (!res || res.error) {
          setError("Google authentication failed after redirect.");
          return;
        }

        router.push(res.url || callbackUrl);
        router.refresh();
      } catch (e) {
        if (!active) return;
        setError(`Google authentication failed. ${getErrorMessageFromUnknown(e)}`);
      } finally {
        if (active) setGoogleBusy(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [callbackUrl, router]);

  async function onLogin(form: FormData) {
    resetNotices();
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");

    start(async () => {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (!res || res.error) {
        setError("Invalid email or password.");
        return;
      }

      router.push(res.url || callbackUrl);
      router.refresh();
    });
  }

  async function onRegister(form: FormData) {
    resetNotices();
    const name = String(form.get("name") || "");
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    const role = String(form.get("role") || "BUYER");
    const storeName = String(form.get("storeName") || "");

    start(async () => {
      const r = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          storeName: storeName || undefined,
        }),
      });

      if (!r.ok) {
        const payload = await r
          .json()
          .catch(() => ({ error: "Registration failed.", code: "" }));
        const code = payload?.code ? ` (${payload.code})` : "";
        const msg =
          r.status === 409
            ? "Email already in use."
            : `${payload?.error || "Registration failed."}${code}`;
        setError(msg);
        return;
      }

      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      router.push(res?.url || callbackUrl);
      router.refresh();
    });
  }

  async function onGoogleLogin() {
    resetNotices();
    setGoogleBusy(true);
    const provider = new GoogleAuthProvider();
    sessionStorage.setItem("googleAuthFlow", "login");
    try {
      await signInWithRedirect(firebaseAuth, provider);
    } catch (e) {
      setGoogleBusy(false);
      setError(`Google login failed. ${getErrorMessageFromUnknown(e)}`);
    }
  }

  async function onGoogleRegister(form: FormData) {
    resetNotices();
    const role = String(form.get("role") || "BUYER");
    const storeName = String(form.get("storeName") || "");

    setGoogleBusy(true);
    const provider = new GoogleAuthProvider();
    sessionStorage.setItem("googleAuthFlow", "register");
    sessionStorage.setItem("googleRegisterRole", role);
    sessionStorage.setItem("googleStoreName", storeName);
    try {
      await signInWithRedirect(firebaseAuth, provider);
    } catch (e) {
      setGoogleBusy(false);
      setError(`Google sign up failed. ${getErrorMessageFromUnknown(e)}`);
    }
  }

  async function onForgotPassword(form: FormData) {
    resetNotices();
    const email = String(form.get("email") || "").trim();
    if (!email) {
      setError("Please enter your email.");
      return;
    }

    start(async () => {
      try {
        await sendPasswordResetEmail(firebaseAuth, email);
        setMessage("Password reset email sent. Please check your inbox.");
      } catch (e) {
        setError(
          `Could not send reset email. ${getErrorMessageFromUnknown(e)}`,
        );
      }
    });
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold">Account access</h1>
          <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 text-sm">
            <button
              type="button"
              onClick={() => {
                resetNotices();
                setMode("login");
              }}
              className={`rounded-md px-3 py-1.5 ${
                mode === "login" ? "bg-white shadow" : "text-zinc-600"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                resetNotices();
                setMode("register");
              }}
              className={`rounded-md px-3 py-1.5 ${
                mode === "register" ? "bg-white shadow" : "text-zinc-600"
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {error ? (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {message}
          </div>
        ) : null}

        {mode === "login" ? (
          <form
            className="mt-4 grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onLogin(new FormData(e.currentTarget));
            }}
          >
            <Input name="email" label="Email" type="email" required />
            <Input name="password" label="Password" type="password" required />
            <Button disabled={pending}>Login</Button>

            <Button
              type="button"
              variant="secondary"
              disabled={pending || googleBusy}
              onClick={onGoogleLogin}
            >
              <GoogleIcon />
              {googleBusy ? "Redirecting to Google..." : "Login with Google"}
            </Button>
            <button
              type="button"
              className="text-left text-sm text-zinc-600 underline underline-offset-4 hover:text-zinc-900"
              onClick={() => {
                resetNotices();
                setMode("forgot");
              }}
            >
              Forgot password?
            </button>
          </form>
        ) : mode === "register" ? (
          <form
            className="mt-4 grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onRegister(new FormData(e.currentTarget));
            }}
          >
            <Input name="name" label="Name" placeholder="Your name" />
            <Input name="email" label="Email" type="email" required />
            <Input name="password" label="Password" type="password" required />
            <Select name="role" label="Role" defaultValue="BUYER">
              <option value="BUYER">Buyer</option>
              <option value="SELLER">Seller</option>
            </Select>
            <Input
              name="storeName"
              label="Store name (seller only)"
              placeholder="My Store"
            />
            <Button disabled={pending}>Create account</Button>
            <Button
              type="button"
              variant="secondary"
              disabled={pending || googleBusy}
              onClick={(e) => {
                const formEl = e.currentTarget.form;
                if (!formEl) return;
                onGoogleRegister(new FormData(formEl));
              }}
            >
              <GoogleIcon />
              {googleBusy ? "Redirecting to Google..." : "Sign up with Google"}
            </Button>
            <div className="text-xs text-zinc-500">
              Seller accounts are created as{" "}
              <span className="font-medium">PENDING</span> by default (admin can
              approve/block).
            </div>
          </form>
        ) : (
          <form
            className="mt-4 grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onForgotPassword(new FormData(e.currentTarget));
            }}
          >
            <Input name="email" label="Email" type="email" required />
            <Button disabled={pending}>Send reset email</Button>
            <button
              type="button"
              className="text-left text-sm text-zinc-600 underline underline-offset-4 hover:text-zinc-900"
              onClick={() => {
                resetNotices();
                setMode("login");
              }}
            >
              Back to login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

