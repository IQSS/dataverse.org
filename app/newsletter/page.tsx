import type { Metadata } from "next";
import Markdown from "react-markdown";
import { ArchiveShell } from "../components/SiteChrome";
import newsletter from "../../content/newsletter.md";

export const metadata: Metadata = {
  title: "Newsletter — Dataverse Project",
  description: "News and stories from the Dataverse Project and its global community.",
};

export default function NewsletterPage() {
  return <ArchiveShell>
    <article className="community-calls-page">
      <a href="/community">Back to Community</a>
      <div className="community-markdown">
        <Markdown skipHtml>{newsletter}</Markdown>
      </div>
    </article>
  </ArchiveShell>;
}
