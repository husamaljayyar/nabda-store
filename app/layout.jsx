// AR: next/font تحمّل الخط وقت البناء وتستضيفه مع موقعك: لا طلب خارجي ولا اهتزاز في التخطيط.
//     Instrument Serif للعناوين (مع المائل) وHanken Grotesk للنصوص.
// EN: next/font downloads fonts at build time and self-hosts them: no external request, no layout shift.
//     Instrument Serif for headings (with italic) and Hanken Grotesk for body.
import { Instrument_Serif, Hanken_Grotesk } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body" });

// AR: كائن metadata يقرؤه Next ويبني منه وسوم <title> و<meta> (مهم للـ SEO). template يضيف اسم المتجر لعناوين الصفحات.
// EN: Next reads this metadata object and builds the <title>/<meta> tags (important for SEO). The template appends the store name to page titles.
export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Nabda | Watches & Fragrances", template: "%s | Nabda" },
  description: "Small-run watches and fragrances, designed for the wrist and the pulse points.",
  openGraph: { siteName: "Nabda", type: "website", title: "Nabda | Watches & Fragrances", description: "Small-run watches and fragrances, designed for the wrist and the pulse points." },
};

// AR: RootLayout يلفّ كل الصفحات ولا يُعاد إنشاؤه عند التنقل. هو Server Component: يعمل على السيرفر ولا يُرسل كوده إلى المتصفح.
// EN: RootLayout wraps every page and is not re-mounted on navigation. It is a Server Component, so its code never reaches the browser.
export default function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans antialiased">
        {/* AR: رابط تخطي للوحة المفاتيح: يظهر عند التركيز فقط. EN: A keyboard skip link: visible only on focus. */}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2 focus:text-sm focus:text-paper">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
