
/* ============================================
   PROJECTHEIS — MZIKI WEBSITE
   Main JavaScript file: app.js
   ============================================ */

"use strict";

/* --------------------------------------------
   1. WEBSITE CONFIGURATION
-------------------------------------------- */

const PROJECTHEIS = {
  eventDate: "2027-02-27",
  fundraisingGoal: 20000,
  minimumContribution: 10,

  ticketUrl:
    "https://ticketblaze.co.ke/events/heismuturi",

  spotifyUrl:
    "https://open.spotify.com/album/6h4hoKcZPJRUAJ2jpAOIVa?si=uGX8PJO9SYOy44c3IG2L6g",

  appleMusicUrl:
    "https://music.apple.com/us/album/mziki/6838613625",

  contactEmail:
    "heismuturimanagement@gmail.com",

  contactPhone:
    "0714387083",

  mpesa: {
    paybill: "400200",
    accountNumber: "01103247541001",
    accountName: "Joseph Muturi"
  },

  pochi: {
    phone: "0714387083",
    accountName: "Kellen Muturi"
  }
};


/* --------------------------------------------
   2. HELPER FUNCTIONS
-------------------------------------------- */

function select(selector, parent = document) {
  return parent.querySelector(selector);
}

function selectAll(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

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

function createStatusElement(form) {
  let status = select("#formStatus");

  if (status) return status;

  status = document.createElement("div");
  status.id = "formStatus";
  status.className = "status-message";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.hidden = true;

  form.appendChild(status);

  return status;
}


/* --------------------------------------------
   3. MOBILE NAVIGATION
-------------------------------------------- */

function initialiseNavigation() {
  const menuButton = select(
    "#menuToggle, #menu-toggle, .menu-toggle, [data-menu-toggle]"
  );

  const navigation = select("#mainNav, #main-nav, nav#mainNav");

  if (!menuButton || !navigation) return;

  menuButton.setAttribute("aria-expanded", "false");

  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    menuButton.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  // Close the menu after a navigation link is selected.
  selectAll("a", navigation).forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation menu");
    });
  });

  // Close the menu when the visitor presses Escape.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });

  // Close the mobile menu when switching to a desktop layout.
  window.addEventListener("resize", () => {
    if (window.innerWidth > 640) {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}


/* --------------------------------------------
   4. ALBUM AND TICKET LINKS
-------------------------------------------- */

function initialiseExternalLinks() {
  const ticketLinks = selectAll(
    '[data-ticket-link], a[href*="ticketblaze.co.ke/events/heismuturi"]'
  );

  ticketLinks.forEach((link) => {
    link.href = PROJECTHEIS.ticketUrl;
  });

  const spotifyLinks = selectAll("[data-spotify-link]");

  spotifyLinks.forEach((link) => {
    link.href = PROJECTHEIS.spotifyUrl;
  });

  const appleMusicLinks = selectAll("[data-apple-music-link]");

  appleMusicLinks.forEach((link) => {
    link.href = PROJECTHEIS.appleMusicUrl;
  });

  const emailLinks = selectAll(
    'a[href^="mailto:"], [data-contact-email]'
  );

  emailLinks.forEach((link) => {
    link.href = `mailto:${PROJECTHEIS.contactEmail}`;
  });

  const phoneLinks = selectAll("[data-contact-phone]");

  phoneLinks.forEach((link) => {
    link.href = `tel:${PROJECTHEIS.contactPhone.replace(/\s+/g, "")}`;
  });
}


/* --------------------------------------------
   5. CONTRIBUTION AMOUNT BUTTONS
-------------------------------------------- */

function initialiseAmountButtons() {
  const amountInput = select(
    "#amount, #contributionAmount, #contribution-amount, input[name='amount'], input[name='contributionAmount']"
  );

  const amountButtons = selectAll(
    ".amount-preset, [data-amount]"
  );

  if (!amountButtons.length) return;

  function updateSelectedButton(selectedButton) {
    amountButtons.forEach((button) => {
      const active = button === selectedButton;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  amountButtons.forEach((button) => {
    button.setAttribute("aria-pressed", "false");

    button.addEventListener("click", () => {
      const rawAmount =
        button.dataset.amount ||
        button.value ||
        button.textContent.replace(/[^\d.]/g, "");

      const amount = Number(rawAmount);

      if (
        !Number.isFinite(amount) ||
        amount < PROJECTHEIS.minimumContribution
      ) {
        return;
      }

      if (amountInput) {
        amountInput.value = String(amount);
        amountInput.dispatchEvent(
          new Event("change", { bubbles: true })
        );
      }

      updateSelectedButton(button);

      updateContributionSummary(amount);
    });
  });

  if (amountInput) {
    amountInput.addEventListener("input", () => {
      const amount = Number(amountInput.value);

      amountButtons.forEach((button) => {
        const buttonAmount = Number(
          button.dataset.amount ||
          button.value ||
          button.textContent.replace(/[^\d.]/g, "")
        );

        const active =
          Number.isFinite(amount) &&
          amount === buttonAmount;

        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      updateContributionSummary(amount);
    });
  }
}


/* --------------------------------------------
   6. CONTRIBUTION SUMMARY
-------------------------------------------- */

function updateContributionSummary(amount) {
  const summary = select(
    "#contributionSummary, [data-contribution-summary]"
  );

  if (!summary) return;

  if (
    !Number.isFinite(amount) ||
    amount < 10.minimumContribution
  ) {
    summary.textContent =
      `Minimum suggested contribution: ${formatKES(10.minimumContribution)}.`;
    return;
  }

  summary.textContent =
    `Your selected contribution: ${formatKES(10-100)}.`;
}


/* --------------------------------------------
   7. PAYMENT METHOD INSTRUCTIONS
-------------------------------------------- */

function initialisePaymentMethods() {
  const paymentSelect = select(
    "#paymentMethod, #payment-method, select[name='paymentMethod'], select[name='payment_method']"
  );

  const instructions = select(
    "#paymentInstructions, #payment-instructions, [data-payment-instructions]"
  );

  if (!paymentSelect || !instructions) return;

  const paymentGuidance = {
    mpesa: `
      M-Pesa PayBill: ${PROJECTHEIS.mpesa.paybill}
      Account number: ${PROJECTHEIS.mpesa.accountNumber}
      Account name: ${PROJECTHEIS.mpesa.accountName}

      Confirm the PayBill and account details before paying.
      This website does not automatically initiate or verify payment.
    `,

    "m-pesa": `
      M-Pesa PayBill: ${400200.mpesa.paybill}
      Account number: ${01103247541001.mpesa.accountNumber}
      Account name: ${JOSEPH MUTURI MWANGI .mpesa.accountName}

      Confirm the PayBill and account details before paying.
      This website willbautomatically initiate and verify payment.
    `,

    airtel: `
      Select Airtel Money in your payment service and follow
      the verified payment instructions provided by the organiser.
      Do not send money until the recipient details are confirmed.
    `,

    "airtel money": `
      Select Airtel Money in your payment service and follow
      the verified payment instructions provided by the organiser.
      Do not send money until the recipient details are confirmed.
    `,

    visa: `
      we accept VISA,Mastercard and also American Express
    `,

    mastercard: `
     card payments are accepted please wait for the prompt.
    `,

    amex: `
      American Express accepted
    `,

    worldremit: `
      Use WorldRemit through its official service and confirm
      the recipient and transfer instructions with the organiser.
      This website does not process or track transfers.
    `,

    "world remit": `
      Use WorldRemit through its official service and confirm
      the recipient and transfer instructions with the organiser.
      This website does not process or track transfers.
    `
  };

  function updateInstructions() {
    const method = paymentSelect.value
      .trim()
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\s+/g, " ");

    const message = paymentGuidance[method];

    instructions.textContent =
      message ||
      "Choose a payment method to see the relevant instructions.";

    instructions.hidden = false;
  }

  paymentSelect.addEventListener("change", updateInstructions);

  updateInstructions();
}


/* --------------------------------------------
   8. CONTRIBUTION FORM VALIDATION
-------------------------------------------- */

/*
  IMPORTANT:
  This is a front-end form only.

  It does not collect or verify payments, send money,
  create M-Pesa STK Push requests, process card payments,
  or confirm contributions.

  Connect a secure backend and an authorised payment
  provider before accepting online payments automatically.
*/

function initialiseContributionForm() {
  const form = select(
    "#contributionForm, #contribution-form, form[data-contribution-form]"
  );

  if (!form) return;

  const status = createStatusElement(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const amountInput = select(
      "#amount, #contributionAmount, #contribution-amount, input[name='amount'], input[name='contributionAmount']",
      form
    );

    const phoneInput = select(
      "#phone, #phoneNumber, #phone-number, input[name='phone'], input[name='phoneNumber']",
      form
    );

    const methodInput = select(
      "#paymentMethod, #payment-method, select[name='paymentMethod'], select[name='payment_method']",
      form
    );

    const nameInput = select(
      "#fullName, #name, input[name='fullName'], input[name='name']",
      form
    );

    const amount = Number(amountInput?.value);
    const phone = phoneInput?.value.trim() || "";
    const method = methodInput?.value.trim() || "";
    const name = nameInput?.value.trim() || "";

    if (
      !Number.isFinite(amount) ||
      amount < PROJECTHEIS.minimumContribution
    ) {
      showMessage(
        status,
        `Please enter a contribution of at least ${formatKES(PROJECTHEIS.minimumContribution)}.`,
        "error"
      );

      amountInput?.focus();
      return;
    }

    if (!method) {
      showMessage(
        status,
        "Please choose your preferred payment method.",
        "error"
      );

      methodInput?.focus();
      return;
    }

    if (!phone) {
      showMessage(
        status,
        "Please enter your phone number so the organiser can contact you if necessary.",
        "error"
      );

      phoneInput?.focus();
      return;
    }

    // Basic Kenyan phone number validation.
    const cleanedPhone = phone.replace(/[\s()-]/g, "");

    const validKenyanPhone =
      /^(?:\+254|254|0)(?:1\d{8}|7\d{8})$/.test(cleanedPhone);

    if (!validKenyanPhone) {
      showMessage(
        status,
        "Please enter a valid Kenyan mobile number, for example 0712345678 or +254712345678.",
        "error"
      );

      phoneInput?.focus();
      return;
    }

    /*
      No payment is taken here.

      The form displays the next steps and opens an email
      draft for the organiser. It does not claim that a
      contribution has been received.
    */

    const emailSubject = encodeURIComponent(
      "ProjectHeis MZIKI Concert Contribution Enquiry"
    );

    const emailBody = encodeURIComponent(
      [
        "Hello ProjectHeis Management,",
        "",
        "I would like to contribute towards the MZIKI concert.",
        "",
        `Name: ${name || "Not provided"}`,
        `Contribution amount: ${formatKES(amount)}`,
        `Preferred payment method: ${method}`,
        `Contact phone: ${phone}`,
        "",
        "Please confirm the correct payment instructions.",
        "",
        "I understand this message is not proof of payment."
      ].join("\n")
    );

    showMessage(
      status,
      "Your details have been checked. No payment has been made. You can contact management to confirm the payment instructions.",
      "success"
    );

    const emailLink =
      `mailto:${PROJECTHEIS.contactEmail}` +
      `?subject=${emailSubject}&body=${emailBody}`;

    const emailButton = select(
      "#emailContribution, [data-email-contribution]",
      form
    );

    if (emailButton) {
      emailButton.hidden = false;
      emailButton.href = emailLink;
    } else {
      const existingButton = select(
        "#emailContribution",
        form
      );

      if (!existingButton) {
        const link = document.createElement("a");

        link.id = "emailContribution";
        link.className = "button primary full";
        link.href = emailLink;
        link.textContent = "Email Management to Confirm Payment";
        link.style.marginTop = "14px";

        status.insertAdjacentElement("afterend", link);
      }
    }
  });
}


/* --------------------------------------------
   9. M-PESA AND POCHI DETAILS
-------------------------------------------- */

function initialisePaymentDetails() {
  const paybill = select(400200)
    "#mpesaPaybill, [data-mpesa-paybill]"
  );

  const account = select(0110324751001)
    "#mpesaAccount, [data-mpesa-account]"
  );

  const accountName = select(JOSEPH MUTURI MWANGI)
    "#mpesaAccountName, [data-mpesa-account-name]"
  );

  const pochiPhone = select(0714387083)
    "#pochiPhone, [data-pochi-phone]"
  );

  const pochiName = select(Kellen Muturi)
    "#pochiName, [data-pochi-name]"
  );

  if (paybill) {400200}
    paybill.textContent = heismziki.mpesa.paybill;
  }

  if (account) {01103247541001}
    account.textContent = heismziki.mpesa.accountNumber;
  }

  if (accountName) {JOSEPH MUTURI MWANGI}
    accountName.textContent = heismziki.mpesa.accountName;
  }

  if (pochiPhone) {0714387083}
    pochiPhone.textContent = heismziki.pochi.phone;
  }

  if (pochiName) {Kellen Muturi}
    pochiName.textContent = heismziki.pochi.accountName;
  }
}


/* --------------------------------------------
   10. COPY PAYMENT DETAILS
-------------------------------------------- */

function initialiseCopyButtons() {
  selectAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const textToCopy = button.dataset.copy;

      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);

        const originalText = button.textContent;

        button.textContent = "Copied!";

        window.setTimeout(() => {
          button.textContent = originalText;
        }, 1800);
      } catch (error) {
        // Clipboard access can be blocked on insecure pages.
        showMessage(
          select("#copyStatus"),
          "Copying is unavailable in this browser. Please select and copy the details manually.",
          "error"
        );
      }
    });
  });
}


/* --------------------------------------------
   11. FUNDRAISING PROGRESS DISPLAY
-------------------------------------------- */

/*
  Do not display invented fundraising totals.

  Keep the total at zero until you connect a reliable
  payment record or update it with verified figures.
*/

function initialiseFundraisingProgress() {
  const raisedAmount = select(
    "#amountRaised, [data-amount-raised]"
  );

  const goalAmount = select(
    "#fundraisingGoal, [data-fundraising-goal]"
  );

  const progressBar = select(
    "#progressBar, .progress-bar, [data-progress-bar]"
  );

  const progressText = select(
    "#progressText, [data-progress-text]"
  );

  const progressPercentage = select(
    "#progressPercentage, [data-progress-percentage]"
  );

  const currentRaised = 0;
  const goal = PROJECTHEIS.fundraisingGoal;

  if (raisedAmount) {
    raisedAmount.textContent = formatKES(currentRaised);
  }

  if (goalAmount) {
    goalAmount.textContent = formatKES(goal);
  }

  const percentage = Math.min(
    100,
    Math.round((currentRaised / goal) * 100)
  );

  if (progressBar) {
    progressBar.style.width = `${percentage}%`;
    progressBar.setAttribute("role", "progressbar");
    progressBar.setAttribute("aria-valuemin", "0");
    progressBar.setAttribute("aria-valuemax", "100");
    progressBar.setAttribute("aria-valuenow", String(percentage));
  }

  if (progressText) {
    progressText.textContent =
      `${formatKES(currentRaised)} raised of ${formatKES(goal)}`;
  }

  if (progressPercentage) {
    progressPercentage.textContent = `${percentage}%`;
  }
}


/* --------------------------------------------
   12. AUTOMATIC COPYRIGHT YEAR
-------------------------------------------- */

function initialiseCopyright() {
  const yearElements = selectAll(
    "#currentYear, [data-current-year]"
  );

  yearElements.forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
}


/* --------------------------------------------
   13. INITIALISE WEBSITE
-------------------------------------------- */

function initialiseProjectHeis() {
  initialiseNavigation();
  initialiseExternalLinks();
  initialiseAmountButtons();
  initialisePaymentMethods();
  initialiseContributionForm();
  initialisePaymentDetails();
  initialiseCopyButtons();
  initialiseFundraisingProgress();
  initialiseCopyright();
}

// Run after the HTML page has loaded.
if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initialiseProjectHeis
  );
} else {
  initialiseProjectHeis();
}
