import type { Metadata } from "next";
import type { ReactNode } from "react";
import Markdown from "react-markdown";
import { ArchiveShell } from "../components/SiteChrome";
import newsletter from "../../content/newsletter.md";

export const metadata: Metadata = {
  title: "Newsletter — Dataverse Project",
  description: "News and stories from the Dataverse Project and its global community.",
};

// A story heading written as "## Headline {#anchor}" gets id="anchor", so the newsletter email
// can link straight to the story. The "{#anchor}" part is removed from the visible heading.
const anchorPattern = /\s*\{#([a-z0-9-]+)\}\s*$/;

function StoryHeading({ children }: { children?: ReactNode }) {
  const parts = Array.isArray(children) ? [...children] : [children];
  const last = parts[parts.length - 1];
  if (typeof last === "string") {
    const match = anchorPattern.exec(last);
    if (match) {
      parts[parts.length - 1] = last.replace(anchorPattern, "");
      return <h2 id={match[1]}>{parts}</h2>;
    }
  }
  return <h2>{children}</h2>;
}

export default function NewsletterPage() {
  return <ArchiveShell>
    <article className="community-calls-page">
      <a href="/events">Back to Contribute</a>
      <div className="community-markdown newsletter-markdown">
        <Markdown skipHtml components={{ h2: StoryHeading }}>{newsletter}</Markdown>
      </div>
    </article>
  </ArchiveShell>;
}
