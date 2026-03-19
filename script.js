const form = document.querySelector("#revision-form");
const feeValue = document.querySelector("#feeValue");
const feeNote = document.querySelector("#feeNote");
const roundsValue = document.querySelector("#roundsValue");
const roundsNote = document.querySelector("#roundsNote");
const overageValue = document.querySelector("#overageValue");
const overageNote = document.querySelector("#overageNote");
const includeList = document.querySelector("#includeList");
const clauseList = document.querySelector("#clauseList");
const summaryOutput = document.querySelector("#summaryOutput");
const copyButton = document.querySelector("#copyButton");

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const renderList = (target, items) => {
  target.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    target.appendChild(li);
  });
};

const updateRevisionWindow = () => {
  const clientName = document.querySelector("#clientName").value.trim() || "the client";
  const changeSummary =
    document.querySelector("#changeSummary").value.trim() ||
    "their requested revisions";
  const hours = Number(document.querySelector("#hours").value) || 1;
  const projectValue = Number(document.querySelector("#projectValue").value) || 0;
  const intensity = Number(document.querySelector("#intensity").value);
  const stakeholders = Number(document.querySelector("#stakeholders").value);
  const speed = Number(document.querySelector("#speed").value);
  const includeCopy = document.querySelector("#includeCopy").checked;
  const includeQa = document.querySelector("#includeQa").checked;
  const includeExtraStakeholder = document.querySelector("#includeExtraStakeholder").checked;

  const baseRate = Math.max(125, projectValue * 0.052);
  const copyFactor = includeCopy ? 1.08 : 1;
  const qaFactor = includeQa ? 1.08 : 1;
  const extraStakeholderFactor = includeExtraStakeholder ? 1.12 : 1;
  const subtotal =
    hours *
    baseRate *
    intensity *
    stakeholders *
    speed *
    copyFactor *
    qaFactor *
    extraStakeholderFactor;

  const feeFloor = Math.max(700, projectValue * 0.18);
  const revisionFee = Math.ceil(Math.max(subtotal, feeFloor) / 25) * 25;

  let rounds = "2 rounds";
  let roundsDetail = "Two rounds keeps change requests finite while still feeling collaborative.";

  if (intensity >= 1.3 || stakeholders >= 1.24) {
    rounds = "1 major round + 1 polish pass";
    roundsDetail = "Heavier revision loads need a stricter structure to avoid looping feedback.";
  } else if (includeExtraStakeholder) {
    rounds = "2 rounds + one consolidated stakeholder response";
    roundsDetail = "Reserve only one additional stakeholder pass instead of unlimited commentary.";
  }

  let overage = "New quote after cap";
  let overageDetail = "Once the included window is exhausted, new asks should trigger a fresh price.";

  if (speed >= 1.28) {
    overage = "Rush overage at premium rate";
    overageDetail = "Fast-turn revisions should remain billable after the initial window closes.";
  }

  const included = [
    `A paid revision window priced at ${money(revisionFee)} for up to ${hours} focused hours.`,
    `A delivery structure capped at ${rounds.toLowerCase()}.`,
    "A defined handoff point so the work exits revision mode instead of drifting indefinitely.",
  ];

  if (includeCopy) {
    included.push("One copy-polish pass for the approved sections inside the revision window.");
  }

  if (includeQa) {
    included.push("One QA review before final handoff so changes are checked before sign-off.");
  }

  if (includeExtraStakeholder) {
    included.push("One additional consolidated stakeholder response within the agreed cap.");
  }

  const clauses = [
    "Feedback must be consolidated into each revision round instead of arriving in separate scattered threads.",
    "Any new page, workflow, or feature request outside the listed changes becomes a separate quote.",
    "The revision fee covers only the defined window and does not create unlimited ongoing edits.",
  ];

  if (stakeholders >= 1.12) {
    clauses.push("One primary approver should collect comments before sending them over to prevent revision churn.");
  }

  if (speed >= 1.15) {
    clauses.push("Rush turnaround applies only to the agreed revision items and does not extend to newly introduced work.");
  }

  feeValue.textContent = money(revisionFee);
  feeNote.textContent = `${hours} revision hours at a protected base rate of ${money(baseRate)} before intensity and rush multipliers.`;
  roundsValue.textContent = rounds;
  roundsNote.textContent = roundsDetail;
  overageValue.textContent = overage;
  overageNote.textContent = overageDetail;

  renderList(includeList, included);
  renderList(clauseList, clauses);

  summaryOutput.value =
    `Client: ${clientName}\n` +
    `Revision scope: ${changeSummary}\n\n` +
    `Recommended revision fee: ${money(revisionFee)}\n` +
    `Included rounds: ${rounds}\n` +
    `Overage posture: ${overage}\n\n` +
    `Included:\n- ${included.join("\n- ")}\n\n` +
    `Boundary clauses:\n- ${clauses.join("\n- ")}\n\n` +
    `Suggested client note:\n` +
    `I would package these changes as a paid revision window rather than open-ended ongoing edits. ` +
    `That window would be priced at ${money(revisionFee)} and would include ${rounds.toLowerCase()}, the agreed revision scope, and a final handoff point. ` +
    `Anything beyond the included cap would move into ${overage.toLowerCase()}. ` +
    `Once approved, payment can be sent to 0xB3e9568A9cbB624403743340358c85CCce130893 and I will schedule the revision window immediately.`;
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateRevisionWindow();
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summaryOutput.value);
    copyButton.textContent = "Copied";
  } catch (error) {
    copyButton.textContent = "Copy manually";
  }

  window.setTimeout(() => {
    copyButton.textContent = "Copy note";
  }, 1800);
});

updateRevisionWindow();
