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
              <header className="header">
                <div className="flex items-center gap-1">
                  <img src={logo.src} alt="" className="h-9 max-h-[11.25vw] brightness-0 invert" />
                  <span className="header__name">EPAY</span>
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
