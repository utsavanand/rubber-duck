import type { Metadata } from "next";
import DownloadPolicyPage from "../DownloadPolicyPage";

const title = "Privacy — DuckTeams";
const description = "How DuckTeams handles downloads and the optional update emails.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/download-privacy" },
  openGraph: { title, description, type: "website", url: "https://duckteams.utsava.dev/download-privacy", siteName: "DuckTeams" },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return <DownloadPolicyPage title="Privacy">
    <p className="policy-intro">This website and the optional DuckTeams update emails are operated by Utsav. This policy covers downloads from this website and the update email signup, both here and in the DuckTeams app’s Settings. It does not cover anything else the desktop app does.</p>
    <h2>Downloads</h2>
    <p>Downloading DuckTeams needs no email address and no account. The download buttons are public GitHub release links. Turning on DuckWorks in the app’s Settings does not need an email address either.</p>
    <h2>Update emails</h2>
    <p>You can choose to give an email address to receive DuckTeams update emails, on this website or in the app’s Settings. It is optional and off unless you ask for it.</p>
    <p>If you sign up, we store the email address you enter, whether you signed up on the website or in the app, the app’s version number if you signed up in the app, and the time. These records are kept in Google Cloud Firestore. We use the address only to send DuckTeams update emails. The signup does not create an account or request access to your Google account, inbox, or contacts.</p>
    <p>The app sends only those four things. It does not send an install identifier, your computer’s name, your desktop sessions, terminal content, source code, or AI conversations.</p>
    <p>No update email has been sent yet, and no email sending service has been chosen. When one is, this page will name it before the first email goes out.</p>
    <p>We check the address’s format. We do not verify that you own it. If you receive update emails you did not ask for, unsubscribe and they stop.</p>
    <h2>How long we keep it, and how to unsubscribe</h2>
    <p>We keep your address until you unsubscribe; there is no automatic expiry. Unsubscribing deletes the record. You can unsubscribe in the app under Settings, by using the unsubscribe link that every update email will carry, or by writing to <a href="mailto:getutsava@gmail.com">getutsava@gmail.com</a>, which is also where to ask for deletion.</p>
    <h2>Abuse prevention</h2>
    <p>The service processes your IP address for rate limiting when you subscribe or unsubscribe. Separate Google Cloud Firestore records hold keyed hashes (HMACs) of email addresses and IP addresses, request timestamps, and expiry times. Those quota records do not contain the raw email address or IP address. They are pseudonymous, not anonymous.</p>
    <p>Quota windows last up to 24 hours. Quota records are marked to expire up to 24 hours after the latest counted request; automatic deletion is asynchronous and can happen later. Further counted requests can extend that expiry.</p>
    <p>Vercel hosts the website. Vercel and its BotID protection process request and browser metadata to operate the site and distinguish automated traffic on the website’s signup field, including IP address, browser information, request time, path, and response status. Google and Vercel have their own retention practices. See <a href="https://policies.google.com/privacy">Google’s privacy policy</a> and <a href="https://vercel.com/legal/privacy-notice">Vercel’s privacy notice</a>.</p>
    <h2>Earlier download requests</h2>
    <p>Until December 2026, this website asked for an email address before showing a download link, and stored the address, the edition and the request time for 30 days. Those records still expire 30 days after each request. They have not been added to the update email list.</p>
    <h2>Earlier email pilot</h2>
    <p>Gmail delivery is paused. Any test messages sent during the earlier email pilot, including their recipient addresses, remain in the sender’s Gmail mailbox until deleted; there is no automatic deletion schedule for those copies. Recipients’ email providers may retain their own copies. The earlier pilot used send-only permission and did not read inboxes or contacts.</p>
    <p>Updates to this policy will appear here with a revised date.</p>
  </DownloadPolicyPage>;
}
