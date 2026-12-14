import { cookies } from "next/headers";
import { preconnect } from "react-dom";
import logo from "../assets/images/logo.png";
import Locale, { LanguageButton } from "../components/Locale";
import Toast from "../components/Toast";
import "./globals.css";

export const metadata = {
  title: "EPAY",
  icons: "/favicon.png",
  formatDetection: { telephone: false },
};

export default async function Layout({ children }) {
  const saved = (await cookies()).get("epay_lang")?.value;
  const locale = saved === "en" ? "en" : "vi";
  if (process.env.API_URL) preconnect(process.env.API_URL, { crossOrigin: "anonymous" });

  return (
    <html lang={locale}>
      <body>
        <Locale initial={locale}>
          <Toast>
            <div className="relative">
              <header className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between px-5 lg:h-24 lg:px-10">
                <div className="flex items-center gap-1">
                  <img src={logo.src} alt="" className="h-9 brightness-0 invert" />
                  <span className="text-2xl font-extrabold tracking-tight">EPAY</span>
                </div>
                <LanguageButton />
              </header>
              {children}
            </div>
          </Toast>
        </Locale>
      </body>
    </html>
  );
}
