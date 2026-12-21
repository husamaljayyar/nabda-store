import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollPulse from "@/components/ScrollPulse";
import ChatWidget from "@/components/chat/ChatWidget";
import { CartProvider } from "@/components/cart/CartProvider";

// AR: إطار المتجر: الهيدر والتذييل والبوت وخيط النبض. يلفّ صفحات المتجر عبر (store)/layout وصفحة 404، بينما لوحة التحكم لها إطارها.
// EN: The storefront frame: header, footer, chat bot and the pulse thread. It wraps store pages via (store)/layout and the 404 page, while the admin has its own frame.
export default function StoreShell({ children }) {
  return (
    <CartProvider>
      <ScrollPulse />
      <Header />
      {children}
      <Footer />
      <ChatWidget />
    </CartProvider>
  );
}
