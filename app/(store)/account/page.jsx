import PageHeader from "@/components/pages/PageHeader";
import AccountForms from "@/components/pages/AccountForms";
import { getCurrentUser, getMyOrders } from "@/server/queries/auth";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage({ searchParams }) {
  const [user, query] = await Promise.all([getCurrentUser(), searchParams]);
  const requested = typeof query?.next === "string" ? query.next : "/";
  // AR: لا نسمح بتحويل المستخدم إلى نطاق خارجي بعد الدخول (Open Redirect protection).
  // EN: Only accept same-origin paths to prevent open redirects after sign-in.
  const redirectTo = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";

  const orders = user ? await getMyOrders(user.id, 5) : [];

  return (
    <main id="main">
      <PageHeader title="My account" text="Sign in to your account, or create one to get started." />
      <div className="wrap py-14">
        <AccountForms user={user} orders={orders} redirectTo={redirectTo} demoMode={process.env.DEMO_MODE === "true"} />
      </div>
    </main>
  );
}
