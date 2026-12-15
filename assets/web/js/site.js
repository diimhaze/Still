const downloads = {
  windows: { copy: "Windows detected. The 64-bit build is ready.", asset: "Still.exe", label: "Download for Windows" },
  linux: { copy: "Linux detected. The x86_64 binary is ready.", asset: "Still-linux-x64", label: "Download for Linux" },
  macIntel: { copy: "Intel Mac detected. This build is for x86_64 processors.", asset: "Still-macos-x64.app.zip", label: "Download for Intel Mac" },
  macArm: { copy: "Apple silicon Mac detected. This build is for ARM64 processors.", asset: "Still-macos-arm64.app.zip", label: "Download for Apple silicon" },
  macUnknown: { copy: "Mac detected. Choose Intel or Apple silicon from the downloads below.", asset: "", label: "Choose a Mac download" }
};
const primary = document.getElementById("primary-download");
const deviceCopy = document.getElementById("device-copy");
const status = document.getElementById("release-status");
const releaseURL = "https://github.com/diimhaze/Still/releases/latest/download/";
const releasesPage = "https://github.com/diimhaze/Still/releases";
// Downloads the latest release lacks (Mac builds can be attached after it is published):
// those link to the releases page, where the previous version still has them, not to a 404.
let missing = new Set();
const assetURL = (asset) => missing.has(asset) ? releasesPage : releaseURL + asset;

function selectBuild(build) {
  deviceCopy.textContent = build.copy;
  primary.textContent = build.label;
  primary.href = build.asset ? assetURL(build.asset) : "#downloads";
  primary.setAttribute("aria-label", build.label);
}

async function detectDevice() {
  const ua = navigator.userAgent.toLowerCase();
  const platform = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();
  if (/android|iphone|ipad|ipod|mobile/.test(ua) || /ipad|iphone|ios/.test(platform) || platform.includes("mac") && navigator.maxTouchPoints > 1) {
    deviceCopy.textContent = "still runs on Windows, macOS, and Linux computers. Choose a desktop download below.";
    primary.href = "#downloads";
    primary.textContent = "Choose a desktop download";
    return;
  }
  if (platform.includes("win") || ua.includes("windows")) return selectBuild(downloads.windows);
  if (platform.includes("linux") || ua.includes("linux")) return selectBuild(downloads.linux);
  if (platform.includes("mac") || ua.includes("macintosh")) {
    try {
      const hints = await navigator.userAgentData.getHighEntropyValues(["architecture"]);
      if (hints.architecture === "arm") return selectBuild(downloads.macArm);
      if (hints.architecture === "x86") return selectBuild(downloads.macIntel);
    } catch (_) {}
    return selectBuild(downloads.macUnknown);
  }
  deviceCopy.textContent = "Your device could not be identified. All available installers are listed below.";
  primary.href = "#downloads";
  primary.textContent = "View downloads";
}

async function loadRelease() {
  try {
    const response = await fetch("https://api.github.com/repos/diimhaze/Still/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error("release unavailable");
    const release = await response.json();
    status.textContent = `${release.tag_name} is the latest release.`;
    const have = new Set(release.assets.map((a) => a.name));
    const links = [...document.querySelectorAll("a[data-asset]")];
    missing = new Set(links.map((a) => a.dataset.asset).filter((name) => !have.has(name)));
    for (const link of links) link.href = assetURL(link.dataset.asset);
    if (primary.href.startsWith(releaseURL)) primary.href = assetURL(primary.href.slice(releaseURL.length));
  } catch (_) {
    status.textContent = "Release details are temporarily unavailable. Downloads remain available from GitHub.";
  }
}

const interactiveType = [...document.querySelectorAll(".hero-center h1, .hero-center .lead, .section-heading h2, .step h3")];
const textMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let pointerX = -10000;
let pointerY = -10000;
let textFrame = 0;

function clearTextMotion() {
  for (const text of interactiveType) {
    for (const property of ["--type-x", "--type-y", "--type-rx", "--type-ry", "--type-glow-size", "--type-glow-alpha"]) text.style.removeProperty(property);
  }
}

function updateTextMotion(event) {
  if (Number.isFinite(event?.clientX)) {
    pointerX = event.clientX;
    pointerY = event.clientY;
  }
  if (textMotion.matches || textFrame) return;
  textFrame = requestAnimationFrame(() => {
    textFrame = 0;
    if (textMotion.matches) return;
    for (const text of interactiveType) {
      const bounds = text.getBoundingClientRect();
      const x = (pointerX - bounds.left - bounds.width / 2) / (bounds.width * .8);
      const y = (pointerY - bounds.top - bounds.height / 2) / (bounds.height * 1.1);
      const pull = Math.max(0, 1 - Math.hypot(x, y));
      text.style.setProperty("--type-x", `${(x * pull * 12).toFixed(2)}px`);
      text.style.setProperty("--type-y", `${(y * pull * 8).toFixed(2)}px`);
      text.style.setProperty("--type-rx", `${(-y * pull * 3).toFixed(2)}deg`);
      text.style.setProperty("--type-ry", `${(x * pull * 3).toFixed(2)}deg`);
      text.style.setProperty("--type-glow-size", `${(pull * 22).toFixed(2)}px`);
      text.style.setProperty("--type-glow-alpha", (pull * .55).toFixed(2));
    }
  });
}

for (const text of interactiveType) text.classList.add("interactive-type");
window.addEventListener("mousemove", updateTextMotion, { passive: true });
window.addEventListener("scroll", updateTextMotion, { passive: true });
const resetTextMotion = event => event.matches ? clearTextMotion() : updateTextMotion();
if (textMotion.addEventListener) textMotion.addEventListener("change", resetTextMotion);
else textMotion.addListener?.(resetTextMotion);

const siteHeader = document.querySelector(".site-header");
function updateSiteHeader() {
  const compact = siteHeader.classList.contains("is-forward");
  siteHeader.classList.toggle("is-forward", window.scrollY > (compact ? 8 : 20));
}
updateSiteHeader();
window.addEventListener("scroll", updateSiteHeader, { passive: true });

const tabs = [...document.querySelectorAll(".mac-tab")];
function selectTab(tab) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  }
}
for (const tab of tabs) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
}

detectDevice();
loadRelease();
