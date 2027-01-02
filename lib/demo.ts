import "server-only";

type DemoCredentials = { email: string; password: string };

function demoEmail(): string | null {
  return process.env.DEMO_USER_EMAIL?.trim().toLowerCase() || null;
}

/** Returns the demo login, or null when the demo is not set up. */
export function getDemoCredentials(): DemoCredentials | null {
  const email = demoEmail();
  const password = process.env.DEMO_USER_PASSWORD;
  return email && password ? { email, password } : null;
}

/** True for the shared demo account. */
export function isDemoEmail(email: string | null | undefined): boolean {
  const demo = demoEmail();
  return demo !== null && email?.toLowerCase() === demo;
}
