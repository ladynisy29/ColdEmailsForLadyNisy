const form = document.getElementById("email-form");
const outputList = document.getElementById("output-list");
const statusEl = document.getElementById("status");
const generateBtn = document.getElementById("generate-btn");

function getFormData(formElement) {
  const formData = new FormData(formElement);
  return Object.fromEntries(formData.entries());
}

async function generateEmail(payload) {
  const response = await fetch("/api/generate-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to generate email.");
  }

  if (!Array.isArray(data.emails)) {
    throw new Error("Unexpected API response format.");
  }

  return data.emails;
}

function setEmptyState(message) {
  outputList.innerHTML = `<p class="empty-state">${message}</p>`;
}

function renderVariants(emails) {
  if (!emails.length) {
    setEmptyState("No variants were generated.");
    return;
  }

  outputList.innerHTML = "";

  emails.forEach((email, index) => {
    const card = document.createElement("article");
    card.className = "email-card";

    const header = document.createElement("div");
    header.className = "email-card-header";

    const title = document.createElement("h3");
    title.textContent = `Variant ${index + 1}`;

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "variant-copy-btn";
    copyButton.textContent = "Copy";
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        statusEl.textContent = `Variant ${index + 1} copied to clipboard.`;
      } catch (_err) {
        statusEl.textContent = "Could not copy automatically. Please copy manually.";
      }
    });

    const body = document.createElement("pre");
    body.textContent = email;

    header.appendChild(title);
    header.appendChild(copyButton);
    card.appendChild(header);
    card.appendChild(body);
    outputList.appendChild(card);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = getFormData(form);

  generateBtn.disabled = true;
  generateBtn.textContent = "Generating...";
  statusEl.textContent = "Working on your email variants...";

  try {
    const emails = await generateEmail(payload);
    renderVariants(emails);
    statusEl.textContent = `Done. Generated ${emails.length} variant(s).`;
  } catch (error) {
    setEmptyState("Could not generate email variants.");
    statusEl.textContent = error.message;
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "Generate Email";
  }
});
