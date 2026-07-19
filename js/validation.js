/* ==========================================================================
   GLOBAL INC MEDIA SOLUTIONS — validation.js
   Client-side validation for the contact form, careers application form
   and every newsletter form. There is no backend, so successful
   submissions are simulated with a short delay + success message.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. SHARED VALIDATORS ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^[+]?[\d\s()-]{10,15}$/;

  function setError(input, message) {
    var group = input.closest(".form-group") || input.parentElement;
    var errEl = group.querySelector(".error-msg");
    input.classList.toggle("invalid", Boolean(message));
    if (errEl) errEl.textContent = message || "";
    return !message;
  }

  function validateField(input) {
    var value = input.value.trim();
    var type = input.dataset.validate;

    if (input.required && !value) {
      return setError(input, "This field is required.");
    }
    if (type === "email" && value && !EMAIL_RE.test(value)) {
      return setError(input, "Please enter a valid email address.");
    }
    if (type === "phone" && value && !PHONE_RE.test(value)) {
      return setError(input, "Please enter a valid phone number (10–15 digits).");
    }
    if (type === "minlen" && value.length < parseInt(input.dataset.min || "10", 10)) {
      return setError(input, "Please provide a little more detail (min " + (input.dataset.min || 10) + " characters).");
    }
    return setError(input, "");
  }

  function validateForm(form) {
    var valid = true;
    form.querySelectorAll(".form-control[required], .form-control[data-validate]").forEach(function (input) {
      if (!validateField(input)) valid = false;
    });
    return valid;
  }

  /* Live validation — clear errors as the user types */
  document.addEventListener("input", function (e) {
    if (e.target.classList && e.target.classList.contains("form-control") && e.target.classList.contains("invalid")) {
      validateField(e.target);
    }
  });

  /* ---------- 2. SUCCESS MODAL (created once, reused by all forms) ---------- */
  function showSuccess(title, message) {
    var modal = document.getElementById("successModal");

    if (!modal) {
      modal = document.createElement("div");
      modal.id = "successModal";
      modal.className = "modal";
      modal.setAttribute("role", "dialog");
      modal.innerHTML =
        '<div class="modal__box">' +
        '  <button class="modal__close" data-close-modal aria-label="Close">&times;</button>' +
        '  <div class="success-emoji">✅</div>' +
        '  <h3 id="successTitle"></h3>' +
        '  <p id="successMsg"></p>' +
        '  <button class="btn btn--primary" data-close-modal>Great, thanks!</button>' +
        "</div>";
      document.body.appendChild(modal);

      modal.addEventListener("click", function (e) {
        if (e.target === modal || e.target.closest("[data-close-modal]")) {
          modal.classList.remove("open");
        }
      });
    }

    modal.querySelector("#successTitle").textContent = title;
    modal.querySelector("#successMsg").textContent = message;
    requestAnimationFrame(function () { modal.classList.add("open"); });
  }

  /* Simulate a network request, then run the callback */
  function fakeSubmit(button, done) {
    var original = button.textContent;
    button.disabled = true;
    button.textContent = "Sending…";

    setTimeout(function () {
      button.disabled = false;
      button.textContent = original;
      done();
    }, 1200);
  }

  /* ---------- 3. CONTACT FORM ---------- */
  var contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(contactForm)) return;

      fakeSubmit(contactForm.querySelector('[type="submit"]'), function () {
        showSuccess(
          "Message Sent! 🎉",
          "Thank you for reaching out. Our team will get back to you within one business day."
        );
        contactForm.reset();
      });
    });
  }

  /* ---------- 4. CAREERS / APPLICATION FORM ---------- */
  var careerForm = document.getElementById("careerForm");

  if (careerForm) {
    var fileInput = careerForm.querySelector('input[type="file"]');
    var fileDrop = careerForm.querySelector(".file-drop");
    var fileLabel = careerForm.querySelector(".file-drop span");

    /* Resume upload — click, keyboard and drag & drop */
    if (fileDrop && fileInput) {
      fileDrop.addEventListener("click", function () { fileInput.click(); });

      ["dragover", "dragleave", "drop"].forEach(function (evt) {
        fileDrop.addEventListener(evt, function (e) {
          e.preventDefault();
          fileDrop.classList.toggle("dragover", evt === "dragover");
          if (evt === "drop" && e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            updateFileLabel();
          }
        });
      });

      fileInput.addEventListener("change", updateFileLabel);
    }

    function updateFileLabel() {
      if (!fileLabel) return;
      var file = fileInput.files[0];
      fileLabel.innerHTML = file
        ? "📄 <strong>" + file.name + "</strong> (" + (file.size / 1024).toFixed(0) + " KB)"
        : "Drag &amp; drop your resume here or <strong>browse files</strong>";
    }

    function validateResume() {
      var errEl = careerForm.querySelector(".file-error");
      var file = fileInput ? fileInput.files[0] : null;

      if (!file) {
        if (errEl) errEl.textContent = "Please attach your resume (PDF or DOC, max 2 MB).";
        return false;
      }
      if (!/\.(pdf|docx?)$/i.test(file.name)) {
        if (errEl) errEl.textContent = "Only PDF, DOC or DOCX files are accepted.";
        return false;
      }
      if (file.size > 2 * 1024 * 1024) {
        if (errEl) errEl.textContent = "File is too large — maximum size is 2 MB.";
        return false;
      }
      if (errEl) errEl.textContent = "";
      return true;
    }

    careerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fieldsOk = validateForm(careerForm);
      var resumeOk = validateResume();
      if (!fieldsOk || !resumeOk) return;

      fakeSubmit(careerForm.querySelector('[type="submit"]'), function () {
        showSuccess(
          "Application Received! 🙌",
          "Thanks for applying to Global INC Media Solutions. Our HR team will review your profile and contact shortlisted candidates."
        );
        careerForm.reset();
        updateFileLabel();
      });
    });
  }

  /* ---------- 5. NEWSLETTER FORMS (footer + popup) ---------- */
  document.querySelectorAll("#footerNewsletter, #popupNewsletter").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var input = form.querySelector('input[type="email"]');
      var msg = form.querySelector(".form-msg");
      var value = input.value.trim();

      if (!value || !EMAIL_RE.test(value)) {
        msg.textContent = "Please enter a valid email address.";
        msg.className = "form-msg error";
        input.focus();
        return;
      }

      fakeSubmit(form.querySelector('[type="submit"]'), function () {
        msg.textContent = "🎉 Subscribed! Welcome to the Global INC family.";
        msg.className = "form-msg success";
        form.reset();

        // Close the popup shortly after a successful subscribe
        var modal = form.closest(".modal");
        if (modal) {
          setTimeout(function () {
            modal.classList.remove("open");
            msg.textContent = "";
          }, 1800);
        }
      });
    });
  });
})();
