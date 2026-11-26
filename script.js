/* MediFlow AI — Interactive clinic scheduling demo, team carousel & modal controls */
(function () {
  "use strict";

  /* ---------- Mobile Menu Toggle ---------- */
  var menuToggle = document.querySelector(".menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a, button").forEach(function (el) {
      el.addEventListener("click", function () {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  /* ---------- Care Team Carousel ---------- */
  var teamCards = Array.prototype.slice.call(document.querySelectorAll(".team-card"));
  var selectedNote = document.getElementById("team-selected-note");
  var bookSelectedBtn = document.getElementById("book-selected-doctor");
  var preferredProviderSelect = document.getElementById("preferred-provider");
  var activeIndex = 2;

  function setFeaturedDoctor(index) {
    if (!teamCards.length) return;
    activeIndex = (index + teamCards.length) % teamCards.length;

    teamCards.forEach(function (card, idx) {
      var isFeatured = idx === activeIndex;
      card.classList.toggle("is-featured", isFeatured);
      var btn = card.querySelector(".team-card__btn");
      if (btn) btn.setAttribute("aria-pressed", String(isFeatured));

      if (isFeatured) {
        var name = card.getAttribute("data-doctor") || "Dr. Hannah Lin";
        var roleEl = card.querySelector(".team-card__meta p");
        var role = roleEl ? roleEl.textContent : "Specialist";
        if (selectedNote) {
          selectedNote.innerHTML = "Selected: <strong>" + name + "</strong> · " + role;
        }
        if (bookSelectedBtn) {
          bookSelectedBtn.textContent = "Book slot with " + name;
        }
        if (preferredProviderSelect) {
          preferredProviderSelect.value = name;
        }
      }
    });
  }

  teamCards.forEach(function (card, idx) {
    var btn = card.querySelector(".team-card__btn");
    if (btn) {
      btn.addEventListener("click", function () {
        setFeaturedDoctor(idx);
      });
    }
  });

  var prevBtn = document.getElementById("team-prev");
  var nextBtn = document.getElementById("team-next");
  if (prevBtn) prevBtn.addEventListener("click", function () { setFeaturedDoctor(activeIndex - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { setFeaturedDoctor(activeIndex + 1); });

  /* ---------- Modal & Tab Switching ---------- */
  var modal = document.getElementById("mediflow-modal");
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".modal-tab"));
  var chatPanel = document.getElementById("panel-chat");
  var bookingPanel = document.getElementById("panel-booking");
  var chatLog = document.getElementById("chat-log");
  var chatInput = document.getElementById("chat-input");

  function switchTab(tabName) {
    tabButtons.forEach(function (btn) {
      var isActive = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    if (chatPanel) chatPanel.hidden = tabName !== "chat";
    if (bookingPanel) bookingPanel.hidden = tabName !== "booking";
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-tab"));
    });
  });

  function openModal(tabName, initialPrompt) {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    switchTab(tabName || "chat");

    if (chatLog && chatLog.children.length === 0) {
      appendBotMessage(
        "Hi — I'm the MediFlow AI clinic assistant. I can propose open appointment slots or share pre-visit instructions. Anything clinical routes directly to the nurse team."
      );
    }

    if (initialPrompt) {
      handleUserMessage(initialPrompt);
    }

    if (tabName === "chat" && chatInput) {
      setTimeout(function () { chatInput.focus(); }, 40);
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openModal(trigger.getAttribute("data-open-modal"));
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach(function (closer) {
    closer.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (bookSelectedBtn) {
    bookSelectedBtn.addEventListener("click", function () {
      openModal("booking");
    });
  }

  /* ---------- Workflow Row Triggers ---------- */
  var workflowPrompts = {
    booking: "Need a morning check-up next week",
    prep: "Do I need to fast before my lab visit?",
    waitlist: "Can I get notified if an earlier Thursday slot opens?",
    handoff: "Is my rash something to worry about?"
  };

  document.querySelectorAll("[data-workflow]").forEach(function (row) {
    row.addEventListener("click", function () {
      var key = row.getAttribute("data-workflow");
      openModal("chat", workflowPrompts[key] || "Need a morning check-up next week");
    });
  });

  /* ---------- Interactive Chat Simulator ---------- */
  function appendMessage(text, cls) {
    if (!chatLog) return null;
    var bubble = document.createElement("div");
    bubble.className = "chat-bubble " + cls;
    bubble.textContent = text;
    chatLog.appendChild(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
    return bubble;
  }

  function appendBotMessage(text, isCare) {
    return appendMessage(text, isCare ? "chat-bubble--care" : "chat-bubble--bot");
  }

  function appendSlotButtons(doctorName) {
    if (!chatLog) return;
    var wrap = document.createElement("div");
    wrap.className = "chat-bubble chat-bubble--bot";
    var p = document.createElement("div");
    p.textContent = "I found two morning openings with " + doctorName + ":";
    wrap.appendChild(p);

    var picks = document.createElement("div");
    picks.className = "slot-picks";
    ["Tue 9:20 AM", "Thu 10:40 AM"].forEach(function (slot) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "slot-pick";
      b.textContent = slot;
      b.addEventListener("click", function () {
        appendMessage("Book " + slot, "chat-bubble--user");
        appendBotMessage(
          "Held " + slot + " with " + doctorName + " in the front-desk review queue. You'll receive confirmation shortly."
        );
      });
      picks.appendChild(b);
    });

    wrap.appendChild(picks);
    chatLog.appendChild(wrap);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function handleUserMessage(rawText) {
    var msg = rawText.trim();
    if (!msg) return;
    appendMessage(msg, "chat-bubble--user");

    var lower = msg.toLowerCase();
    var activeCard = teamCards[activeIndex];
    var doctorName = activeCard ? activeCard.getAttribute("data-doctor") : "Dr. Hannah Lin";

    setTimeout(function () {
      if (/(rash|pain|fever|cough|medication|dose|symptom|bleed|sick|hurts|worry)/.test(lower)) {
        appendBotMessage(
          "I don't provide medical advice or assess symptoms — that's always for our clinicians. I've flagged your note for the nurse line so a triage nurse can review and call you today.",
          true
        );
      } else if (/(fast|prep|parking|hours|form|insurance|arrive)/.test(lower)) {
        appendBotMessage(
          "From the clinic handbook: please arrive 10 minutes early with photo ID. If your visit includes a morning lipid or metabolic panel, water is fine and fasting begins 8 hours prior."
        );
      } else if (/(waitlist|earlier|cancel|open)/.test(lower)) {
        appendBotMessage(
          "I've added a waitlist note for an earlier Thursday opening. If a spot clears, front-desk staff will confirm before sending you an offer."
        );
      } else {
        appendSlotButtons(doctorName);
      }
    }, 180);
  }

  var chatForm = document.getElementById("chat-form");
  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = chatInput.value;
      chatInput.value = "";
      handleUserMessage(val);
    });
  }

  document.querySelectorAll(".prompt-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      handleUserMessage(btn.getAttribute("data-prompt") || btn.textContent);
    });
  });

  /* ---------- Booking Form Validation ---------- */
  var bookingForm = document.getElementById("booking-form");
  var bookingStatus = document.getElementById("booking-status");
  if (bookingForm && bookingStatus) {
    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var clinic = document.getElementById("clinic-name").value.trim();
      var email = document.getElementById("work-email").value.trim();
      var provider = document.getElementById("preferred-provider").value;
      var slot = document.getElementById("visit-slot").value;

      if (!clinic || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        bookingStatus.textContent = "Please enter your clinic name and a valid work email.";
        return;
      }

      bookingStatus.textContent =
        "Walkthrough request logged for " + clinic + " (" + slot + " with " + provider + "). Confirmation sent to " + email + ".";
      bookingForm.reset();
    });
  }

  /* ---------- Newsletter Form Validation ---------- */
  var newsletterForm = document.getElementById("newsletter-form");
  var newsletterEmail = document.getElementById("newsletter-email");
  var newsletterStatus = document.getElementById("newsletter-status");
  if (newsletterForm && newsletterEmail && newsletterStatus) {
    newsletterForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = newsletterEmail.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        newsletterStatus.textContent = "Please enter a valid email address.";
        return;
      }
      newsletterStatus.textContent = "Subscribed " + email + " to MediFlow AI updates.";
      newsletterEmail.value = "";
    });
  }
})();
