// Page object for Agent Ready Audit. The manual UI, site.js and site-actions.js
// all use this one module, so the assistant and the page share the same state.
import { runLocalAudit } from "./audit/agents.js";

const COMPLETE_SAMPLE = "<!doctype html><html><head><title>Example Bakery Lahore</title>"
  + "<meta name=\"description\" content=\"Fresh bread and cakes in Lahore\">"
  + "<script type=\"application/ld+json\">{\"@type\":\"Bakery\"}</scr" + "ipt></head>"
  + "<body><h1>Example Bakery</h1><p>Contact us, privacy policy, opening hours.</p></body></html>";
const WEAK_SAMPLE = "<html><body><p>Welcome</p></body></html>";

/**
 * Holds the page state: the pasted sample HTML and the last audit report.
 */
export class App {
  static page = {
    html: "",
    lastReport: null,
    version: 0,

    /**
     * Return a fresh copy of the page state for the assistant.
     *
     * :return: Sample HTML length and preview, whether a report exists, and the version.
     */
    getState() {
      return {
        sampleHtmlLength: App.page.html.length,
        sampleHtmlPreview: App.page.html.slice(0, 500),
        hasReport: App.page.lastReport !== null,
        lastReport: App.page.lastReport,
        version: App.page.version,
      };
    },

    /**
     * Store new sample HTML from the page or a sample button.
     *
     * :param html: The sample page HTML text.
     * :return: The updated state summary.
     */
    setHtml(html) {
      App.page.html = String(html || "");
      App.page.version += 1;
      App.page.render();
      return App.page.getState();
    },

    /**
     * Run the local audit on given HTML, or on the pasted sample when none is given.
     *
     * :param html: Optional HTML text. Empty means use the pasted sample.
     * :return: The audit report, or ok false with a reason when there is nothing to audit.
     */
    runAudit(html) {
      const source = html && String(html).trim() ? String(html) : App.page.html;
      if (!source || !source.trim()) {
        return { ok: false, reason: "No sample HTML yet. Paste page HTML in the box on this page, or load a sample, then ask again." };
      }
      App.page.html = source;
      App.page.lastReport = runLocalAudit(source);
      App.page.version += 1;
      App.page.render();
      return { ok: true, report: App.page.lastReport, version: App.page.version };
    },

    /**
     * Load one built-in sample into the page.
     *
     * :param kind: "complete" or "weak".
     * :return: The updated state summary.
     */
    loadSample(kind) {
      return App.page.setHtml(kind === "weak" ? WEAK_SAMPLE : COMPLETE_SAMPLE);
    },

    /**
     * Reflect state into the page controls when running in a browser.
     */
    render() {
      if (typeof document === "undefined") return;
      const box = document.getElementById("html");
      if (box && box.value !== App.page.html) box.value = App.page.html;
      const out = document.getElementById("out");
      if (out) {
        out.textContent = App.page.lastReport
          ? JSON.stringify(App.page.lastReport, null, 2)
          : "No report yet.";
      }
    },
  };
}

// Wire the manual controls in a browser. Node tests import this file safely.
if (typeof document !== "undefined") {
  const box = document.getElementById("html");
  if (box) box.addEventListener("input", () => { App.page.html = box.value; App.page.version += 1; });
  document.getElementById("sample")?.addEventListener("click", () => App.page.loadSample("complete"));
  document.getElementById("weak")?.addEventListener("click", () => App.page.loadSample("weak"));
  document.getElementById("run")?.addEventListener("click", () => {
    if (box) App.page.html = box.value;
    App.page.runAudit("");
  });
}
