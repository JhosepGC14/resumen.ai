import { LandingExperience } from "@/components/landing/landing-experience";
import { getCurrentUser } from "@/lib/auth";

const HomePage = async () => {
  const user = await getCurrentUser();
  return <LandingExperience userEmail={user?.email ?? null} />;
};

export default HomePage;
