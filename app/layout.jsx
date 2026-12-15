import { cookies } from "next/headers";
import { preconnect } from "react-dom";
import logo from "../assets/images/logo.png";
import Locale, { LanguageButton } from "../components/Locale";
import Toast from "../components/Toast";
import "./globals.css";

export const metadata = {
  title: "VA Speedpay",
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
                <img src={logo.src} alt="VA Speedpay" className="w-36 max-w-[35vw] brightness-0 invert" />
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
