import type { Metadata } from "next";
import DownloadPolicyPage from "../DownloadPolicyPage";

const title = "Terms — DuckTeams";
const description = "Terms for DuckTeams and DuckWorks downloads and optional update emails on this website.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/download-terms" },
  openGraph: { title, description, type: "website", url: "https://duckworks.utsava.dev/download-terms", siteName: "DuckTeams" },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return <DownloadPolicyPage title="Terms">
    <p className="policy-intro">These terms cover the free DuckTeams and DuckWorks downloads and optional update emails on this website, operated by Utsav. They do not replace the desktop software’s license.</p>
    <h2>Downloads and software</h2>
    <p>The download buttons point to public GitHub releases and may change as new releases are published. No email address or account is needed. Providing a download is not a purchase or a promise of support or future features. Both apps remain governed by the <a href="https://github.com/utsavanand/duckterm/blob/main/LICENSE">repository license</a>.</p>
    <h2>Update emails</h2>
    <p>Signing up for update emails is optional. Submit your own email address, or one you have permission to use. Signing up does not create an account or grant private access. You can unsubscribe at any time.</p>
    <p>Use the signup for individual requests. Do not submit addresses in bulk, bypass rate limits, or disrupt the service. We may decline to save a request to prevent abuse.</p>
    <h2>Availability</h2>
    <p>We do not guarantee continuous availability of this website, the update emails or third-party downloads. You can also visit <a href="https://github.com/utsavanand/duckterm/releases">GitHub releases</a> directly.</p>
    <h2>Privacy and contact</h2>
    <p><a href="/download-privacy">Privacy</a> explains what the update email signup stores, how long it is kept, and how to unsubscribe. Questions can be sent to <a href="mailto:getutsava@gmail.com">getutsava@gmail.com</a>. Updates to these terms will appear here with a revised date.</p>
  </DownloadPolicyPage>;
}
