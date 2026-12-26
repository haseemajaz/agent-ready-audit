// Registers Agent Ready Audit operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Both actions are read only: they inspect pasted sample HTML in this browser and
// change nothing outside the page report area.
import { App } from "./script.js";

/**
 * Describes the site operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.auditSampleHtmlAction());
    actions.register(SiteActions.getAuditStateAction());
  }

  /**
   * Describe the read action that audits sample HTML.
   *
   * :return: The action definition.
   */
  static auditSampleHtmlAction() {
    return {
      name: "audit_sample_html",
      description: "Audit sample page HTML for agent readiness: title, description, headings, schema, contact and policy signals, plus a fix list and Roman Urdu explanation. Call with no html to audit the sample the visitor pasted in the box on this page. Pass html only when the visitor gave page HTML in chat. Returns ok false with a reason when there is no sample yet. This never fetches a third party website.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          html: {
            type: "string",
            maxLength: 200000,
            description: "Optional page HTML to audit. Omit to use the pasted sample on this page.",
          },
        },
      },
      execute: (args) => App.page.runAudit(args?.html || ""),
    };
  }

  /**
   * Describe the read action that returns current page state.
   *
   * :return: The action definition.
   */
  static getAuditStateAction() {
    return {
      name: "get_audit_state",
      description: "Read the current page state: how much sample HTML is pasted, a short preview, and the last audit report if one ran. Call before answering about the current sample or report, and again in each turn that needs it, because the visitor can also use the page directly.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
