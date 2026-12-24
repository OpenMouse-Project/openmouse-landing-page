import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../../shared/site.css";
import "./download.css";
import { mountOfflineBanner } from "../../platform/offline-banner";
import { registerServiceWorker } from "../../platform/register-sw";
import { APP_URL, SiteFooter, SiteNav } from "../../shared/site-chrome";
import { DISCORD_URL } from "../../shared/social-links";
import { AppleIcon, LinuxIcon, WindowsIcon } from "../../shared/platform-icons";
import { usePageLocale } from "../../shared/page-locale";
import { useScrollReveal } from "../../shared/motion";
import { detectOs } from "../../shared/detect-os";

import { AsciiField } from "../home/ascii-field";
import { AsciiLine } from "./ascii-line";

const DESKTOP_RELEASES_URL = "https://github.com/OpenMouse-Project/Desktop/releases/latest";
const DESKTOP_WINDOWS_URL = `${DESKTOP_RELEASES_URL}/download/OpenMouseDesktopSetup.exe`;
const DESKTOP_MAC_URL = `${DESKTOP_RELEASES_URL}/download/OpenMouse.dmg`;
/* build/pages.ts redirects this path to install-linux.sh in the Desktop repo. */
const DESKTOP_LINUX_INSTALL = "curl -fsSL https://openmouse.app/desktop/download/install-linux.sh | bash";
const BRIDGE_RELEASES_URL = "https://github.com/OpenMouse-Project/OpenMouse-Bridge/releases/latest";
const BRIDGE_WINDOWS_URL = `${BRIDGE_RELEASES_URL}/download/OpenMouse-Bridge-windows-x64-setup.exe`;
const BRIDGE_MAC_URL = `${BRIDGE_RELEASES_URL}/download/OpenMouse-Bridge-macos-universal.dmg`;
const BRIDGE_LINUX_URL = `${BRIDGE_RELEASES_URL}/download/OpenMouse-Bridge-linux-x86_64.AppImage`;
/* build/pages.ts redirects this path to install-linux.sh in the Bridge repo. */
const BRIDGE_LINUX_INSTALL = "curl -fsSL https://openmouse.app/bridge/download/install-linux.sh | bash";
const BRIDGE_POST_URL = "/blog/openmouse-bridge#install";

// Bridge's public launch: 11:00 AM Mountain (MDT) on Sep 23, 2026. Until
// then the card shows the moment in the visitor's own time zone, and flips
// to the download buttons on its own when it passes. The launch post (the
// install guide) goes live at the same time.
const BRIDGE_LAUNCH = new Date("2026-09-23T17:00:00Z");

function useLaunched(at: Date): boolean {
  const [launched, setLaunched] = useState(() => Date.now() >= at.getTime());
  useEffect(() => {
    if (launched) return;
    const timer = window.setTimeout(() => setLaunched(true), at.getTime() - Date.now());
    return () => window.clearTimeout(timer);
  }, [at, launched]);
  return launched;
}

const BRIDGE_RELEASES_API = "https://api.github.com/repos/OpenMouse-Project/OpenMouse-Bridge/releases?per_page=100";

interface ReleaseAsset { name: string; download_count: number }
interface Release { prerelease: boolean; assets: ReleaseAsset[] }

/**
 * Total Bridge downloads across every stable release, from GitHub's public
 * per-asset counters. The installers (.exe, .dmg, .AppImage) and the .zip
 * archives count; checksums and the updater's latest.json don't, and the
 * rolling dev-build prerelease is skipped. Bridge's own auto-updater
 * downloads the zips, so updates count too.
 */
const COUNTED_ASSET = /\.(exe|dmg|appimage|zip)$/i;

function useBridgeDownloads(enabled: boolean): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch(BRIDGE_RELEASES_API)
      .then((response) => (response.ok ? (response.json() as Promise<Release[]>) : null))
      .then((releases) => {
        if (cancelled || !Array.isArray(releases)) return;
        const total = releases
          .filter((release) => !release.prerelease)
          .flatMap((release) => release.assets)
          .filter((asset) => COUNTED_ASSET.test(asset.name))
          .reduce((sum, asset) => sum + asset.download_count, 0);
        setCount(total);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return count;
}

/** e.g. "Sep 23, 1:00 PM EDT" in the visitor's locale and time zone. */
function formatLaunch(at: Date): string {
  return at.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function CardIcon({ path }: { path: string }): ReactNode {
  return (
    <span className="land-card-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={path} />
      </svg>
    </span>
  );
}

/* A monitor on a stand: OpenMouse as a standalone app. */
const ICON_DESKTOP =
  "M3.4 5.2h17.2a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6H3.4a1.6 1.6 0 0 1-1.6-1.6V6.8a1.6 1.6 0 0 1 1.6-1.6ZM8.6 21h6.8M12 16.8V21";

/* A plug with a cord: the helper that reaches the hardware the browser
   can't. */
const ICON_BRIDGE =
  "M9.2 2.6v4.2M14.8 2.6v4.2M6.6 6.8h10.8v4.4a5.4 5.4 0 0 1-10.8 0ZM12 16.6v4.8";

/** A faint one-line ASCII trace that separates two sections. Each seed draws its own line. */
function Divider({ seed }: { seed: number }): ReactNode {
  return (
    <div className="dl-divider" aria-hidden="true">
      <AsciiLine className="dl-wave" seed={seed} cols={200} />
    </div>
  );
}

/** The one-line Linux install, with a button that copies it. */
function LinuxInstallCommand({
  command,
  label = "Or install on Linux from a terminal:",
}: {
  command: string;
  label?: string;
}): ReactNode {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  return (
    <div className="dl-command">
      <p className="dl-command-label">{label}</p>
      <div className="dl-command-row">
        <code>{command}</code>
        <button
          type="button"
          className="dl-command-copy"
          onClick={() => {
            navigator.clipboard?.writeText(command).then(() => setCopied(true), () => undefined);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

/** Desktop app downloads for Windows, Apple Silicon Macs, and Linux. */
function DesktopSection(): ReactNode {
  const os = useMemo(detectOs, []);
  const [linuxOpen, setLinuxOpen] = useState(false);
  const windows = (
    <a key="windows" className="dl-btn dl-btn-primary dl-btn-lg" href={DESKTOP_WINDOWS_URL}>
      <WindowsIcon /> Download for Windows
    </a>
  );
  const mac = (
    <a key="mac" className="dl-btn dl-btn-primary dl-btn-lg" href={DESKTOP_MAC_URL}>
      <AppleIcon /> Download for macOS
    </a>
  );
  const buttons = os === "windows" ? [windows] : os === "mac" ? [mac] : os === "linux" ? [] : [windows, mac];
  const otherBuilds: ReactNode[] = [];
  if (os !== "windows" && os !== null) otherBuilds.push(<a key="windows" href={DESKTOP_WINDOWS_URL}>Windows</a>);
  if (os !== "mac" && os !== null) otherBuilds.push(<a key="mac" href={DESKTOP_MAC_URL}>macOS</a>);
  if (os !== "linux" && os !== null) {
    otherBuilds.push(
      <button
        key="linux"
        type="button"
        className="dl-foot-btn"
        aria-expanded={linuxOpen}
        onClick={() => setLinuxOpen((open) => !open)}
      >
        Linux
      </button>,
    );
  }
  const showLinuxCommand = os === "linux" || os === null || linuxOpen;
  return (
    <section className="dl-product" aria-labelledby="desktop-title" data-reveal>
      <div className="dl-product-heading">
        <CardIcon path={ICON_DESKTOP} />
        <p className="land-kicker">Desktop app</p>
        <h2 id="desktop-title">OpenMouse Desktop</h2>
        <div className="dl-shot">
          <img
            src="/desktop-overview.jpg"
            alt="The OpenMouse Desktop overview showing three connected mice: Endgame Gear OP1 8K, Keychron G6 HE 8K and WLmouse Beast G"
            width={1920}
            height={1080}
            loading="lazy"
          />
        </div>
      </div>
      <div className="dl-product-details">
        <p>OpenMouse as a standalone app, no browser required.</p>
        <ul className="dl-meta">
          <li>Windows, macOS on Apple Silicon, and Linux</li>
        </ul>
        {buttons.length > 0 && <div className="dl-actions">{buttons}</div>}
        {showLinuxCommand && (
          <LinuxInstallCommand
            command={DESKTOP_LINUX_INSTALL}
            label={os === "linux" ? "Install on Linux from a terminal:" : "Or install on Linux from a terminal:"}
          />
        )}
        <p className="dl-foot">
          {otherBuilds.length > 0 && (
            <>
              <span>Also for</span>
              {otherBuilds}
              <span aria-hidden="true">·</span>
            </>
          )}
          <a href={DESKTOP_RELEASES_URL} target="_blank" rel="noreferrer">Release notes</a>
          <span aria-hidden="true">·</span>
          <a href={DISCORD_URL} target="_blank" rel="noreferrer">Join Discord</a>
        </p>
        <p className="land-note">
          Windows builds are code-signed via SignPath Foundation (
          <a href="/code-signing-policy">Code signing policy</a>
          ). macOS builds aren't notarized yet, so macOS may warn you the first time you open it.
        </p>
      </div>
    </section>
  );
}

/** Bridge downloads, platform availability, and the live download total. */
function BridgeSection({ launched, downloads }: { launched: boolean; downloads: number | null }): ReactNode {
  // One button, for the visitor's own OS. On phones and unrecognised systems
  // there is nothing to match, so every build shows.
  const os = useMemo(detectOs, []);
  const windows = (
    <a key="windows" className="dl-btn dl-btn-primary dl-btn-lg" href={BRIDGE_WINDOWS_URL}>
      <WindowsIcon /> Download for Windows
    </a>
  );
  const mac = (
    <a key="mac" className="dl-btn dl-btn-primary dl-btn-lg" href={BRIDGE_MAC_URL}>
      <AppleIcon /> Download for macOS
    </a>
  );
  const linux = (
    <a key="linux" className="dl-btn dl-btn-primary dl-btn-lg" href={BRIDGE_LINUX_URL}>
      <LinuxIcon /> Download for Linux
    </a>
  );
  const downloadButtons: ReactNode[] =
    os === "windows" ? [windows] : os === "mac" ? [mac] : os === "linux" ? [linux] : [windows, mac, linux];
  // The other builds stay one click away.
  const otherBuilds: ReactNode[] = [];
  if (os !== "windows" && os !== null) otherBuilds.push(<a key="windows" href={BRIDGE_WINDOWS_URL}>Windows</a>);
  if (os !== "mac" && os !== null) otherBuilds.push(<a key="mac" href={BRIDGE_MAC_URL}>macOS</a>);
  if (os !== "linux" && os !== null) otherBuilds.push(<a key="linux" href={BRIDGE_LINUX_URL}>Linux</a>);
  // The install script is the easier route on Linux, so Linux visitors (and
  // anyone we can't place) see it right under the button.
  const showLinuxCommand = os === "linux" || os === null;
  return (
    <section className="dl-product" aria-labelledby="bridge-title" data-reveal>
      <div className="dl-product-heading">
        <CardIcon path={ICON_BRIDGE} />
        <p className="land-kicker">Helper app</p>
        <h2 id="bridge-title">OpenMouse Bridge</h2>
        {launched && (
          /* The panel that appears once Bridge is running, in the same framed
             shot the landing page's bridge section uses. */
          <div className="dl-shot">
            <img
              src="/bridge-panel.png"
              alt="The OpenMouse Bridge tray panel: Ready, PRO X SUPERLIGHT 2c, default profile, 41% battery, and an Open control panel button"
              width={320}
              height={306}
              loading="lazy"
            />
          </div>
        )}
      </div>
      <div className="dl-product-details">
        <p>
          Runs in your system tray. Gets Razer mice working on Windows again, lets OpenMouse run in Firefox, and
          switches settings automatically when a game launches.
        </p>
        {downloads !== null && (
          <p className="dl-count">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v10.5M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
            </svg>
            <span className="dl-count-value">{downloads.toLocaleString()}</span>
            <span className="dl-count-label">{downloads === 1 ? "download" : "downloads"}</span>
          </p>
        )}
        {launched ? (
          <>
            <div className="dl-actions">
              {downloadButtons}
            </div>
            {showLinuxCommand && <LinuxInstallCommand command={BRIDGE_LINUX_INSTALL} />}
            <p className="dl-foot">
              {otherBuilds.length > 0 && (
                <>
                  <span>Also for</span>
                  {otherBuilds}
                  <span aria-hidden="true">·</span>
                </>
              )}
              <a href={BRIDGE_POST_URL}>Install guide</a>
              <span aria-hidden="true">·</span>
              <a href={BRIDGE_RELEASES_URL} target="_blank" rel="noreferrer">Release notes</a>
            </p>
            <details className="dl-install">
              <summary>Installing Bridge</summary>
              <div className="dl-install-body">
                <p>
                  Bridge is a small app you install and run. OpenMouse notices it on its own, so there's nothing to
                  pair and nothing to configure.
                </p>
                <ol className="land-steps">
                  <li className="land-step">
                    <div>
                      <h3>Download the installer</h3>
                      <p>
                        Use the button above. Every release ships a checksum if you want to check the download first.
                      </p>
                    </div>
                  </li>
                  <li className="land-step">
                    <div>
                      <h3>Run it</h3>
                      <p>
                        On Windows, open the installer and follow the prompts. On macOS, open the disk image and drag
                        OpenMouse Bridge into Applications. On Linux, make the AppImage executable and open it, or use
                        the install command, which also sets up mouse permissions.
                      </p>
                    </div>
                  </li>
                  <li className="land-step">
                    <div>
                      <h3>Open it once</h3>
                      <p>
                        An OpenMouse icon shows up in your system tray on Windows and Linux, or your menu bar on macOS.
                        Click it to open Bridge's panel.
                      </p>
                    </div>
                  </li>
                </ol>
                <p className="land-note">
                  Bridge isn't code-signed yet, so Windows and macOS will warn you the first time you open it. On macOS, right-click the app and choose Open.{" "}
                  <a href={BRIDGE_POST_URL}>Here's how to get past that.</a>
                </p>
              </div>
            </details>
          </>
        ) : (
          <div className="dl-actions">
            <span className="dl-btn dl-btn-disabled" aria-disabled="true">
              Available {formatLaunch(BRIDGE_LAUNCH)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

function Downloads(): ReactNode {
  const bridgeLaunched = useLaunched(BRIDGE_LAUNCH);
  const bridgeDownloads = useBridgeDownloads(bridgeLaunched);
  return (
    <main className="land-page dl-page">
      <header className="land-page-head dl-hero" data-reveal>
        <p className="land-kicker">Get OpenMouse</p>
        <h1 className="land-page-title">Download OpenMouse</h1>
        <p className="land-page-lead">
          OpenMouse runs in your browser, no install needed. You can also get the desktop app, or add Bridge
          for the things a browser can't do on its own.
        </p>
        <div className="land-page-actions">
          <a className="land-cta" href={APP_URL}>Open the app</a>
          {/* The install guide goes live with Bridge itself, so it only shows
              up once the release is out. */}
          {bridgeLaunched && <a className="land-cta-secondary" href={BRIDGE_POST_URL}>Install guide</a>}
        </div>
      </header>

      <div className="dl-options">
        <Divider seed={33} />
        <DesktopSection />

        <Divider seed={47} />
        <BridgeSection launched={bridgeLaunched} downloads={bridgeDownloads} />
      </div>
    </main>
  );
}

function DownloadPage(): ReactNode {
  const [locale, setLocale] = usePageLocale();
  useScrollReveal();
  return (
    <div className="land-shell land-shell--marketing dl-shell">
      <SiteNav locale={locale} onLocale={setLocale} />
      {/* Anchored to the page, not the centred column, so it stays in the corner at any width. */}
      <AsciiField className="dl-ascii" seed={7} cols={104} rows={40} origin={[1.02, -0.04]} reach={0.62} />
      <Downloads />
      <SiteFooter locale={locale} />
    </div>
  );
}

const downloadApp = document.querySelector<HTMLDivElement>("#app");

if (!downloadApp) {
  throw new Error("OpenMouse could not find the download page root.");
}

createRoot(downloadApp).render(<DownloadPage />);

registerServiceWorker();
mountOfflineBanner();
