// Ask the in-process worker for the HTML a link preview crawler receives.
// Otherwise vinext can stream generated metadata into the body, where crawlers miss it.
export function staticRequest(path) {
  return new Request(`http://localhost${path}`, {
    headers: { accept: "text/html", "user-agent": "Twitterbot/1.0" },
  });
}
