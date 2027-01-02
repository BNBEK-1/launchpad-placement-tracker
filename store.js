// Data rules without any page code, so Node can test them.
{
  const STAGES = ["Wishlist", "Applied", "Assessment", "Interview", "Offer"];
  const CLOSED = "Rejected";
  const text = (value, limit) => (typeof value === "string" ? value.trim().slice(0, limit) : "");
  const day = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(value ?? "") ? value : "");

  // Saved data may be old, edited by hand or broken. Keep what is usable and fill in the rest.
  function cleanApplications(saved, newId) {
    if (!Array.isArray(saved)) return [];
    return saved.filter((row) => row && typeof row === "object" && text(row.company, 60)).map((row) => ({
      id: text(row.id, 80) || newId(),
      company: text(row.company, 60),
      role: text(row.role, 70),
      status: [...STAGES, CLOSED].includes(row.status) ? row.status : "Wishlist",
      date: day(row.date),
      nextStep: text(row.nextStep, 90),
      due: day(row.due),
      created: Number.isFinite(row.created) ? row.created : 0,
      ...(row.sample ? { sample: true } : {}),
    }));
  }

  function cleanTasks(saved, newId) {
    if (!Array.isArray(saved)) return null; // never saved, so the starter tasks apply
    return saved.filter((row) => row && typeof row === "object" && text(row.text, 90))
      .map((row) => ({ id: text(row.id, 80) || newId(), text: text(row.text, 90), done: row.done === true }));
  }

  const nextStage = (status) => STAGES[STAGES.indexOf(status) + 1] && status !== CLOSED ? STAGES[STAGES.indexOf(status) + 1] : null;
  const matches = (app, query) => `${app.company} ${app.role} ${app.nextStep}`.toLowerCase().includes(query.trim().toLowerCase());

  // Steps with a date come first, soonest on top. Finished applications have no next step to chase.
  function upNext(apps, limit) {
    return apps.filter((app) => app.nextStep && app.status !== CLOSED)
      .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999") || b.created - a.created).slice(0, limit);
  }

  function daysUntil(due, today) {
    return Math.round((Date.parse(`${due}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  }

  function dueLabel(due, today) {
    if (!due) return "";
    const days = daysUntil(due, today);
    if (days < 0) return days === -1 ? "1 day late" : `${-days} days late`;
    return days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
  }

  function progress(apps) {
    const sent = apps.filter((app) => app.status !== "Wishlist");
    return { sent: sent.length, further: sent.filter((app) => STAGES.indexOf(app.status) > 1).length };
  }

  const api = { STAGES, CLOSED, cleanApplications, cleanTasks, nextStage, matches, upNext, dueLabel, progress };
  if (typeof module === "object") module.exports = api;
  else globalThis.Store = api;
}
