import { LandingExperience } from "@/components/landing/landing-experience";
import { getCurrentUser } from "@/lib/auth";
import { getUserPlan } from "@/lib/billing";
import { isStripeConfigured } from "@/lib/config";

const HomePage = async () => {
  const user = await getCurrentUser();
  const plan = user ? await getUserPlan(user.id) : "free";

  return (
    <LandingExperience
      userEmail={user?.email ?? null}
      isPro={plan === "pro"}
      billingEnabled={isStripeConfigured()}
    />
  );
};

export default HomePage;
