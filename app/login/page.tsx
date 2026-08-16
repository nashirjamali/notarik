"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { Input } from "@/components/Input";
import { GoogleIcon } from "@/components/icons/GoogleIcon";
import { LockIcon, MailIcon } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const canSubmit = username.trim().length > 0 && password.length > 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Login failed.");
        return;
      }
      const from = new URLSearchParams(window.location.search).get("from");
      router.replace(from && from.startsWith("/") && from !== "/login" ? from : "/");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh bg-bg">
      <aside className="relative hidden overflow-hidden bg-ink lg:block lg:w-1/2">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-[12%] right-[-18%] size-[120%] origin-center rotate-45 bg-[length:97px_97px] bg-repeat opacity-50"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgb(111 69 229 / 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgb(111 69 229 / 0.45) 1px, transparent 1px)",
            maskImage: "linear-gradient(to bottom left, black 10%, transparent 72%)",
            WebkitMaskImage: "linear-gradient(to bottom left, black 10%, transparent 72%)",
          }}
        />
        <div className="relative z-10 flex h-full min-h-dvh flex-col px-16 pt-12">
          <div className="flex h-1.5 items-center gap-2" aria-hidden>
            <span className="h-1.5 w-6 rounded-full bg-grey-0" />
            <span className="size-1.5 rounded-full bg-grey-0/40" />
            <span className="size-1.5 rounded-full bg-grey-0/40" />
          </div>
          <div className="mt-10 max-w-[420px]">
            <h2 className="text-h1 text-wrap-balance text-grey-0">Manage Your Finances Smarter</h2>
            <p className="mt-5 text-body-lg tracking-[0.32px] text-[#fcf5ee]/70">
              Take control of your financial life with Notarik. From tracking your daily expenses to
              planning your long-term savings goals, we help you stay on top of your money.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex w-full flex-col items-center justify-center px-6 py-16 sm:px-12 lg:w-1/2 lg:px-[120px] lg:py-24">
        <form onSubmit={handleSubmit} className="flex w-full max-w-[480px] flex-col items-center gap-8">
          <div className="flex items-center gap-3">
            <span className="relative size-[30px] shrink-0 overflow-clip">
              <img alt="" src="/brand/mark.svg" width={30} height={30} className="size-full" />
            </span>
            <p className="text-[22.5px] font-semibold leading-[1.3] tracking-[-0.45px] text-ink">
              Notarik
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-4 text-center">
            <h1 className="text-h3 text-wrap-balance text-ink">Let’s Get You Back In</h1>
            <p className="text-body-lg text-grey-400">Track, manage, and grow your money</p>
          </div>

          <div className="flex w-full flex-col gap-6">
            <div className="flex w-full flex-col gap-4">
              <Input
                label="Email"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="you@example.com"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                leftIcon={<MailIcon size={20} />}
              />
              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<LockIcon size={20} />}
              />
            </div>

            <div className="flex w-full items-center justify-between">
              <label className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  name="remember"
                />
                <span className="text-body-lg font-medium tracking-[0.32px] text-ink">
                  Remember me
                </span>
              </label>
              <span className="text-body-lg font-medium tracking-[0.32px] text-primary underline">
                Forgot Password?
              </span>
            </div>
          </div>

          {error && (
            <p className="w-full rounded-[10px] border border-border bg-danger-soft px-3 py-2 text-body-md text-ink">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            disabled={!canSubmit}
            className="h-14 w-full"
          >
            Sign In
          </Button>

          <div className="flex w-full items-center gap-3">
            <span className="h-px min-w-0 flex-1 bg-border" />
            <span className="text-body-lg text-grey-400">Or</span>
            <span className="h-px min-w-0 flex-1 bg-border" />
          </div>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Google sign-in is not available yet"
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-[8px] border border-solid border-border px-6 py-4 text-body-lg font-semibold tracking-[0.32px] text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <GoogleIcon size={22} />
            Sign In with Google
          </button>

          <p className="text-center text-body-lg text-grey-400">
            Don’t have an account?{" "}
            <Link href="/signup" className="font-semibold text-primary underline">
              Sign Up
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
