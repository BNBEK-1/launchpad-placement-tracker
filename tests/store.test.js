const test = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../store.js");

const id = () => "new";
const app = (values) => ({ id: "1", company: "Acme", role: "Intern", status: "Applied", date: "", nextStep: "", due: "", created: 1, ...values });

test("applications saved by the first version still load", () => {
  const old = { id: "a", company: "Acme", role: "Dev", status: "Interview", date: "2026-12-01", nextStep: "Call", created: 5 };
  assert.deepEqual(Store.cleanApplications([old], id), [{ ...old, due: "" }]);
});

test("broken saved data never stops the page", () => {
  for (const saved of [null, { a: 1 }, "text", [null, 5, {}, { company: "  " }]]) assert.deepEqual(Store.cleanApplications(saved, id), []);
  assert.equal(Store.cleanApplications([{ company: "A", status: "Nope", date: "soon" }], id)[0].status, "Wishlist");
  assert.equal(Store.cleanTasks({ a: 1 }, id), null);
  assert.deepEqual(Store.cleanTasks([], id), []);
});

test("stages move one step and stop at the end", () => {
  assert.equal(Store.nextStage("Wishlist"), "Applied");
  assert.equal(Store.nextStage("Interview"), "Offer");
  assert.equal(Store.nextStage("Offer"), null);
  assert.equal(Store.nextStage("Rejected"), null);
});

test("next steps come soonest first, without rejected ones", () => {
  const rows = [app({ id: "later", nextStep: "b", due: "2027-02-01" }), app({ id: "none", nextStep: "c" }), app({ id: "soon", nextStep: "a", due: "2027-01-02" }),
    app({ id: "out", nextStep: "d", due: "2027-01-01", status: "Rejected" }), app({ id: "blank" })];
  assert.deepEqual(Store.upNext(rows, 5).map((row) => row.id), ["soon", "later", "none"]);
});

test("due dates read naturally across a month end", () => {
  const today = "2027-01-31";
  const cases = { "2027-01-29": "2 days late", "2027-01-30": "1 day late", "2027-01-31": "Today", "2027-02-01": "Tomorrow", "2027-02-03": "In 3 days", "": "" };
  for (const [due, label] of Object.entries(cases)) assert.equal(Store.dueLabel(due, today), label);
});

test("progress counts only applications that were sent", () => {
  const rows = ["Wishlist", "Applied", "Rejected", "Assessment", "Offer"].map((status) => app({ status }));
  assert.deepEqual(Store.progress(rows), { sent: 4, further: 2 });
});
