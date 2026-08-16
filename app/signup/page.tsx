"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { Input } from "@/components/Input";
import { AppleIcon } from "@/components/icons/AppleIcon";
import { GoogleIcon } from "@/components/icons/GoogleIcon";
import { LockIcon, MailIcon, UserIcon } from "@/components/icons";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const canSubmit =
    name.trim().length > 0 && email.trim().length > 0 && password.length > 0 && agreed;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, agreed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Could not create account.");
        return;
      }
      router.replace("/");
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
          <div className="mt-10 max-w-[467px]">
            <h2 className="text-h1 text-wrap-balance text-grey-0">
              Real-Time Financial Insights, Just for You
            </h2>
            <p className="mt-5 text-body-lg tracking-[0.32px] text-[#fcf5ee]/70">
              Notarik gives you instant access to the information that matters most. View
              personalized reports, monitor your budget usage, and get meaningful insights
              tailored to your spending habits.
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
            <h1 className="text-h3 text-wrap-balance text-ink">Create Your Notarik Account</h1>
            <p className="text-body-lg text-grey-400">Track, manage, and grow your money</p>
          </div>

          <div className="flex w-full flex-col gap-6">
            <div className="flex w-full flex-col gap-4">
              <Input
                label="Full name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<UserIcon size={20} />}
              />
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<MailIcon size={20} />}
              />
              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<LockIcon size={20} />}
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                name="terms"
                className="mt-0.5"
              />
              <span className="text-sm tracking-[0.28px] text-grey-400">
                By creating an account, you agreeing to our{" "}
                <span className="font-medium text-ink underline">Privacy Policy</span>
                {", and "}
                <span className="font-medium text-ink underline">Electronics Communication Policy</span>
                .
              </span>
            </label>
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
            Sign Up
          </Button>

          <div className="flex w-full items-center gap-3">
            <span className="h-px min-w-0 flex-1 bg-border" />
            <span className="text-body-lg text-grey-400">Or</span>
            <span className="h-px min-w-0 flex-1 bg-border" />
          </div>

          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Google sign-up is not available yet"
              className="inline-flex h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-[8px] border border-solid border-border px-6 py-4 text-body-lg font-semibold tracking-[0.32px] text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <GoogleIcon size={22} />
              Sign Up with Google
            </button>
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Apple sign-up is not available yet"
              className="inline-flex h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-[8px] border border-solid border-border px-6 py-4 text-body-lg font-semibold tracking-[0.32px] text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <AppleIcon size={22} />
              Sign Up with Apple
            </button>
          </div>

          <p className="text-center text-body-lg text-grey-400">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary underline">
              Sign In
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
