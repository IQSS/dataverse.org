import type { Metadata } from "next";
import type { ReactNode } from "react";
import Markdown from "react-markdown";
import { ArchiveShell } from "../components/SiteChrome";
import newsletter from "../../content/newsletter.md";

export const metadata: Metadata = {
  title: "Newsletter — Dataverse Project",
  description: "News and stories from the Dataverse Project and its global community.",
};

// A heading written as "## Headline {#anchor}" gets id="anchor", so the newsletter email can link
// straight to the story. The "{#anchor}" part is removed from the visible heading.
const anchorPattern = /\s*\{#([a-z0-9-]+)\}\s*$/;

function anchoredHeading(Tag: "h2" | "h3") {
  return function AnchoredHeading({ children }: { children?: ReactNode }) {
    const parts = Array.isArray(children) ? [...children] : [children];
    const last = parts[parts.length - 1];
    if (typeof last === "string") {
      const match = anchorPattern.exec(last);
      if (match) {
        parts[parts.length - 1] = last.replace(anchorPattern, "");
        return <Tag id={match[1]}>{parts}</Tag>;
      }
    }
    return <Tag>{children}</Tag>;
  };
}

// A "##" heading is a story or a group of stories; a "###" heading with an anchor is a story inside
// a group (Community Tools, Featured Installations).
const StoryHeading = anchoredHeading("h2");
const GroupedStoryHeading = anchoredHeading("h3");

export default function NewsletterPage() {
  return <ArchiveShell>
    <article className="community-calls-page">
      <a href="/community">Back to Community</a>
      <div className="community-markdown newsletter-markdown">
        <Markdown skipHtml components={{ h2: StoryHeading, h3: GroupedStoryHeading }}>{newsletter}</Markdown>
      </div>
    </article>
  </ArchiveShell>;
}
