import { links } from "../lib/links";
import "./globals.css";
import "./polish.css";
import { Session } from "../components/Session";
import { Nav, Brand } from "../components/Nav";
import localFont from "next/font/local";
const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});
export const metadata = {
  icons: { icon: "/holo-logo.svg" },
  title: "CareSync | Specialist appointments",
  description:
    "Compare specialists and book an online or in-person visit in Bangladesh.",
};
export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className={geist.className}>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{document.documentElement.dataset.theme=localStorage.theme==="light"?"light":"dark"}catch{}',
          }}
        />
        <Session>
          <Nav />
          <main className="wrap">{children}</main>
          <footer>
            <div className="wrap">
              <div className="foot">
                <div>
                  <Brand />
                  <p>
                    Academic demo with fictional profiles. Use sample
                    information only. For emergencies, contact local emergency
                    services.
                  </p>
                </div>
                {[
                  ["Explore", ...links.slice(1, 4)],
                  [
                    "CareSync",
                    links[4],
                    ["/about", "About us"],
                    ["/contact", "Contact support"],
                  ],
                  [
                    "Account",
                    ["/login", "Sign in"],
                    ["/register", "Register"],
                    ["/profile", "My profile"],
                  ],
                ].map(([title, ...items]) => (
                  <div key={title}>
                    <b>{title}</b>
                    {items.map(([u, t]) => (
                      <a key={u} href={u}>
                        {t}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
              <div className="line between flex">
                <span>© 2026 CareSync</span>
                <span>Bangladesh &nbsp; · &nbsp; BDT ৳</span>
                <div>
                  <a href="https://x.com/">𝕏</a>
                  <a href="https://www.facebook.com/">Facebook</a>
                </div>
              </div>
            </div>
          </footer>
        </Session>
      </body>
    </html>
  );
}
