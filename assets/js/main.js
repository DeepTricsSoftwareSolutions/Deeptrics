// Shared JavaScript for the DeepTrics website

// ---------------------------------------------------------------------------
// Site config: the legal entity shown in the footer, by visitor country.
// Edit the names here; every page reads them from this one place.
// ---------------------------------------------------------------------------
const SITE_CONFIG = {
  legalEntity: {
    IN: 'DeepTrics Software Solutions Pvt. Ltd.',
    default: 'DeepTrics LLC'
  },
  // GitHub Pages has no edge layer or geo header, so the country is inferred
  // from the browser's time zone. No permission prompt, no IP lookup service.
  indiaTimeZones: ['Asia/Kolkata', 'Asia/Calcutta']
};

// Returns the visitor's country code as far as we can tell ('IN' or '').
const detectCountry = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return SITE_CONFIG.indiaTimeZones.indexOf(tz) !== -1 ? 'IN' : '';
  } catch (e) {
    return '';
  }
};

// The HTML ships with the default entity; switch it when the visitor is in India.
// Done in the browser, so a cached page can never show one country's name to another.
const setLegalEntity = () => {
  const name = SITE_CONFIG.legalEntity[detectCountry()] || SITE_CONFIG.legalEntity.default;
  document.querySelectorAll('[data-legal-entity]').forEach(el => {
    el.textContent = name;
  });
};
setLegalEntity();

// Keep footer copyright year current automatically
const setFooterYear = () => {
  const year = new Date().getFullYear();
  document.querySelectorAll('.footer-year').forEach(el => {
    el.textContent = year;
  });
};
setFooterYear();

// ---------------------------------------------------------------------------
// Mobile menu: button toggles #nav-links, Escape and outside clicks close it.
// ---------------------------------------------------------------------------
function toggleMenu(btn, force) {
  const navLinks = document.getElementById('nav-links');
  if (!navLinks) return false;
  const isOpen = navLinks.classList.toggle('show', force);
  const burger = btn || document.querySelector('.burger');
  if (burger) {
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }
  return isOpen;
}

const initMenu = () => {
  const burger = document.querySelector('.burger');
  const navLinks = document.getElementById('nav-links');
  if (!burger || !navLinks) return;

  burger.addEventListener('click', () => toggleMenu(burger));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('show')) {
      toggleMenu(burger, false);
      burger.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!navLinks.classList.contains('show')) return;
    if (!navLinks.contains(event.target) && !burger.contains(event.target)) {
      toggleMenu(burger, false);
    }
  });

  // Close after following an in-page link from the menu
  navLinks.addEventListener('click', (event) => {
    if (event.target.closest('a')) toggleMenu(burger, false);
  });
};
initMenu();

// ---------------------------------------------------------------------------
// Contact form (Google Apps Script). Inline validation, ?topic= preselect.
// ---------------------------------------------------------------------------
// Contact form Web App URL (Part 2 in docs/GOOGLE_SHEETS_SETUP.md)
const CONTACT_FORM_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwk59RnV2PlZzTkj2IrnXxvH2D1wxP4O-iBXMQRKbuipHDBOAtLzOSMbxylGiV7dCOQLw/exec';

// ?topic= (and the older ?type=) slugs mapped to the subject options
const CONTACT_TOPICS = {
  general: 'General inquiry',
  quote: 'Request a quote',
  project: 'Start a new project',
  updates: 'Product updates and waitlist',
  notify: 'Product updates and waitlist',
  waitlist: 'Product updates and waitlist',
  partnership: 'Partnership',
  internship: 'Internship question'
};

const setContactTopic = () => {
  const subject = document.getElementById('contactSubject');
  if (!subject) return;
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('topic') || params.get('type') || '').trim();
  if (!raw) return;
  const value = CONTACT_TOPICS[raw.toLowerCase()] || raw;
  const match = Array.prototype.find.call(subject.options, o => o.value.toLowerCase() === value.toLowerCase());
  if (match) subject.value = match.value;
};
setContactTopic();

const CONTACT_MESSAGES = {
  valueMissing: {
    contactName: 'Please enter your name.',
    contactEmail: 'Please enter your email address.',
    contactSubject: 'Please choose a topic.',
    contactMessage: 'Please write a message.'
  },
  typeMismatch: 'Please enter a valid email address, like name@example.com.',
  success: 'Thank you. Your message has been sent, and we will get back to you soon.',
  failure: 'Sorry, your message could not be sent. Please check your connection and try again.'
};

const validateField = (field) => {
  const error = document.getElementById(field.id + '-error');
  let message = '';
  if (field.validity.valueMissing || (field.required && !field.value.trim())) {
    message = CONTACT_MESSAGES.valueMissing[field.id] || 'This field is required.';
  } else if (field.validity.typeMismatch) {
    message = CONTACT_MESSAGES.typeMismatch;
  }
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  if (error) error.textContent = message;
  return !message;
};

const initContactForm = () => {
  const form = document.getElementById('myForm');
  if (!form) return;

  const status = document.getElementById('contactStatus');
  const formWrapper = document.getElementById('contactFormWrapper');
  const submitBtn = form.querySelector('button[type="submit"]');
  const fields = Array.prototype.slice.call(form.querySelectorAll('input[required], select[required], textarea[required]'));

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.className = 'form-status' + (type ? ' ' + type + '-message' : '');
  };

  // Re-check a field once the visitor has corrected it
  fields.forEach(field => {
    const evt = field.tagName === 'SELECT' ? 'change' : 'input';
    field.addEventListener(evt, () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
    field.addEventListener('blur', () => {
      if (field.value.trim()) validateField(field);
    });
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Honeypot: real users never see/fill this. If filled, it's a bot.
    // Pretend success and drop it silently.
    const honeypot = form.querySelector('input[name="website"]');
    if (honeypot && honeypot.value.trim() !== '') {
      setStatus(CONTACT_MESSAGES.success, 'success');
      form.reset();
      return;
    }

    const invalid = fields.filter(field => !validateField(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    setStatus('', '');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    const data = new URLSearchParams(new FormData(form));
    data.delete('website'); // never forward the honeypot to the sheet

    // NOTE: 'no-cors' returns an opaque response, so .then() runs even if the
    // Apps Script rejects the data. Only true network errors hit .catch().
    fetch(CONTACT_FORM_SCRIPT_URL, {
      method: 'POST',
      body: data,
      mode: 'no-cors'
    })
    .then(() => {
      form.reset();
      if (formWrapper) formWrapper.hidden = true;
      setStatus(CONTACT_MESSAGES.success, 'success');
      if (status && typeof status.focus === 'function') status.focus();
    })
    .catch(() => {
      setStatus(CONTACT_MESSAGES.failure, 'error');
    })
    .finally(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send message';
      }
    });
  });
};
initContactForm();

// ---------------------------------------------------------------------------
// Application form submission handler (Google Sheets)
const initApplicationForm = () => {
  const form = document.getElementById('globalApplicationForm');
  if (!form) return;

  const status = document.getElementById('applyStatus');
  const formWrapper = document.getElementById('applyFormWrapper');
  const submitBtn = form.querySelector('button[type="submit"]');

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.classList.remove('error-message', 'success-message');
    if (type === 'error') status.classList.add('error-message');
    if (type === 'success') status.classList.add('success-message');
  };

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Honeypot: filled = bot. Pretend success and drop it.
    const honeypot = form.querySelector('input[name="website"]');
    if (honeypot && honeypot.value.trim() !== '') {
      setStatus('Application submitted successfully!', 'success');
      form.reset();
      return;
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (typeof window.buildApplicationPayload !== 'function') {
      // The payload module must load before main.js on the page with this form.
      setStatus('Form is not ready. Please refresh and try again.', 'error');
      return;
    }

    setStatus('Submitting...', null);
    if (submitBtn) submitBtn.disabled = true;

    const formData = new FormData(form);
    const payload = window.buildApplicationPayload(formData);

    // NOTE: 'no-cors' returns an opaque response, so .then() runs even if the
    // Apps Script rejects the data. Only true network errors hit .catch().
    fetch('https://script.google.com/macros/s/AKfycbwxpPJfAd9U0y1BohJOv-gDBfbCSmUb1Cp0I0byj5tTFhaYoxThKkRjNGd3IrCiIc-x/exec', {
      method: 'POST',
      body: payload,
      mode: 'no-cors'
    })
    .then(() => {
      setStatus('Application submitted successfully!', 'success');
      form.reset();
      if (formWrapper) formWrapper.style.display = 'none';
      if (status) {
        status.style.display = 'block';
        if (typeof status.scrollIntoView === 'function') {
          status.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    })
    .catch(() => {
      setStatus('Something went wrong. Please try again.', 'error');
    })
    .finally(() => {
      if (submitBtn) submitBtn.disabled = false;
    });
  });
};

// Initialize application form if it exists
initApplicationForm();
