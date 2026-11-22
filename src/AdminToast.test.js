import assert from "node:assert/strict";
import test from "node:test";
import { getAdminErrorMessage, runAdminOperation } from "./adminFeedback.js";

async function withAdminWindow(callback) {
  const previousWindow = globalThis.window;
  const previousCustomEvent = globalThis.CustomEvent;
  const events = [];
  globalThis.window = {
    location: { pathname: "/admin/team-members" },
    dispatchEvent(event) { events.push(event.detail); },
  };
  globalThis.CustomEvent = class {
    constructor(type, options) {
      this.type = type;
      this.detail = options.detail;
    }
  };
  try {
    await callback(events);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = previousCustomEvent;
  }
}

test("uses a useful administrator-facing message for Firebase permission failures", () => {
  assert.equal(getAdminErrorMessage({ code: "permission-denied" }), "You do not have permission to make this change.");
});

test("maps authentication failures without exposing account-existence details", () => {
  assert.equal(getAdminErrorMessage({ code: "auth/user-not-found" }), "The email or password is incorrect.");
});

test("provides the required fallback for errors without a useful message", () => {
  assert.equal(getAdminErrorMessage(null), "Something went wrong. Please try again.");
});

test("reports successful admin operations and always clears their loading state", async () => {
  await withAdminWindow(async (events) => {
    const result = await runAdminOperation("Saving changes…", async () => "saved", "Changes saved successfully.");
    assert.equal(result, "saved");
    assert.deepEqual(events.map((event) => event.phase), ["start", "result", "finish"]);
    assert.equal(events[1].type, "success");
  });
});

test("reports failures and clears the loading state in the finally path", async () => {
  await withAdminWindow(async (events) => {
    await assert.rejects(runAdminOperation("Saving changes…", async () => {
      throw { code: "permission-denied" };
    }));
    assert.deepEqual(events.map((event) => event.phase), ["start", "result", "finish"]);
    assert.equal(events[1].message, "You do not have permission to make this change.");
    assert.equal(events[1].type, "error");
  });
});
