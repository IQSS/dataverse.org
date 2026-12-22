import PartnerBanner from "./components/PartnerBanner";
import InstallationMap from "./components/InstallationMap";
import GetInvolved from "./components/GetInvolved";
import UseCaseBanner from "./components/UseCaseBanner";
import "./use-cases/use-cases.css";
import IntegrationsBanner from "./components/IntegrationsBanner";
import InstitutionBanner from "./components/InstitutionBanner";
import JournalBanner from "./components/JournalBanner";
import TechnicalPanel from "./components/TechnicalPanel";
import { headlineMetrics as metrics, formatMetric as number } from "../data/headline-metrics";

export default function Home() {
  return <div>
    <header className="site-header">
      <a className="brand" href="/" aria-label="Dataverse Project home"><img className="dataverse-logo" src="/dataverse-project-logo.svg" alt="The Dataverse Project"/></a>
      <nav aria-label="Main navigation"><a href="/about">About</a><a href="/community">Community</a><a href="/contribute">Contribute</a><a href="/best-practices/data-citation">Best Practices</a><a href="/use-cases">Use Cases</a><a href="/software">Software</a><a href="/research-projects">Research</a><a href="/contact">Contact</a><a href="https://guides.dataverse.org/en/latest/user/">User Guide ↗</a><a className="nav-search" href="/search" aria-label="Search" title="Search"><svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg></a></nav>
      <a className="outline-button" href="/explore">Explore the Dataverse</a>
    </header>

    <main id="main-content" tabIndex={-1}>
    <section className="hero" id="top">
      <h1>Share Data to<br/><span className="accent">Advance<br/>Research</span></h1>
      <p className="hero-copy">Dataverse, the world’s largest general-purpose research data repository, is a global community formed around its open-source software and protocols. More than 150 major institutions (universities, countries, consortia) have made long-term commitments and run their own installations; Harvard Dataverse is the founding installation.</p>
      <div className="hero-actions"><a className="primary-button" href="/explore">Explore the Dataverse <span aria-hidden="true">→</span></a><a className="text-link" href="/use-cases">See It in Use <span aria-hidden="true">→</span></a></div>
      <div className="hero-poster" role="group" aria-label="Dataverse project principles"><div className="hero-callout-heading"><b>Data for<br/>Research</b><img src="/dataverse-rings.svg" alt="" className="dataverse-rings"/></div><div className="hero-principles"><a href="#principle">SHARE</a><a href="/explore">PRESERVE</a><a href="/best-practices/data-citation">CITE</a><a href="/use-cases">DISCOVER</a></div></div>
    </section>

    <section className="verified-stats" aria-label="Dataverse headline numbers">
      <article><span>A PERMANENT COMMITMENT</span><a className="metric-number-link" href="/numbers#installations" aria-label="150+ institutions running Dataverse — source and details"><strong>{metrics.installations}</strong></a><p>global institutions made a permanent commitment to preserve open research data</p><a className="metric-method-link" href="/numbers#installations">Source / details</a></article>
      <article className="stat-emphasis"><span>CITATIONS</span><a className="metric-number-link" href="/numbers#scholarly-citations" aria-label={`${number(metrics.networkScholarlyCitations)} scholarly citations — source and details`}><strong>{number(metrics.networkScholarlyCitations)}</strong></a><p>scholarly citations connected to Dataverse datasets</p><a className="metric-method-link" href="/numbers#scholarly-citations">Source / details</a></article>
      <article><span>DATASETS ACROSS THE NETWORK</span><a className="metric-number-link" href="/numbers#network-datasets" aria-label={`${number(metrics.networkDatasets)}+ datasets across the network — source and details`}><strong>{number(metrics.networkDatasets)}+</strong></a><p>published datasets reported by the network’s repositories</p><a className="metric-method-link" href="/numbers#network-datasets">Source / details</a></article>
    </section>

    <section className="verified-stats usage-stats" aria-label="Harvard Dataverse usage since 2020">
      <article><span>UNIQUE VISITORS</span><a className="metric-number-link" href="/numbers#usage" aria-label={`${number(metrics.harvardUniqueViewsPeople)} unique dataset views by people — source and details`}><strong>{number(metrics.harvardUniqueViewsPeople)}</strong></a><p>on Harvard Dataverse since 2020</p><a className="metric-method-link" href="/numbers#usage">Source / details</a></article>
      <article><span>UNIQUE PERSON DOWNLOADS</span><a className="metric-number-link" href="/numbers#usage" aria-label={`${number(metrics.harvardUniqueDownloadsPeople)} unique downloads by people — source and details`}><strong>{number(metrics.harvardUniqueDownloadsPeople)}</strong></a><p>on Harvard Dataverse since 2020</p><a className="metric-method-link" href="/numbers#usage">Source / details</a></article>
      <article><span>DATASET VIEWS · ALL TRAFFIC</span><a className="metric-number-link" href="/numbers#usage" aria-label={`${number(metrics.harvardViews)} dataset views in total — source and details`}><strong>{number(metrics.harvardViews)}</strong></a><p>on Harvard Dataverse since 2020</p><a className="metric-method-link" href="/numbers#usage">Source / details</a></article>
    </section>

    <section className="collection-section" id="principle" aria-labelledby="collection-heading">
      <div className="section-kicker">FOUNDING PRINCIPLE</div>
      <h2 id="collection-heading"><span className="accent">Data Branded as <a className="accent-link" href="/branding">Yours <span aria-hidden="true">→</span></a></span></h2>
      <p className="collection-intro">At Dataverse, our founding principle is to devolve all credit to our users, data creators, authors, and institutions who run the installations, as set out in <a href="https://gking.harvard.edu/publication/an-introduction-to-the-dataverse-network-as-an-infrastructure-for-data-sharing/">Gary King (2007), “An Introduction to the Dataverse Network as an Infrastructure for Data Sharing,” <cite>Sociological Methods &amp; Research</cite>, 36(2): 173–199 <span aria-hidden="true">↗</span></a>.</p>
      <div className="collection-grid">
        <article><h3>Your Collection, Your Identity</h3><p>Your logo, colours and web address, with the collection embedded on your own site.</p><a href="/branding">See a live example →</a></article>
        <article><h3>Yours to Use and Shape</h3><p>Everyone builds it. You customize it. It is branded as yours.</p><a href="/use-cases">How institutions put it to work →</a></article>
        <article><h3>Governance You Control</h3><p>Assign contributor and curator roles, set metadata requirements, manage access and terms of use, and publish citable datasets and new versions under your own rules.</p><a href="/software">What the software provides →</a></article>
      </div>
    </section>

    <section className="harvard-section" id="research">
      <div className="harvard-copy"><div className="section-kicker light">THE FOUNDING REPOSITORY</div><h2>Open to Harvard.<br/>Open to <span className="accent">Everyone.</span></h2><p>Harvard Dataverse is where the project began and remains one of the largest repositories of open research data in the world: researchers from any institution and any discipline can deposit, and every dataset is cited and preserved. It is one repository among the 150+, run on the same software as all the others.</p><div className="harvard-actions"><a className="mint-button" href="https://dataverse.harvard.edu/">Explore the Dataverse <span aria-hidden="true">→</span></a><a className="metric-method-link light-link" href="https://support.dataverse.harvard.edu/about">Source: about Harvard Dataverse ↗</a></div></div>
      <div className="harvard-facts" role="group" aria-label="Harvard Dataverse in numbers">
        <div><b>{number(metrics.harvardDatasets)}</b><span>published datasets</span></div>
        <div><b>{number(metrics.harvardDepositCitations)}</b><span>scholarly citations to data deposited by Harvard researchers</span></div>
        <div><b>{number(metrics.harvardUniqueDownloadsPeople)}</b><span>unique downloads by researchers since 2020</span></div>
        <a className="metric-method-link" href="/numbers">Source / details</a>
      </div>
    </section>

    <section className="project-section community-section" id="community">
      <div className="section-kicker">A GLOBAL COMMUNITY</div>
      <div className="section-grid"><h2>Built, Run and Improved by the Dataverse Research Community.</h2><div className="section-intro"><p>Developers, data curators, librarians and researchers from the 150+ installations contribute code, documentation, translations and support. They meet every year at the Dataverse Community Meeting, talk monthly on community calls, and coordinate through the Global Dataverse Community Consortium (GDCC), the body through which installations share work on containers, documentation, large and sensitive data, and more.</p><p>The project is led from Harvard’s Institute for Quantitative Social Science, which built the first release in 2006 and still maintains the software with the community.</p><a className="metric-method-link" href="/about#team">Project Leadership →</a></div></div>
      <figure className="ecosystem-figure community-figure" aria-describedby="ecosystem-description">
        <figcaption>Dataverse Project Ecosystem</figcaption>
        <p className="sr-only" id="ecosystem-description">The open-source Dataverse Project sits at the center of this diagram, with a line joining it to each of seven parts of the ecosystem: Harvard Dataverse, the founding installation; more than 150 independent installations; the global community; the software project; researchers; integrations; and support from funders and partners. Each box is a link.</p>
        <div className="ecosystem-scroll" tabIndex={0} role="group" aria-label="Dataverse Project ecosystem diagram, with links">
        <div className="ecosystem-diagram">
        <svg className="ecosystem-connections" aria-hidden="true">
          {[[50, 14], [20, 22], [80, 22], [9, 56], [91, 56], [24, 82], [76, 82]].map(([x, y]) => <line key={`${x}-${y}`} x1="50%" y1="50%" x2={`${x}%`} y2={`${y}%`} />)}
        </svg>
        <a className="ecosystem-node node-center" href="/about" aria-label="Open-source Dataverse Project: go to the About page"><small>OPEN-SOURCE</small><strong>DATAVERSE<br/>PROJECT</strong></a>
        <ul aria-label="Connected to the Dataverse Project">
          <li><a className="ecosystem-node node-harvard" href="#research" aria-label="Harvard Dataverse, founding installation: go to the Harvard Dataverse section on this page"><strong>Harvard<br/>Dataverse</strong><span>Founding installation</span></a></li>
          <li><a className="ecosystem-node node-installations" href="/explore" aria-label="150+ Installations, independent repositories: go to the Explore page"><strong>150+<br/>Installations</strong><span>Independent repositories →</span></a></li>
          <li><a className="ecosystem-node node-community" href="/community" aria-label="Global Community, GDCC, meetings, calls: go to the Community page"><strong>Global<br/>Community</strong><span>GDCC, meetings, calls →</span></a></li>
          <li><a className="ecosystem-node node-software" href="/software" aria-label="Software Project, technical details: go to the Software page"><strong>Software<br/>Project</strong><span>Technical details →</span></a></li>
          <li><a className="ecosystem-node node-researchers" href="/use-cases" aria-label="Researchers, use cases: go to the Use Cases page"><strong>Researchers</strong><span>Use cases →</span></a></li>
          <li><a className="ecosystem-node node-integrations" href="#integrations" aria-label="Integrations, connected tools: go to the Integrations section on this page"><strong>Integrations</strong><span>Connected tools</span></a></li>
          <li><a className="ecosystem-node node-partners" href="#partners" aria-label="Support, funders and partners: go to the partners section on this page"><strong>Support</strong><span>Funders and partners</span></a></li>
        </ul>
        </div>
        </div>
      </figure>
      <InstallationMap hideDirectory />
      <InstitutionBanner embedded />
      <GetInvolved />
    </section>

    <UseCaseBanner />

    <JournalBanner />

    <TechnicalPanel />
    <IntegrationsBanner />
    <PartnerBanner />
    </main>
    <footer><div className="brand footer-brand"><img className="iqss-logo" src="/iqss-logo.jpg" alt="IQSS"/><span><b>Dataverse</b><small>Open research, connected</small></span></div><p>An open-source project led by Harvard IQSS<br/>and built with a global community.</p><div><a href="/about">About</a><a href="/explore">Explore</a><a href="/blog">Blog</a><a href="/presentations">Presentations</a><a href="/publications">Publications</a><a href="/software">Software</a><a href="/contact">Contact</a><a href="https://accessibility.huit.harvard.edu/digital-accessibility-policy">Accessibility</a></div></footer>
  </div>;
}
