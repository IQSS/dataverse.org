// Roadmap and Releases sit under Software; the top navigation has no submenus, so each of the
// three pages links to the other two in a row under its title, the same way About does.
const pages = [["/software", "Overview"], ["/software/roadmap", "Roadmap"], ["/software/releases", "Releases"]];

export default function SoftwareSubnav({ current }: { current: string }) {
  return <nav className="about-subnav" aria-label="Software pages">
    {pages.map(([href, label]) => <a key={href} href={href} aria-current={href === current ? "page" : undefined}>{label}</a>)}
  </nav>;
}
