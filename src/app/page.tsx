import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { HomeExperience } from "@/components/storefront/HomeExperience";

export default function HomePage() {
  return (
    <StorefrontShell tone="dark">
      <HomeExperience />
    </StorefrontShell>
  );
}
