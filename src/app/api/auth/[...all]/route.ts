// Connects Better Auth to URLs. A route.ts file returns data (an API
// endpoint) instead of a page.
// The folder name [...all] is a "catch-all" segment: this one file receives
// every /api/auth/... URL (sign-in/email, sign-out, get-session, ok, ...) and
// Better Auth reads the rest of the URL itself to decide what to do.
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// toNextJsHandler translates between Next's standard Request/Response and
// Better Auth. Destructuring + export in one line: Next.js looks for exports
// named after HTTP methods. We only export the two that email login uses.
export const { GET, POST } = toNextJsHandler(auth);
