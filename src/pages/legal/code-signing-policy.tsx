import type { ReactNode } from "react";
import "../../shared/site.css";
import { LegalPage, LegalSection } from "./legal";
import { SiteFooter, SiteNav } from "../../shared/site-chrome";
import { mountPage } from "../../shared/page-mount";
import { usePageLocale } from "../../shared/page-locale";

const MAINTAINER_URL = "https://github.com/snekxs";

function CodeSigningPolicy(): ReactNode {
  return (
    <LegalPage
      kicker="Code signing policy"
      title="Code signing policy"
      updated="December 24, 2026"
    >
      <p className="land-legal-intro">
        This policy describes how OpenMouse signs the desktop app and Bridge
        installers published from the project's download and release pages.
      </p>

      <LegalSection heading="SignPath Foundation">
        <p>
          Free code signing provided by{" "}
          <a href="https://signpath.io">SignPath.io</a>, certificate by{" "}
          <a href="https://signpath.org">SignPath Foundation</a>.
        </p>
      </LegalSection>

      <LegalSection heading="Team roles">
        <ul>
          <li>
            Committers and reviewers:{" "}
            <a href={MAINTAINER_URL}>Radek Ocenas (@snekxs)</a>
          </li>
          <li>
            Approvers:{" "}
            <a href={MAINTAINER_URL}>Radek Ocenas (@snekxs)</a>
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="Privacy">
        <p>
          This program will not transfer any information to other networked
          systems unless specifically requested by the user or the person
          installing or operating it.
        </p>
        <p>
          The OpenMouse website is covered by the{" "}
          <a href="/privacy">Privacy Policy</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

function CodeSigningPolicyPage(): ReactNode {
  const [locale, setLocale] = usePageLocale();
  return (
    <div className="land-shell">
      <SiteNav locale={locale} onLocale={setLocale} />
      <div lang="en" dir="ltr">
        <CodeSigningPolicy />
      </div>
      <SiteFooter locale={locale} />
    </div>
  );
}

export default CodeSigningPolicyPage;

if (typeof document !== "undefined") mountPage(CodeSigningPolicyPage, {});
