import type { Metadata, Viewport } from "next";
import { CopyEmailButton } from "@/components/copy-email-button";

const email = "spicekaravan@outlook.com";

export const metadata: Metadata = {
  title: "Connect | Spice Karavan",
  description: "Connect with Spice Karavan — handcrafted small-batch heritage spice blends from Alberta, Canada.",
};

export const viewport: Viewport = {
  themeColor: "#f5efe4",
};

export default function ConnectPage() {
  return (
    <main className="card">
      <img className="logo" src="assets/logo.png" alt="Spice Karavan — camel travelling through the dunes" />
      <div className="divider" aria-hidden="true">✦</div>
      <p className="subtitle">A Journey Through Flavour</p>
      <nav className="grid gap-[13px]" aria-label="Connect with Spice Karavan">
        <a className="link primary" href="https://www.spicekaravan.com/">Explore Our Website</a>
        <a className="link" href="https://www.instagram.com/spicekaravan/" target="_blank" rel="noopener noreferrer">Follow Us on Instagram</a>
        <a className="link" href={"mailto:" + email + "?subject=Hello%20Spice%20Karavan"}>Email Us</a>
        <CopyEmailButton email={email} />
        <p className="small">{email}</p>
      </nav>
      <p className="footer">
        Handcrafted &bull; Small Batch &bull; Heritage Spice Blends<br />
        Alberta, Canada
      </p>
    </main>
  );
}
