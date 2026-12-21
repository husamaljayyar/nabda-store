import PageHeader from "@/components/pages/PageHeader";
import { ResetPasswordForm } from "@/components/pages/PasswordResetForms";

export const metadata = { title: "Choose a new password", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;
  return (
    <main id="main">
      <PageHeader title="Choose a new password" text="Use a strong password you have not used elsewhere." />
      <div className="wrap py-14"><ResetPasswordForm token={typeof token === "string" ? token : ""} /></div>
    </main>
  );
}
