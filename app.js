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
  let filter = null, editing = null, undo = null, toastTimer;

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

  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), use = document.createElementNS(svg.namespaceURI, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", `#i-${name}`);
    svg.append(use);
    return svg;
  }

  function action(label, className, run) {
    const button = make("button", className, label);
    button.type = "button";
    button.addEventListener("click", run);
    return button;
  }

  function finishStep(app) {
    const { nextStep, due } = app;
    change(() => { app.nextStep = app.due = ""; });
    say(`Done: ${nextStep}`, () => change(() => Object.assign(app, { nextStep, due })));
  }

  // The banner always shows the one thing to do now.
  function renderHero(app) {
    const fill = (lead, title, note, ...actions) => {
      $("hero-lead").textContent = lead;
      $("hero-title").textContent = title;
      $("hero-note").replaceChildren(...note);
      $("hero-actions").replaceChildren(...actions);
    };
    if (app) {
      const due = Store.dueLabel(app.due, localDay());
      fill(`${app.company}, ${app.role}`, app.nextStep, due ? [icon("clock"), due] : ["No date set"],
        action("Mark done", "solid", () => finishStep(app)), action("Open", "outline", () => openDialog(app)));
    } else if (!apps.length) {
      fill("Where do you want to work?", "Add your first application.", ["Follow it from wishlist to offer."],
        action("Add application", "solid", () => openDialog()), action("Load sample data", "outline", loadSample));
    } else {
      fill("Nothing is due.", "Plan your next step.", ["Open an application and add what to do next."],
        action("Add application", "solid", () => openDialog()));
    }
  }

  function renderStages() {
    $("stages").replaceChildren(...[...Store.STAGES, Store.CLOSED].map((stage) => {
      const tile = action("", "tile", () => { filter = filter === stage ? null : stage; render(); document.querySelector(`[data-stage="${stage}"]`).focus(); });
      tile.dataset.stage = stage;
      tile.setAttribute("aria-pressed", filter === stage);
      tile.append(icon(stage), make("span", "", stage), make("b", "", apps.filter((app) => app.status === stage).length));
      tile.addEventListener("dragover", (event) => { event.preventDefault(); tile.classList.add("over"); });
      tile.addEventListener("dragleave", () => tile.classList.remove("over"));
      tile.addEventListener("drop", (event) => { event.preventDefault(); tile.classList.remove("over"); moveTo(event.dataTransfer.getData("text/plain"), stage); });
      return tile;
    }));
  }

  function card(app) {
    const item = make("li", "card"), open = action("", "open", () => openDialog(app)), stage = make("span", "pill"), when = make("span", "when");
    const due = app.nextStep && app.status !== Store.CLOSED ? Store.dueLabel(app.due, localDay()) : "";
    item.draggable = true;
    stage.append(icon(app.status), app.status);
    open.append(make("strong", "", app.company), make("span", "role", app.role), stage);
    if (due) { when.append(icon("clock"), due); when.classList.toggle("late", app.due < localDay()); }
    const foot = make("div", "foot"), next = Store.nextStage(app.status);
    foot.append(when);
    if (next) {
      const button = action(next, "move", () => moveTo(app.id, next));
      button.setAttribute("aria-label", `Move ${app.company} to ${next}`);
      button.title = `Move to ${next}`;
      button.prepend("Move to ");
      foot.append(button);
    }
    item.append(open, foot);
    item.addEventListener("dragstart", (event) => { event.dataTransfer.setData("text/plain", app.id); item.classList.add("dragging"); });
    item.addEventListener("dragend", () => item.classList.remove("dragging"));
    return item;
  }

  function renderCards() {
    const query = $("search").value.trim();
    const shown = apps.filter((app) => Store.matches(app, query) && (filter ? app.status === filter : query || app.status !== Store.CLOSED)).sort((a, b) => b.created - a.created);
    $("apps-title").textContent = filter ?? "All applications";
    $("show-all").hidden = !filter;
    $("cards").replaceChildren(...shown.map(card));
    $("none").hidden = shown.length > 0;
    $("none").textContent = query ? `No application matches “${query}”.` : filter ? `Nothing in ${filter} yet.` : apps.length ? "No open applications." : "Your applications will show up here.";
  }

  function renderNext(rows) {
    const today = localDay();
    $("next-list").replaceChildren(...rows.map((app) => {
      const item = make("li"), button = action("", "", () => openDialog(app)), due = Store.dueLabel(app.due, today);
      button.append(make("strong", "", app.nextStep), make("span", "", app.company));
      if (due) button.append(make("em", app.due < today ? "late" : "", due));
      item.append(button);
      return item;
    }));
    if (!rows.length) $("next-list").append(make("li", "", "Nothing else is planned."));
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
    const done = tasks.filter((task) => task.done).length;
    $("prep-count").textContent = tasks.length ? `${done} of ${tasks.length} done` : "";
    $("prep-bar").firstElementChild.style.width = `${tasks.length ? (done / tasks.length) * 100 : 0}%`;
  }

  function render() {
    const [now, ...later] = Store.upNext(apps, 5);
    renderHero(now);
    renderStages();
    renderCards();
    renderNext(later);
    renderPrep();
    const { sent, further } = Store.progress(apps);
    $("score").textContent = sent ? `${further} of ${sent} applications you sent got past “Applied”.` : "";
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
  $("search").addEventListener("input", renderCards);
  $("show-all").addEventListener("click", () => { filter = null; render(); });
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
}
