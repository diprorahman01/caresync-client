import {links} from "../lib/links";
import "./globals.css";
import { Session } from "../components/Session";
import { Nav, Brand } from "../components/Nav";
export const metadata = {
  title: "CareSync | Specialist appointments",
  description: "Browse specialists and reserve a consultation in Bangladesh.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Session>
          <Nav />
          <main className="wrap">{children}</main>
          <footer>
            <div className="wrap">
              <Brand />
              <p>
                Academic demo with fictional profiles. Use sample information
                only. For emergencies, contact local emergency services.
              </p>
              <div className="row flex">
                {[
                  ...links,
                  ["/about", "About us"],
                  ["/contact", "Contact"],
                  ["https://x.com/", "𝕏"],
                  ["https://www.facebook.com/", "Facebook"],
                ].map(([url, label]) => (
                  <a key={url} href={url}>
                    {label}
                  </a>
                ))}
              </div>
              <p>© 2026 CareSync</p>
            </div>
          </footer>
        </Session>
      </body>
    </html>
  );
}
