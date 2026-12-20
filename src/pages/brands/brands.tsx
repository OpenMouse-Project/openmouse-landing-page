import { useState, type FormEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../../shared/site.css";
import "./brands.css";
import { mountOfflineBanner } from "../../platform/offline-banner";
import { registerServiceWorker } from "../../platform/register-sw";
import { SiteFooter, SiteNav } from "../../shared/site-chrome";
import { t } from "../../i18n/index";
import { usePageLocale } from "../../shared/page-locale";
import { usePointerAurora, useScrollReveal } from "../../shared/motion";

const PARTNER_EMAIL = "contact@openmouse.app";

type PackageKey = "dayOne" | "whiteLabel" | "retainer";

function RocketIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

function LayersIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    </svg>
  );
}

function ShieldIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function BrandsApp(): ReactNode {
  const [locale, setLocale] = usePageLocale();
  const aurora = usePointerAurora();
  const [brand, setBrand] = useState("");
  const [email, setEmail] = useState("");
  const [pkg, setPkg] = useState<PackageKey>("dayOne");
  const [details, setDetails] = useState("");
  useScrollReveal();

  const packageLabels: Record<PackageKey, string> = {
    dayOne: t(locale, "brands.dayOneTitle"),
    whiteLabel: t(locale, "brands.whiteLabelTitle"),
    retainer: t(locale, "brands.retainerTitle"),
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const subject = `OpenMouse partnership: ${brand.trim() || "Brand inquiry"}`;
    const body = [
      `Brand: ${brand.trim()}`,
      `Reply email: ${email.trim()}`,
      `Partnership option: ${packageLabels[pkg]}`,
      "",
      details.trim(),
    ].join("\n");
    window.location.href = `mailto:${PARTNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="land-shell land-shell--marketing">
      <SiteNav locale={locale} onLocale={setLocale} />

      <main className="land-page">
        <header className="land-page-head land-aurora" ref={(node) => { aurora.current = node; }} data-reveal>
          <p className="land-kicker">{t(locale, "brands.kicker")}</p>
          <h1 className="land-page-title">{t(locale, "brands.title")}</h1>
          <p className="land-page-lead">{t(locale, "brands.lead")}</p>
        </header>

        <section className="land-section brands-section" aria-labelledby="brands-why-title">
          <div className="brands-section-head" data-reveal>
            <h2 id="brands-why-title">{t(locale, "brands.whyTitle")}</h2>
            <p>{t(locale, "brands.whyLead")}</p>
          </div>
          <div className="land-grid brands-why-grid">
            <article className="land-card brands-info-card" data-reveal>
              <h3>{t(locale, "brands.whySpeedTitle")}</h3>
              <p>{t(locale, "brands.whySpeedBody")}</p>
            </article>
            <article className="land-card brands-info-card" data-reveal>
              <h3>{t(locale, "brands.whyPlatformTitle")}</h3>
              <p>{t(locale, "brands.whyPlatformBody")}</p>
            </article>
            <article className="land-card brands-info-card" data-reveal>
              <h3>{t(locale, "brands.whyTrustTitle")}</h3>
              <p>{t(locale, "brands.whyTrustBody")}</p>
            </article>
          </div>
        </section>

        <section className="land-section brands-section" aria-labelledby="brands-options-title">
          <div className="brands-section-head" data-reveal>
            <h2 id="brands-options-title">{t(locale, "brands.optionsTitle")}</h2>
            <p>{t(locale, "brands.optionsLead")}</p>
          </div>
          <div className="land-grid brands-tiers">
            <article className="land-card brands-card" data-reveal>
              <span className="land-card-icon"><RocketIcon /></span>
              <h3>{t(locale, "brands.dayOneTitle")}</h3>
              <p>{t(locale, "brands.dayOneBody")}</p>
              <ul className="brands-list">
                <li>{t(locale, "brands.dayOnePoint1")}</li>
                <li>{t(locale, "brands.dayOnePoint2")}</li>
                <li>{t(locale, "brands.dayOnePoint3")}</li>
              </ul>
            </article>

            <article className="land-card brands-card" data-reveal>
              <span className="land-card-icon"><LayersIcon /></span>
              <h3>{t(locale, "brands.whiteLabelTitle")}</h3>
              <p>{t(locale, "brands.whiteLabelBody")}</p>
              <ul className="brands-list">
                <li>{t(locale, "brands.whiteLabelPoint1")}</li>
                <li>{t(locale, "brands.whiteLabelPoint2")}</li>
                <li>{t(locale, "brands.whiteLabelPoint3")}</li>
              </ul>
            </article>

            <article className="land-card brands-card" data-reveal>
              <span className="land-card-icon"><ShieldIcon /></span>
              <h3>{t(locale, "brands.retainerTitle")}</h3>
              <p>{t(locale, "brands.retainerBody")}</p>
              <ul className="brands-list">
                <li>{t(locale, "brands.retainerPoint1")}</li>
                <li>{t(locale, "brands.retainerPoint2")}</li>
                <li>{t(locale, "brands.retainerPoint3")}</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="land-section brands-section" aria-labelledby="brands-how-title">
          <div className="brands-section-head" data-reveal>
            <h2 id="brands-how-title">{t(locale, "brands.howTitle")}</h2>
            <p>{t(locale, "brands.howLead")}</p>
          </div>
          <ol className="land-grid brands-steps">
            <li className="land-card brands-step" data-reveal>
              <span className="brands-step-num">{"01"}</span>
              <h3>{t(locale, "brands.step1Title")}</h3>
              <p>{t(locale, "brands.step1Body")}</p>
            </li>
            <li className="land-card brands-step" data-reveal>
              <span className="brands-step-num">{"02"}</span>
              <h3>{t(locale, "brands.step2Title")}</h3>
              <p>{t(locale, "brands.step2Body")}</p>
            </li>
            <li className="land-card brands-step" data-reveal>
              <span className="brands-step-num">{"03"}</span>
              <h3>{t(locale, "brands.step3Title")}</h3>
              <p>{t(locale, "brands.step3Body")}</p>
            </li>
          </ol>
        </section>

        <section className="land-section brands-section" aria-labelledby="brands-faq-title">
          <div className="brands-section-head" data-reveal>
            <h2 id="brands-faq-title">{t(locale, "brands.faqTitle")}</h2>
          </div>
          <div className="land-grid brands-faq-grid">
            <article className="land-card brands-info-card" data-reveal>
              <h3>{t(locale, "brands.faqNdaTitle")}</h3>
              <p>{t(locale, "brands.faqNdaBody")}</p>
            </article>
            <article className="land-card brands-info-card" data-reveal>
              <h3>{t(locale, "brands.faqFeaturesTitle")}</h3>
              <p>{t(locale, "brands.faqFeaturesBody")}</p>
            </article>
          </div>
        </section>

        <section className="land-section" aria-labelledby="brands-cta-title">
          <div className="land-card brands-form-card" data-reveal>
            <div className="brands-cta-copy">
              <h2 id="brands-cta-title">{t(locale, "brands.ctaTitle")}</h2>
              <p>{t(locale, "brands.ctaBody")}</p>
            </div>

            <form className="brands-form" onSubmit={handleSubmit}>
              <div className="brands-form-row">
                <label className="brands-field">
                  <span>{t(locale, "brands.formBrand")}</span>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(event) => setBrand(event.currentTarget.value)}
                    placeholder={t(locale, "brands.formBrandPlaceholder")}
                  />
                </label>

                <label className="brands-field">
                  <span>{t(locale, "brands.formEmail")}</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.currentTarget.value)}
                    placeholder={t(locale, "brands.formEmailPlaceholder")}
                  />
                </label>
              </div>

              <label className="brands-field">
                <span>{t(locale, "brands.formPackage")}</span>
                <select value={pkg} onChange={(event) => setPkg(event.currentTarget.value as PackageKey)}>
                  <option value="dayOne">{packageLabels.dayOne}</option>
                  <option value="whiteLabel">{packageLabels.whiteLabel}</option>
                  <option value="retainer">{packageLabels.retainer}</option>
                </select>
              </label>

              <label className="brands-field">
                <span>{t(locale, "brands.formDetails")}</span>
                <textarea
                  rows={4}
                  required
                  value={details}
                  onChange={(event) => setDetails(event.currentTarget.value)}
                  placeholder={t(locale, "brands.formDetailsPlaceholder")}
                />
              </label>

              <div className="brands-form-actions">
                <button type="submit" className="brands-submit">
                  {t(locale, "brands.formSubmit")} <span aria-hidden="true">→</span>
                </button>
                <a className="brands-cta-link" href={`mailto:${PARTNER_EMAIL}`}>
                  {PARTNER_EMAIL}
                </a>
              </div>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("OpenMouse could not find the brands page root.");
createRoot(root).render(<BrandsApp />);

registerServiceWorker();
mountOfflineBanner();
