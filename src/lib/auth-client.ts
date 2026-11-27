// The browser-safe side of login, used by "use client" components such as
// the sign-in page and the sign-out button. It holds no secrets: it only sends
// requests to /api/auth/... (handled by src/app/api/auth/[...all]/route.ts).
// Rule: browser code imports THIS file, never "@/lib/auth".
import { createAuthClient } from "better-auth/react";

// No baseURL needed: by default it talks to /api/auth on the same site the
// page came from (localhost:3000 now, the real URL once live).
export const authClient = createAuthClient();
