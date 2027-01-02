import { getDemoCredentials } from "@/lib/demo";

import { DemoForm } from "./demo-form";

/** Shows "Try the demo", or nothing when the demo is not set up. */
export function DemoButton() {
  return getDemoCredentials() ? <DemoForm /> : null;
}
