
/*
 * PROJECTHEIS — Website interactions and contribution form
 * Replace the contents of app.js with this complete file.
 * Real M-PESA STK Push requires a deployed Cloudflare Worker.
 */
"use strict";

const PROJECTHEIS = {
  eventDate: "2027-02-27",
  fundraisingGoal: 20000,
  minimumContribution: 10,

  ticketUrl: "https://ticketblaze.co.ke/events/heismuturi",
  spotifyUrl: "https://open.spotify.com/album/6h4hoKcZPJRUAJ2jpAOIVa?si=uGX8PJO9SYOy44c3IG2L6g",
  appleMusicUrl: "https://music.apple.com/us/album/mziki/6838613625",

  contactEmail: "heismuturimanagement@gmail.com",
  contactPhone: "0714387083",

  mpesa: {
    paybill: "400200",
    accountNumber: "01103247541001",
    accountName: "Joseph Muturi"
  },

  pochi: {
    phone: "0714387083",
    accountName: "Kellen Muturi"
  },

  // Replace with your deployed Cloudflare Worker URL.
  // Example: https://projectheis-mpesa.YOUR-SUBDOMAIN.workers.dev
  WORKER_URL: "https://REPLACE-WITH-YOUR-WORKER.workers.dev"
};

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  Array.from(parent.querySelectorAll(selector));

function formatKES(amount) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0
  }).format(amount);
}

function showMessage(element, message, type = "info") {
  if (!element) return;

  element.textContent = message;
  element.className = "status-message";

  if (type === "success") {
    element.classList.add("success");
  }

  if (type === "error") {
    element.classList.add("error");
  }

  element.hidden = false;
}

function getStatusElement(form) {
  let status = $("#formStatus", form);

  if (!status) {
    status = document.createElement("p");
    status.id = "formStatus";
    status.className = "status-message";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.hidden = true;
    form.appendChild(status);
  }

  return status;
}

/* Mobile navigation */
function initNavigation() {
  const toggle = $(
    "#menuToggle, .menu-toggle, [data-menu-toggle]"
  );

  const nav = $("#mainNav, #main-nav");

  if (!toggle || !nav) return;

  toggle.setAttribute("aria-expanded", "false");

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");

    toggle.setAttribute("aria-expanded", String(open));

    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  });

  $$("a", nav).forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* Music, ticket and contact links */
function initExternalLinks() {
  $$("[data-ticket-link]").forEach(link => {
    link.href = PROJECTHEIS.ticketUrl;
  });

  $$("[data-spotify-link]").forEach(link => {
    link.href = PROJECTHEIS.spotifyUrl;
  });

  $$("[data-apple-music-link]").forEach(link => {
    link.href = PROJECTHEIS.appleMusicUrl;
  });

  $$("[data-contact-email]").forEach(link => {
    link.href = `mailto:${PROJECTHEIS.contactEmail}`;
  });

  $$("[data-contact-phone]").forEach(link => {
    link.href = `tel:${PROJECTHEIS.contactPhone}`;
  });

  const year = $(
    "#year, #currentYear, [data-current-year]"
  );

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
}

/* Contribution amount preset buttons */
function initAmountButtons() {
  const form = $("#contributionForm");

  if (!form) return;

  const amountInput = $("#amount", form);

  const buttons = $$(
    ".amount-preset, [data-amount]",
    form
  );

  const summary = $(
    "#contributionSummary, [data-contribution-summary]"
  );

  const update = () => {
    const amount = Number(amountInput?.value);

    buttons.forEach(button => {
      const preset = Number(
        button.dataset.amount ||
        button.value ||
        button.textContent.replace(/[^\d.]/g, "")
      );

      const active =
        Number.isFinite(amount) && amount === preset;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (summary) {
      summary.textContent =
        Number.isFinite(amount) &&
        amount >= PROJECTHEIS.minimumContribution
          ? `Your selected contribution: ${formatKES(amount)}.`
          : `Minimum contribution: ${formatKES(
              PROJECTHEIS.minimumContribution
            )}.`;
    }
  };

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const amount = Number(
        button.dataset.amount ||
        button.value ||
        button.textContent.replace(/[^\d.]/g, "")
      );

      if (
        Number.isInteger(amount) &&
        amount >= PROJECTHEIS.minimumContribution
      ) {
        if (amountInput) {
          amountInput.value = String(amount);
        }

        update();
      }
    });
  });

  amountInput?.addEventListener("input", update);

  update();
}

/* Display manual payment details where requested */
function initPaymentDetails() {
  const values = [
    ["#mpesaPaybill, [data-mpesa-paybill]",
      PROJECTHEIS.mpesa.paybill],

    ["#mpesaAccount, [data-mpesa-account]",
      PROJECTHEIS.mpesa.accountNumber],

    ["#mpesaAccountName, [data-mpesa-account-name]",
      PROJECTHEIS.mpesa.accountName],

    ["#pochiPhone, [data-pochi-phone]",
      PROJECTHEIS.pochi.phone],

    ["#pochiName, [data-pochi-name]",
      PROJECTHEIS.pochi.accountName]
  ];

  values.forEach(([selector, value]) => {
    const element = $(selector);

    if (element) {
      element.textContent = value;
    }
  });
}

/* Convert Kenyan phone numbers to 254 format */
function normalisePhone(value) {
  const phone = String(value || "")
    .replace(/[\s()+-]/g, "");

  if (/^0[17]\d{8}$/.test(phone)) {
    return `254${phone.slice(1)}`;
  }

  if (/^254[17]\d{8}$/.test(phone)) {
    return phone;
  }

  if (/^[17]\d{8}$/.test(phone)) {
    return `254${phone}`;
  }

  return null;
}

/* Contribution form and M-PESA STK Push */
function initContributionForm() {
  const form = $(
    "#contributionForm, #contribution-form, form[data-contribution-form]"
  );

  if (!form) return;

  const status = getStatusElement(form);
  const resultPanel = $("#paymentResult");

  const submitButton = $(
    'button[type="submit"], input[type="submit"]',
    form
  );

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const amountInput = $(
      "#amount, input[name='amount']",
      form
    );

    const methodInput = $(
      "#method, #paymentMethod, #payment-method, " +
      "select[name='method'], select[name='paymentMethod'], " +
      "select[name='payment_method']",
      form
    );

    const phoneInput = $(
      "#phone, #phoneNumber, #phone-number, " +
      "input[name='phone'], input[name='phoneNumber']",
      form
    );

    const amount = Number(amountInput?.value);
    const method = (methodInput?.value || "").trim();
    const phone = normalisePhone(phoneInput?.value);

    if (
      !Number.isInteger(amount) ||
      amount < PROJECTHEIS.minimumContribution ||
      amount > 150000
    ) {
      showMessage(
        status,
        `Enter a whole-number amount between KES ${
          PROJECTHEIS.minimumContribution
        } and KES 150,000.`,
        "error"
      );

      amountInput?.focus();
      return;
    }

    if (!method) {
      showMessage(
        status,
        "Please select a payment method.",
        "error"
      );

      methodInput?.focus();
      return;
    }

    const isMpesa =
      method.toLowerCase().replace(/[^a-z]/g, "") === "mpesa";

    if (isMpesa) {
      if (!phone) {
        showMessage(
          status,
          "Enter a valid Kenyan mobile number, e.g. 0712345678 or +254712345678.",
          "error"
        );

        phoneInput?.focus();
        return;
      }

      if (
        PROJECTHEIS.WORKER_URL.includes(
          "REPLACE-WITH-YOUR-WORKER"
        )
      ) {
        showMessage(
          status,
          "M-PESA is not connected yet. The website owner must configure the Cloudflare Worker URL.",
          "error"
        );

        return;
      }

      try {
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.dataset.originalText =
            submitButton.textContent;

          submitButton.textContent =
            "Requesting M-PESA prompt...";
        }

        showMessage(
          status,
          "Requesting your M-PESA prompt. Please wait..."
        );

        const workerURL =
          PROJECTHEIS.WORKER_URL.replace(/\/$/, "");

        const response = await fetch(
          `${workerURL}/api/mpesa/stkpush`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              amount,
              phone
            })
          }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.ok) {
          throw new Error(
            result.error ||
            "Could not start the M-PESA request. Please try again."
          );
        }

        showMessage(
          status,
          "M-PESA prompt requested. Check your phone and complete the payment there. Your contribution is not confirmed until payment verification succeeds.",
          "success"
        );

        if (resultPanel) {
          resultPanel.replaceChildren();

          const heading = document.createElement("h3");
          heading.textContent = "Check your phone";

          const paragraph = document.createElement("p");

          paragraph.textContent =
            "An M-PESA prompt has been requested. Complete it on your phone. This message does not mean payment has been received; confirmation follows provider verification.";

          resultPanel.append(heading, paragraph);
        }
      } catch (error) {
        showMessage(
          status,
          error.message ||
            "Could not contact the payment service. Please try again later.",
          "error"
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;

          submitButton.textContent =
            submitButton.dataset.originalText ||
            "Show Payment Instructions";

          delete submitButton.dataset.originalText;
        }
      }

      return;
    }

    const guidance = {
      "airtel money":
        "Airtel Money is not connected yet. Contact ProjectHeis management for confirmed instructions.",

      "visa / mastercard / american express":
        "Card payments are not connected yet. Do not enter card details on this page.",

      "paypal":
        "PayPal is not connected yet. Contact ProjectHeis management for confirmed instructions.",

      "worldremit":
        "WorldRemit is not connected yet. Confirm transfer instructions with ProjectHeis management."
    };

    const message =
      guidance[method.toLowerCase()] ||
      "This payment method is not connected yet. Please contact ProjectHeis management for confirmed payment instructions.";

    showMessage(status, message, "error");

    if (resultPanel) {
      let paragraph = $("p", resultPanel);

      if (!paragraph) {
        paragraph = document.createElement("p");
        resultPanel.appendChild(paragraph);
      }

      paragraph.textContent = message;
    }
  });
}

/* Copy buttons */
function initCopyButtons() {
  $$("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy;

      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);

        const oldText = button.textContent;
        button.textContent = "Copied!";

        window.setTimeout(() => {
          button.textContent = oldText;
        }, 1500);
      } catch {
        alert(`Please copy this text manually: ${text}`);
      }
    });
  });
}

/* Show only verified fundraising totals */
function initFundraisingProgress() {
  const goal = PROJECTHEIS.fundraisingGoal;

  // Live verified payment records are not connected yet.
  const raised = 0;

  const raisedEl = $(
    "#amountRaised, [data-amount-raised]"
  );

  const goalEl = $(
    "#fundraisingGoal, [data-fundraising-goal]"
  );

  const bar = $(
    "#progressBar, .progress-bar, [data-progress-bar]"
  );

  const text = $(
    "#progressText, [data-progress-text]"
  );

  const percentageEl = $(
    "#progressPercentage, [data-progress-percentage]"
  );

  const percentage = Math.min(
    100,
    Math.round((raised / goal) * 100)
  );

  if (raisedEl) {
    raisedEl.textContent = formatKES(raised);
  }

  if (goalEl) {
    goalEl.textContent = formatKES(goal);
  }

  if (bar) {
    bar.style.width = `${percentage}%`;
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(percentage));
  }

  if (text) {
    text.textContent =
      `Verified contributions: ${formatKES(raised)} of ${formatKES(goal)}. Live payment records are not connected yet.`;
  }

  if (percentageEl) {
    percentageEl.textContent = `${percentage}%`;
  }
}

/* Start all website features */
function initProjectHeis() {
  initNavigation();
  initExternalLinks();
  initAmountButtons();
  initPaymentDetails();
  initContributionForm();
  initCopyButtons();
  initFundraisingProgress();
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initProjectHeis
  );
} else {
  initProjectHeis();
}
