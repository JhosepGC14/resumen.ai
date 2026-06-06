import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UserMenu } from "@/components/auth/user-menu";
import { EvaluationDashboard } from "@/components/dashboard/evaluation-dashboard";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";
import { getEvaluationBySlug } from "@/lib/evaluations";
import { getDictionary } from "@/lib/i18n";

interface SharePageProps {
  params: Promise<{ id: string }>;
}

const buildShareUrl = async (slug: string): Promise<string> => {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) return `${envUrl.replace(/\/$/, "")}/r/${slug}`;

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}/r/${slug}`;
};

export const generateMetadata = async ({ params }: SharePageProps): Promise<Metadata> => {
  const { id } = await params;
  const evaluation = await getEvaluationBySlug(id);
  if (!evaluation) return { title: "Evaluation not found" };

  const title = `Resume score: ${evaluation.overallScore}/100 · ${APP_NAME}`;
  const description = evaluation.result.summary;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
};

const SharePage = async ({ params }: SharePageProps) => {
  const { id } = await params;
  const evaluation = await getEvaluationBySlug(id);

  if (!evaluation) {
    notFound();
  }

  const locale = evaluation.locale;
  const dict = getDictionary(locale);
  const shareUrl = await buildShareUrl(evaluation.shareSlug);
  const user = await getCurrentUser();

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight transition-colors hover:text-primary"
        >
          {APP_NAME}
        </Link>
        <UserMenu
          email={user?.email ?? null}
          labels={{
            signIn: dict.auth.signIn,
            account: dict.auth.account,
            signOut: dict.auth.signOut,
          }}
        />
      </header>
      <main className="mx-auto w-full max-w-4xl px-6 pb-24">
        <EvaluationDashboard
          result={evaluation.result}
          locale={locale}
          dict={dict}
          fileName={evaluation.fileName}
          shareUrl={shareUrl}
          showCta
        />
      </main>
    </div>
  );
};

export default SharePage;
