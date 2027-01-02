import { requireUser } from "@/lib/auth";
import { isDemoEmail } from "@/lib/demo";

/** Warns demo visitors that other people can see what they type. */
export async function DemoBanner() {
  const user = await requireUser();
  if (!isDemoEmail(user.email)) {
    return null;
  }

  return (
    <p
      role="status"
      className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
    >
      You are using a shared demo account. Do not enter real data.
    </p>
  );
}
