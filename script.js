// PROJECT: PHANTOM — interactive mystery engine
// Everything here is a fictional, client-side experience. No data leaves this browser.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const bootLines = [
  "Mounting recovered volumes...",
  "Verifying archive integrity...",
  "Rebuilding damaged index...",
  "WARNING: one record has no creation date.",
  "Connection established."
];

const files = {
  "case-001": {
    code: "CASE FILE / 001", status: "RECOVERED", category: "MISSING PERSONS REPORT",
    title: "The House at Blackwater",
    body: [
      "On the night of 14 February 1998, three residents of Blackwater Lane reported a light moving through the windows of the abandoned Vale residence. The house had been unoccupied for eleven years.",
      "Officers found the front door locked from the inside. Dust covered every surface except a single chair placed in the center of the dining room. There were no footprints in the snow outside.",
      "The incident report was signed by Director Elias Vale. The signature was later identified as a match to a document dated six years after his recorded death."
    ],
    clue: "CASE NOTE: The witness statements all mention a clock. None of the clocks in the house had hands."
  },
  "case-002": {
    code: "AUDIO LOG / 002", status: "CLASSIFIED", category: "AUDIO TRANSCRIPT — PARTIAL",
    title: "Room 14 Audio Log",
    body: [
      "Recovered from receiver 14-B. The receiver was disconnected from the building's power grid at the time of recording. The tape contains 43 seconds of low-frequency interference.",
      "TRANSCRIPT, 00:00:12 — [STATIC] ...you said the archive was empty.",
      "TRANSCRIPT, 00:00:26 — VOICE A: It was empty. Until you arrived.",
      "TRANSCRIPT, 00:00:39 — VOICE B: [UNINTELLIGIBLE] ...don't let it learn your name."
    ],
    clue: "AUDIO ANALYSIS: A second voice appears on the recording 4.2 seconds before the tape begins."
  },
  "case-003": {
    code: "INCIDENT / 003", status: "RECOVERED", category: "TEMPORAL ANOMALY",
    title: "The Seventh Minute",
    body: [
      "At 02:17 on 03 November, every clock in the north wing stopped simultaneously. Digital displays, mechanical clocks, wristwatches, and the master server clock all registered the same time.",
      "The interruption lasted exactly seven minutes. Staff members present during the event reported no unusual sensation. However, seven minutes of security footage were missing from every camera in the building.",
      "One clock continued to run: a pocket watch found in a sealed room. Its hands moved backward."
    ],
    clue: "MARGIN NOTE: The pocket watch was catalogued under the name of the person reading this file."
  },
  "case-004": {
    code: "PERSONNEL / 004", status: "CLASSIFIED", category: "PERSONNEL RECORD",
    title: "Director Elias Vale",
    body: [
      "VALE, ELIAS — Director, Directorate of Anomalous Records. Appointment: 1987. Last confirmed sighting: 1992. Official status: deceased.",
      "Vale authorized the creation of Project Phantom in a memo dated 09 September. No copy of the memo exists in the physical archive. A digital duplicate appeared on the system in 1998, six years after the project was reportedly terminated.",
      "Personnel photograph withheld by order of the Directorate."
    ],
    clue: "HANDWRITTEN ADDENDUM: If this file is open, then Vale was wrong. It did not forget."
  },
  "case-005": {
    code: "FIELD NOTES / 005", status: "RECOVERED", category: "EXPEDITION NOTES",
    title: "The Red Door",
    body: [
      "Field team entered the lower archive at 23:40. They reported a red door at the end of a corridor not present on the building plans.",
      "The door had no handle, hinges, or keyhole. A symbol was carved into the center: a circle interrupted by a single vertical line. Team lead ordered the symbol photographed.",
      "The camera roll contained twelve images. Eleven showed an empty corridor. The twelfth showed the team standing on the other side of the door."
    ],
    clue: "FIELD NOTE 08/12: The symbol is not a lock. It is an eye."
  },
  "case-009": {
    code: "UNKNOWN / 009", status: "CLASSIFIED", category: "UNINDEXED RECORD",
    title: "Project Phantom",
    body: [
      "This file was not present during the last archive inventory.",
      "It contains no author, no creation date, and no checksum. Its file size changes whenever it is opened.",
      "The only readable line in the original record is: <span class='redacted' tabindex='0' role='button' aria-label='Reveal redacted text'>THE SUBJECT HAS ARRIVED</span>",
      "A new line appeared beneath it a moment ago."
    ],
    clue: "SYSTEM NOTE: The archive did not invite you here. Something inside it did."
  }
};

const state = {
  sound: false,
  audioContext: null,
  currentFile: null,
  notes: [],
  commandHistory: [],
  historyIndex: 0,
  transmissionPlayed: false,
  unlocked: false,
  discovered: new Set(),
  booted: false
};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2800);
}

function tone(frequency = 440, duration = 0.06, type = "sine", volume = 0.025) {
  if (!state.sound) return;
  try {
    state.audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const ctx = state.audioContext;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (_) { /* Audio is optional; the experience works without it. */ }
}

async function bootSequence() {
  const log = $("#boot-log");
  const bar = $("#boot-progress-bar");
  for (let i = 0; i < bootLines.length; i++) {
    const p = document.createElement("p");
    p.textContent = bootLines[i];
    log.appendChild(p);
    bar.style.width = `${((i + 1) / bootLines.length) * 100}%`;
    tone(180 + i * 35, 0.04, "square", 0.012);
    await sleep(i === 3 ? 550 : 360);
  }
  await sleep(450);
  $("#boot-screen").classList.add("hidden");
  $("#app").classList.remove("hidden");
  state.booted = true;
  startClock();
  maybeFirstVisitToast();
}

function maybeFirstVisitToast() {
  if (!sessionStorage.getItem("phantom_seen")) {
    sessionStorage.setItem("phantom_seen", "1");
    setTimeout(() => toast("New record detected: UNKNOWN / 009"), 1000);
  }
}

function startClock() {
  const clock = $("#clock");
  const update = () => clock.textContent = new Date().toLocaleTimeString("en-GB", { hour12: false });
  update();
  setInterval(update, 1000);
}

function openFile(fileId) {
  const file = files[fileId];
  if (!file) return;
  state.currentFile = fileId;
  state.discovered.add(fileId);
  $("#modal-code").textContent = file.code;
  $("#modal-status").textContent = file.status;
  $("#modal-status").className = `file-status ${file.status === "RECOVERED" ? "recovered" : "classified"}`;
  $("#modal-category").textContent = file.category;
  $("#modal-title").textContent = file.title;
  $("#modal-body").innerHTML = file.body.map(paragraph => `<p>${paragraph}</p>`).join("");
  $("#modal-clue").classList.add("hidden");
  $("#modal-clue").textContent = "";
  $("#save-clue").innerHTML = 'ADD TO CASE NOTES <span>+</span>';
  $("#modal").classList.remove("hidden");
  document.body.classList.add("modal-open");
  tone(320, 0.07, "triangle");
  if (fileId === "case-009") {
    setTimeout(() => toast("The record has noticed you."), 650);
  }
  const redacted = $(".redacted", $("#modal-body"));
  if (redacted) {
    const reveal = () => {
      redacted.textContent = "THE SUBJECT HAS ARRIVED";
      redacted.classList.add("revealed");
      state.discovered.add("redaction");
      toast("Text recovered. The archive is watching.");
      tone(620, 0.1, "sine");
    };
    redacted.addEventListener("click", reveal);
    redacted.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") reveal();
    });
  }
}

function closeModal() {
  $("#modal").classList.add("hidden");
  document.body.classList.remove("modal-open");
  state.currentFile = null;
}

function saveCurrentClue() {
  if (!state.currentFile) return;
  const file = files[state.currentFile];
  if (!state.notes.includes(file.clue)) {
    state.notes.push(file.clue);
    $("#modal-clue").textContent = file.clue;
    $("#modal-clue").classList.remove("hidden");
    $("#save-clue").innerHTML = 'CLUE ADDED <span>✓</span>';
    toast("Clue saved to your local case notes.");
    tone(520, 0.08, "triangle");
  } else {
    $("#modal-clue").textContent = file.clue;
    $("#modal-clue").classList.remove("hidden");
    toast("This clue is already in your notes.");
  }
}

function filterFiles() {
  const term = $("#search-input").value.trim().toLowerCase();
  const activeFilter = $(".filter.active")?.dataset.filter || "all";
  let visible = 0;
  $$(".file-card").forEach(card => {
    const matchesText = !term || `${card.dataset.search} ${card.textContent}`.toLowerCase().includes(term);
    const matchesFilter = activeFilter === "all" || card.dataset.status === activeFilter;
    const show = matchesText && matchesFilter;
    card.classList.toggle("hidden", !show);
    if (show) visible++;
  });
  $("#no-results").classList.toggle("hidden", visible !== 0);
}

function addTerminalLine(text, className = "") {
  const p = document.createElement("p");
  if (className) p.className = className;
  p.textContent = text;
  $("#terminal-output").appendChild(p);
  $("#terminal-output").scrollTop = $("#terminal-output").scrollHeight;
}

function commandHelp() {
  addTerminalLine("AVAILABLE COMMANDS", "term-system");
  addTerminalLine("help                 list available commands");
  addTerminalLine("status               inspect archive status");
  addTerminalLine("whoami               identify current operator");
  addTerminalLine("ls                   list indexed records");
  addTerminalLine("open [001-005/009]   open a case file");
  addTerminalLine("notes                review clues you have saved");
  addTerminalLine("clear                clear terminal output");
  addTerminalLine("decrypt 009          attempt to decrypt unknown record");
  addTerminalLine("transmission         replay incoming transmission");
  addTerminalLine("hint                 request a very small hint");
  addTerminalLine("disconnect           return to the beginning");
}

function runCommand(raw) {
  const command = raw.trim();
  if (!command) return;
  addTerminalLine(`guest@phantom:~$ ${command}`, "term-system");
  state.commandHistory.push(command);
  state.historyIndex = state.commandHistory.length;
  const [verb, ...args] = command.toLowerCase().split(/\s+/);
  const argument = args.join(" ");

  switch (verb) {
    case "help":
    case "?":
      commandHelp();
      break;
    case "status":
      addTerminalLine("ARCHIVE: ONLINE", "term-success");
      addTerminalLine(`RECORDS: ${state.discovered.size}/6 accessed`);
      addTerminalLine(`CASE NOTES: ${state.notes.length} clue(s) saved`);
      addTerminalLine(`TRANSMISSION: ${state.transmissionPlayed ? "DECODED" : "UNPLAYED"}`);
      addTerminalLine("WARNING: system time may not be reliable.", "term-warning");
      break;
    case "whoami":
      addTerminalLine("OPERATOR: GUEST", "term-success");
      addTerminalLine("CLEARANCE: UNASSIGNED");
      addTerminalLine("SESSION AGE: UNKNOWN");
      addTerminalLine("IDENTITY MATCH: " + (state.unlocked ? "CONFIRMED" : "PENDING"));
      if (!state.unlocked) addTerminalLine("...there is another name on this session.", "term-warning");
      break;
    case "ls":
    case "dir":
      Object.values(files).forEach(file => addTerminalLine(`${file.code.padEnd(19)} ${file.title}`));
      break;
    case "open": {
      const id = argument.replace(/^case-/, "").replace(/^0+/, "") || "0";
      const fileId = id === "9" ? "case-009" : `case-${id.padStart(3, "0")}`;
      if (files[fileId]) {
        addTerminalLine(`Opening ${files[fileId].code}...`, "term-success");
        openFile(fileId);
      } else {
        addTerminalLine("Record not found. Try: open 001 or open 009", "term-error");
      }
      break;
    }
    case "notes":
      if (!state.notes.length) {
        addTerminalLine("No case notes saved. Open a file and select ADD TO CASE NOTES.", "term-muted");
      } else {
        addTerminalLine(`LOCAL CASE NOTES (${state.notes.length})`, "term-system");
        state.notes.forEach((note, index) => addTerminalLine(`${String(index + 1).padStart(2, "0")}. ${note}`));
      }
      break;
    case "clear":
      $("#terminal-output").innerHTML = "";
      break;
    case "decrypt":
      if (argument === "009" || argument === "case-009") {
        addTerminalLine("Attempting to decrypt record 009...", "term-muted");
        setTimeout(() => {
          addTerminalLine("FAILED: key not found.", "term-error");
          addTerminalLine("Suggested key: the phrase that appears in every incident report.", "term-warning");
          addTerminalLine("SYSTEM: stop looking at the screen behind you.", "term-system");
          toast("The terminal returned an unexpected response.");
        }, 350);
      } else {
        addTerminalLine("Usage: decrypt 009", "term-error");
      }
      break;
    case "transmission":
      addTerminalLine("Routing to incoming transmission...", "term-muted");
      $("#transmission-button").click();
      break;
    case "hint":
      if (!state.discovered.has("case-009")) {
        addTerminalLine("HINT: The newest file is not the first file you should trust.", "term-system");
      } else if (!state.discovered.has("redaction")) {
        addTerminalLine("HINT: Some text is hidden in plain sight. Try clicking it.", "term-system");
      } else if (!state.transmissionPlayed) {
        addTerminalLine("HINT: Listen to what the signal says about the archive.", "term-system");
      } else {
        addTerminalLine("HINT: The access phrase is hiding in a warning.", "term-system");
      }
      break;
    case "disconnect":
      addTerminalLine("Connection terminated. Refresh the page to begin again.", "term-warning");
      break;
    default:
      addTerminalLine(`'${command}' is not recognized as a command. Type help.`, "term-error");
  }
  tone(250, 0.035, "square", 0.012);
}

function playTransmission() {
  const message = $("#transmission-message");
  state.transmissionPlayed = true;
  message.classList.remove("hidden");
  message.innerHTML = "";
  const lines = [
    "SIGNAL DECODED // SOURCE UNKNOWN",
    "VOICE: If you can hear this, the archive has opened.",
    "VOICE: Do not trust the timestamps. They were changed to protect the order of events.",
    "VOICE: The phrase is in the warning. The warning is in the beginning.",
    "VOICE: Whatever you do... don't let it learn your name."
  ];
  lines.forEach((line, index) => {
    const p = document.createElement("p");
    p.textContent = line;
    message.appendChild(p);
    p.style.animationDelay = `${index * 0.3}s`;
  });
  $("#transmission-button").innerHTML = 'TRANSMISSION DECODED <span>✓</span>';
  $("#transmission-button").disabled = true;
  $("#transmission-button").style.opacity = ".65";
  toast("Transmission decoded. A new clue is available.");
  tone(140, 0.25, "sawtooth", 0.015);
  state.discovered.add("transmission");
}

function unlockSecret() {
  const input = $("#secret-input");
  const phrase = input.value.trim().toLowerCase().replace(/[.!?]+$/, "");
  const feedback = $("#secret-feedback");
  const reveal = $("#secret-reveal");
  // The answer is discoverable through the in-world warnings and clues.
  const accepted = ["the archive remembers", "archive remembers", "remember"];
  if (accepted.includes(phrase)) {
    state.unlocked = true;
    feedback.textContent = "CLEARANCE ACCEPTED // WELCOME BACK, OPERATOR.";
    feedback.style.color = "#9cb88a";
    reveal.classList.remove("hidden");
    reveal.innerHTML = "<strong>PROTOCOL OMEGA — DECLASSIFIED</strong><br><br>Clearance accepted. The final record is being reconstructed…";
    toast("Secret protocol unlocked. Final record recovered.");
    tone(720, 0.2, "sine");
    state.discovered.add("secret");
    showFinalEnding();
  } else {
    feedback.textContent = "ACCESS DENIED. HINT: THE TICKER HAS BEEN REPEATING THE ANSWER.";
    feedback.style.color = "#d66c73";
    reveal.classList.add("hidden");
    tone(110, 0.12, "square", 0.018);
  }
}


function showFinalEnding() {
  // Replace any prior ending overlay so the finale can be replayed safely.
  $("#phantom-ending")?.remove();
  const openedCases = [...state.discovered].filter(item => /^case-/.test(item)).length;
  const overlay = document.createElement("section");
  overlay.id = "phantom-ending";
  overlay.className = "phantom-ending";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "ending-title");
  overlay.innerHTML = `
    <div class="ending-grain" aria-hidden="true"></div>
    <div class="ending-frame">
      <div class="ending-topline"><span>PHANTOM_OS // RECOVERY MODE</span><span>RECORD 009 — FINAL</span></div>
      <div class="ending-signal"><span></span> SIGNAL FOUND <span></span></div>
      <p class="ending-kicker">PROTOCOL OMEGA / DECLASSIFIED</p>
      <h2 id="ending-title">YOU WERE NEVER<br>THE INVESTIGATOR.</h2>
      <p class="ending-subtitle">YOU WERE THE EVIDENCE.</p>
      <div class="ending-rule"></div>
      <p class="ending-copy">The archive has finished assembling the file it could not write before you arrived.</p>
      <div class="ending-redacted"><span>ORIGINAL RECORD</span><strong>IDENTITY: <i>REDACTED</i></strong><strong>ROLE: <i>SUBJECT 009</i></strong><strong>STATUS: <i>ACTIVE WITNESS</i></strong></div>
      <button type="button" class="primary-button ending-continue" id="ending-continue">RESTORE ORIGINAL RECORD <span>↗</span></button>
      <div class="ending-reveal hidden" id="ending-reveal">
        <p class="ending-kicker">RECOVERED TRANSMISSION // SOURCE: UNRESOLVED</p>
        <blockquote>“If you can hear this, you have reached the end. I know what you’re going to ask: who sent the warning?”</blockquote>
        <p>The voice in the transmission wasn't Director Vale. It wasn't a missing agent.</p>
        <p><strong>It was the last operator.</strong> The person who reached this screen in the previous cycle—and left the warning that would guide the next one here.</p>
        <p>Every investigator finds the phrase. Every investigator unlocks this file. Every investigator becomes the voice that warns the next.</p>
        <p class="ending-twist">THE ARCHIVE DOESN'T REMEMBER THE PAST.<br><span>IT REMEMBERS WHAT HAPPENS NEXT.</span></p>
        <div class="ending-stats">
          <div><span>RECORDS OPENED</span><strong>${openedCases} / 6</strong></div>
          <div><span>CLUES PRESERVED</span><strong>${state.notes.length}</strong></div>
          <div><span>TRANSMISSION</span><strong>${state.transmissionPlayed ? "DECODED" : "UNHEARD"}</strong></div>
        </div>
        <p class="ending-lastline">FINAL SYSTEM NOTE: A new warning has been added to the beginning of the archive.</p>
        <div class="ending-actions"><button type="button" class="primary-button" id="ending-close">SEAL THE ARCHIVE <span>×</span></button><button type="button" class="text-button" id="ending-replay">READ THE REVEAL AGAIN <span>↻</span></button></div>
      </div>
      <div class="ending-footer"><span>THIS RECORD WILL NOT APPEAR IN SEARCH.</span><span>DO NOT TRUST THE TIMESTAMPS.</span></div>
    </div>`;
  document.body.appendChild(overlay);
  document.body.classList.add("ending-open");
  requestAnimationFrame(() => overlay.classList.add("is-visible"));
  $("#ending-continue", overlay).addEventListener("click", () => {
    $("#ending-reveal", overlay).classList.remove("hidden");
    $("#ending-continue", overlay).classList.add("hidden");
    overlay.classList.add("ending-revealed");
    tone(180, 0.25, "sawtooth", 0.015);
    $("#ending-reveal", overlay).scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("#ending-close", overlay).addEventListener("click", () => {
    overlay.classList.remove("is-visible");
    document.body.classList.remove("ending-open");
    setTimeout(() => overlay.remove(), 350);
    toast("Archive sealed. The next cycle is waiting.");
  });
  $("#ending-replay", overlay).addEventListener("click", () => {
    $("#ending-reveal", overlay).classList.add("hidden");
    $("#ending-continue", overlay).classList.remove("hidden");
    overlay.classList.remove("ending-revealed");
    overlay.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function resetExperience() {
  state.notes = [];
  state.commandHistory = [];
  state.historyIndex = 0;
  state.transmissionPlayed = false;
  state.unlocked = false;
  state.discovered = new Set();
  $("#transmission-message").classList.add("hidden");
  $("#transmission-message").innerHTML = "";
  $("#transmission-button").disabled = false;
  $("#transmission-button").style.opacity = "";
  $("#transmission-button").innerHTML = 'DECODE TRANSMISSION <span>↗</span>';
  $("#secret-input").value = "";
  $("#secret-feedback").textContent = "HINT: THE ARCHIVE HAS ALREADY TOLD YOU WHERE TO LOOK.";
  $("#secret-feedback").style.color = "";
  $("#secret-reveal").classList.add("hidden");
  $("#terminal-output").innerHTML = '<p class="term-muted">PHANTOM OS [Version 0.9.7]</p><p class="term-muted">Type <b>help</b> to list available commands.</p><p class="term-warning">WARNING: This interface is a fictional simulation.</p>';
  closeModal();
  toast("Experience reset. The archive is waiting.");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupEvents() {
  $("#enter-archive").addEventListener("click", () => {
    $("#archive").scrollIntoView({ behavior: "smooth" });
    tone(420, 0.06);
  });
  $("#open-transmission").addEventListener("click", () => {
    $(".transmission-section").scrollIntoView({ behavior: "smooth" });
    tone(350, 0.06);
  });
  $("#sound-toggle").addEventListener("click", () => {
    state.sound = !state.sound;
    $("#sound-label").textContent = state.sound ? "SOUND ON" : "SOUND OFF";
    $("#sound-toggle").style.color = state.sound ? "var(--red-bright)" : "";
    if (state.sound) tone(500, 0.1);
    toast(state.sound ? "Interface sounds enabled." : "Interface sounds disabled.");
  });
  $$(".file-card").forEach(card => card.addEventListener("click", () => openFile(card.dataset.file)));
  $$(".filter").forEach(button => button.addEventListener("click", () => {
    $$(".filter").forEach(item => item.classList.toggle("active", item === button));
    filterFiles();
  }));
  $("#search-input").addEventListener("input", filterFiles);
  $("#modal-close").addEventListener("click", closeModal);
  $$("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
  $("#save-clue").addEventListener("click", saveCurrentClue);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $("#search-input").focus();
    }
  });
  $("#terminal-form").addEventListener("submit", event => {
    event.preventDefault();
    const input = $("#terminal-input");
    runCommand(input.value);
    input.value = "";
  });
  $$(".command-hints button").forEach(button => button.addEventListener("click", () => {
    $("#terminal-input").value = button.dataset.command;
    $("#terminal-form").requestSubmit();
    $("#terminal-input").focus();
  }));
  $("#transmission-button").addEventListener("click", playTransmission);
  $("#secret-submit").addEventListener("click", unlockSecret);
  $("#secret-input").addEventListener("keydown", event => {
    if (event.key === "Enter") unlockSecret();
  });
  $("#reset-experience").addEventListener("click", resetExperience);
}

setupEvents();
bootSequence();
