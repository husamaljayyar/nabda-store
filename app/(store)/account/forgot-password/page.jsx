import PageHeader from "@/components/pages/PageHeader";
import { ForgotPasswordForm } from "@/components/pages/PasswordResetForms";

export const metadata = { title: "Forgot password", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return (
    <main id="main">
      <PageHeader title="Reset your password" text="Enter the email address associated with your account." />
      <div className="wrap py-14"><ForgotPasswordForm /></div>
    </main>
  );
}
