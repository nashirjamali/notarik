export function humanizeAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email or password is incorrect.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Confirm your email before signing in. Check your inbox for the link.";
  }
  if (normalized.includes("user already registered")) {
    return "An account with this email already exists. Sign in instead.";
  }
  if (normalized.includes("password should be at least")) {
    return "Use at least 6 characters for your password.";
  }
  if (normalized.includes("unable to validate email address")) {
    return "Enter a valid email address.";
  }
  if (normalized.includes("signup is disabled")) {
    return "New accounts are not available right now.";
  }
  if (normalized.includes("rate limit")) {
    return "Too many attempts. Wait a moment and try again.";
  }
  if (normalized === "oauth" || normalized.includes("oauth")) {
    return "Google sign-in did not complete. Try again.";
  }

  return message;
}
