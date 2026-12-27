import LandingPage from "@/components/landing/landing-page";
import { auth } from "@/lib/auth";

export { metadata } from "../page";

/** The home page for requests that carry a session cookie. Served at "/". */
export default async function SignedInHome() {
  const session = await auth();
  return <LandingPage session={session} />;
}
