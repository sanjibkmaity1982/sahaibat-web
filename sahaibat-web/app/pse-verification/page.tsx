// SERVER COMPONENT. PSE registration verification in Bahasa Indonesia (the default language).
import type { Metadata } from "next";
import { PseVerification, pseMetadata } from "@/components/pse/PseVerification";

// Re-check the Komdigi registry at most every 10 minutes.
export const revalidate = 600;

export const metadata: Metadata = pseMetadata("id");

export default function Page() {
  return <PseVerification lang="id" />;
}
