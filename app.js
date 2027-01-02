{
  const KEYS = { apps: "launchpad-applications-v1", tasks: "launchpad-tasks-v1" };
  const STARTERS = ["Polish your resume for one role", "Practice one DSA problem", "Reach out to an alumnus"];
  const $ = (id) => document.getElementById(id);
  const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text; // text only, so nothing typed in can run as code
    return node;
  };
  const localDay = (date = new Date()) =>
    [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
  const inDays = (days) => { const date = new Date(); date.setDate(date.getDate() + days); return localDay(date); };

  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
  let apps = Store.cleanApplications(read(KEYS.apps), newId);
  let tasks = Store.cleanTasks(read(KEYS.tasks), newId) ?? STARTERS.map((text) => ({ id: newId(), text, done: false }));
  let editing = null, undo = null, toastTimer;

  function change(update) {
    update();
    try {
      localStorage.setItem(KEYS.apps, JSON.stringify(apps));
      localStorage.setItem(KEYS.tasks, JSON.stringify(tasks));
    } catch { say("This browser blocks saving, so changes will be lost when you close the page."); }
    render();
  }

  function say(message, onUndo = null) {
    undo = onUndo;
    $("toast").firstElementChild.textContent = message;
    $("toast").lastElementChild.hidden = !onUndo;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $("toast").hidden = true; }, 7000);
  }

  function moveTo(id, status) {
    const app = apps.find((row) => row.id === id);
    if (!app || app.status === status) return;
    const before = app.status;
    change(() => { app.status = status; });
    say(`${app.company} moved to ${status}.`, () => change(() => { app.status = before; }));
  }

  // ---------- drawing ----------

  function ticket(app) {
    const item = make("li", "ticket"), open = make("button", "open");
    item.draggable = true;
    item.dataset.id = app.id;
    open.type = "button";
    open.append(make("strong", "", app.company), make("span", "", app.role));
    const when = Store.dueLabel(app.due, localDay());
    if (app.nextStep && when && app.status !== Store.CLOSED) open.append(make("span", `when${app.due < localDay() ? " late" : ""}`, when));
    open.addEventListener("click", () => openDialog(app));
    item.append(open);
    const next = Store.nextStage(app.status);
    if (next) {
      const button = make("button", "move", `Move to ${next}`);
      button.type = "button";
      button.setAttribute("aria-label", `Move ${app.company} to ${next}`);
      button.addEventListener("click", () => moveTo(app.id, next));
      item.append(button);
    }
    item.addEventListener("dragstart", (event) => { event.dataTransfer.setData("text/plain", app.id); item.classList.add("dragging"); });
    item.addEventListener("dragend", () => item.classList.remove("dragging"));
    return item;
  }

  function renderRoute() {
    const query = $("search").value, shown = apps.filter((app) => Store.matches(app, query)).sort((a, b) => b.created - a.created);
    $("stages").replaceChildren(...Store.STAGES.map((stage, i) => {
      const column = make("section", "stage"), head = make("header"), list = make("ul"), rows = shown.filter((app) => app.status === stage);
      column.style.setProperty("--i", i);
      column.dataset.stage = stage;
      column.setAttribute("aria-label", stage);
      head.append(make("h3", "", stage), make("b", "", rows.length));
      list.append(...rows.map(ticket));
      column.append(head, list);
      column.addEventListener("dragover", (event) => { event.preventDefault(); column.classList.add("over"); });
      column.addEventListener("dragleave", (event) => { if (!column.contains(event.relatedTarget)) column.classList.remove("over"); });
      column.addEventListener("drop", (event) => { event.preventDefault(); column.classList.remove("over"); moveTo(event.dataTransfer.getData("text/plain"), stage); });
      return column;
    }));
    const closed = shown.filter((app) => app.status === Store.CLOSED);
    $("closed").hidden = !closed.length;
    $("closed-count").textContent = closed.length;
    $("closed-list").replaceChildren(...closed.map(ticket));

    const note = $("none");
    note.hidden = shown.length > 0;
    if (!apps.length) {
      const sample = make("button", "", "Load sample data");
      sample.type = "button";
      sample.addEventListener("click", loadSample);
      note.replaceChildren("Nothing on the pad yet. Add a company you like, or ", sample, " to look around.");
    } else note.textContent = `No application matches “${query.trim()}”.`;
    drawArc();
  }

  // The dashed path runs through a marker above each column.
  function drawArc() {
    const svg = $("arc"), area = $("route").getBoundingClientRect(), columns = [...document.querySelectorAll(".stage")];
    if (getComputedStyle(svg).display === "none" || !columns.length) return;
    const points = columns.map((column) => { const box = column.getBoundingClientRect(); return [box.left - area.left + 22, box.top - area.top - 12]; });
    const shape = (tag, values) => { const node = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const key in values) node.setAttribute(key, values[key]); return node; };
    const line = points.slice(1).reduce((path, [x, y], i) => { const [a, b] = points[i], half = (a + x) / 2; return `${path}C${half} ${b} ${half} ${y} ${x} ${y}`; }, `M-10 ${points[0][1] + 14}L${points[0]}`);
    const [lastX, lastY] = points.at(-1);
    svg.replaceChildren(shape("path", { d: `${line}Q${lastX + 90} ${lastY - 4} ${area.width + 10} ${lastY - 44}` }),
      ...points.map(([cx, cy], i) => shape("circle", { cx, cy, r: 9, class: apps.some((app) => app.status === Store.STAGES[i]) ? "on" : "" })));
  }

  function renderNext() {
    const rows = Store.upNext(apps, 5), today = localDay();
    $("next-list").replaceChildren(...rows.map((app) => {
      const item = make("li"), button = make("button"), due = Store.dueLabel(app.due, today);
      button.type = "button";
      button.append(make("strong", "", app.nextStep), make("span", "", `${app.company}, ${app.role}`));
      if (due) button.append(make("em", app.due < today ? "late" : "", due));
      button.addEventListener("click", () => openDialog(app));
      item.append(button);
      return item;
    }));
    if (!rows.length) $("next-list").append(make("li", "", "Give an application a next step and it shows up here."));
  }

  function renderPrep() {
    $("tasks").replaceChildren(...tasks.map((task) => {
      const item = make("li"), label = make("label"), box = make("input"), remove = make("button", "", "×");
      box.type = "checkbox";
      box.checked = task.done;
      box.dataset.id = task.id;
      box.addEventListener("change", () => {
        change(() => { task.done = box.checked; });
        document.querySelector(`#tasks input[data-id="${CSS.escape(task.id)}"]`)?.focus();
      });
      label.append(box, make("span", "", task.text));
      remove.type = "button";
      remove.setAttribute("aria-label", `Delete task: ${task.text}`);
      remove.addEventListener("click", () => {
        const before = tasks;
        change(() => { tasks = tasks.filter((row) => row !== task); });
        say("Task deleted.", () => change(() => { tasks = before; }));
      });
      item.append(label, remove);
      return item;
    }));
    const done = tasks.filter((task) => task.done).length, share = tasks.length ? done / tasks.length : 0, height = share * 234;
    $("fuel").setAttribute("height", height);
    $("fuel").setAttribute("y", 446 - height);
    $("fuel-text").textContent = `${Math.round(share * 100)}%`;
    $("pad").classList.toggle("full", tasks.length > 0 && done === tasks.length);
    $("fuel-note").textContent = !tasks.length ? "Add prep tasks to fill the tank" : done === tasks.length ? "Tank full. Go for launch!" : `${done} of ${tasks.length} prep tasks done`;
  }

  function render() {
    renderRoute();
    renderNext();
    renderPrep();
    const { sent, further } = Store.progress(apps);
    $("further").textContent = sent ? `${further}/${sent}` : "0";
    $("further-note").textContent = sent ? "of the applications you sent reached an assessment, interview or offer." : "Send your first application to start counting.";
    const active = apps.filter((app) => app.status !== Store.CLOSED).length;
    $("countdown").textContent = active === 1 ? "1 application in flight" : `${active} applications in flight`;
    $("clear-sample").hidden = !apps.some((app) => app.sample);
  }

  // ---------- adding and editing ----------

  const form = $("form"), dialog = $("dialog");
  form.elements.status.append(...[...Store.STAGES, Store.CLOSED].map((stage) => new Option(stage)));

  function openDialog(app = null) {
    editing = app;
    form.reset();
    const values = app ?? { status: "Applied", date: localDay() };
    for (const name of ["company", "role", "status", "date", "nextStep", "due"]) form.elements[name].value = values[name] ?? "";
    $("dialog-title").textContent = app ? "Edit application" : "Add application";
    $("remove").hidden = !app;
    dialog.showModal();
    form.elements.company.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    for (const name of ["company", "role"]) {
      if (!values[name]) { form.elements[name].value = ""; form.elements[name].reportValidity(); return; }
    }
    const target = editing;
    dialog.close();
    change(() => {
      if (target) Object.assign(target, values);
      else apps.push({ id: newId(), created: Date.now(), ...values });
    });
  });
  $("cancel").addEventListener("click", () => dialog.close());
  $("remove").addEventListener("click", () => {
    const gone = editing, before = apps;
    dialog.close();
    change(() => { apps = apps.filter((app) => app !== gone); });
    say(`${gone.company} deleted.`, () => change(() => { apps = before; }));
  });

  function loadSample() {
    const rows = [
      ["Example Labs", "ML intern", "Wishlist", "Find someone who works there", 4], ["Sample Studio", "Web intern", "Wishlist", "", null],
      ["Demo Health", "Data analyst", "Applied", "Follow up by email", 1], ["Test Mart", "Python intern", "Applied", "", null], ["Mock Motors", "Backend intern", "Applied", "Check the portal", 6],
      ["Placeholder Pay", "Data science intern", "Assessment", "Finish the case study", 0], ["Sample Systems", "NLP intern", "Interview", "Revise SQL joins", 2],
      ["Example Air", "AI intern", "Offer", "Reply to the offer", 5], ["Demo Foods", "Analyst", "Rejected", "", null],
    ];
    change(() => {
      apps = rows.map(([company, role, status, nextStep, days], i) => ({
        id: newId(), company, role, status, nextStep, date: status === "Wishlist" ? "" : inDays(-i), due: days === null ? "" : inDays(days), created: Date.now() - i, sample: true,
      }));
    });
  }

  $("add").addEventListener("click", () => openDialog());
  $("search").addEventListener("input", renderRoute);
  $("task-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = $("task-input").value.trim();
    if (!text) return;
    $("task-input").value = "";
    change(() => { tasks.push({ id: newId(), text, done: false }); });
  });
  $("clear-sample").addEventListener("click", () => change(() => { apps = apps.filter((app) => !app.sample); }));
  $("toast").lastElementChild.addEventListener("click", () => { $("toast").hidden = true; undo?.(); });

  render();
  const resized = new ResizeObserver(drawArc);
  resized.observe($("route"));
  document.fonts?.ready.then(drawArc);
}
