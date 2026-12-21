/* =====================================================
   DKS Track Days , Landing Page Logic (evergreen)
   - Multi-step form navigation
   - Live price calculator
   - Validation
   - Google Form submission + CardCom redirect
   ===================================================== */

'use strict';

/* ====== I18N ====== */
const LANG_CYCLE = ['he', 'en', 'ru', 'ar'];
const LANG_LABELS = { he: 'HE', en: 'EN', ru: 'RU', ar: 'AR' };
const RTL_LANGS = new Set(['he', 'ar']);
const STORAGE_KEY = 'dks-trackdays-lang';

const I18N_BREAKDOWN = {
  carTrack: { he: 'כניסה ליום מסלול', en: 'Track day entry', ru: 'Вход на трек-день', ar: 'دخول يوم الحلبة' },
  carPad:   { he: 'מגרש בלבד', en: 'Pad only', ru: 'Только площадка', ar: 'الساحة فقط' },
  addDriver:  { he: 'נהג נוסף', en: 'Additional driver', ru: 'Доп. водитель', ar: 'سائق إضافي' },
  helmet1:    { he: 'השכרת קסדה לנהג ראשי', en: 'Helmet rental (primary)', ru: 'Аренда шлема (осн.)', ar: 'استئجار خوذة (رئيسي)' },
  helmet2:    { he: 'השכרת קסדה לנהג נוסף', en: 'Helmet rental (additional)', ru: 'Аренда шлема (доп.)', ar: 'استئجار خوذة (إضافي)' }
};

const I18N_STATUS = {
  success: {
    he: { icon: '✅', title: 'תשלום בוצע. ההרשמה אושרה.', msg: 'תקבל אישור באימייל. נתראה במסלול. בלי גבולות, רק עשן.' },
    en: { icon: '✅', title: 'Payment successful. Registration confirmed.', msg: 'You\'ll receive an email confirmation. See you on the track. No limits, just smoke.' },
    ru: { icon: '✅', title: 'Оплата прошла. Регистрация подтверждена.', msg: 'Вы получите подтверждение по email. Увидимся на трассе.' },
    ar: { icon: '✅', title: 'تم الدفع. التسجيل مؤكد.', msg: 'ستصلك رسالة تأكيد بالبريد. نراك في المضمار.' }
  },
  failed: {
    he: { icon: '⚠️', title: 'התשלום לא הצליח.', msg: 'נסה שוב או צור קשר 053-775-7323. ההרשמה לא נקלטה.' },
    en: { icon: '⚠️', title: 'Payment failed.', msg: 'Try again or call 053-775-7323. Registration was not saved.' },
    ru: { icon: '⚠️', title: 'Оплата не прошла.', msg: 'Попробуйте снова или позвоните 053-775-7323. Регистрация не сохранена.' },
    ar: { icon: '⚠️', title: 'فشل الدفع.', msg: 'حاول مرة أخرى أو اتصل بـ 053-775-7323. لم يتم حفظ التسجيل.' }
  },
  cancel: {
    he: { icon: 'ℹ️', title: 'התשלום בוטל.', msg: 'אפשר לחזור ולמלא טופס שוב. אם יש שאלה, 053-775-7323.' },
    en: { icon: 'ℹ️', title: 'Payment canceled.', msg: 'You can fill in the form again. Questions? 053-775-7323.' },
    ru: { icon: 'ℹ️', title: 'Оплата отменена.', msg: 'Можно заполнить форму снова. Вопросы? 053-775-7323.' },
    ar: { icon: 'ℹ️', title: 'تم إلغاء الدفع.', msg: 'يمكنك ملء النموذج مرة أخرى. أسئلة؟ 053-775-7323.' }
  }
};

const I18N_ALERTS = {
  backendNotConfigured: {
    he: 'שגיאה: ה-Backend עוד לא הוגדר. צור קשר ב-053-775-7323.',
    en: 'Error: backend not configured. Call 053-775-7323.',
    ru: 'Ошибка: бэкенд не настроен. Позвоните 053-775-7323.',
    ar: 'خطأ: الواجهة الخلفية غير مُعدّة. اتصل بـ 053-775-7323.'
  },
  submitting: { he: 'שולח...', en: 'Sending...', ru: 'Отправка...', ar: 'جاري الإرسال...' },
  submitBtn: { he: 'שלח ועבור לתשלום', en: 'Submit & pay', ru: 'Отправить и оплатить', ar: 'إرسال والدفع' },
  generalError: {
    he: 'לא הצלחנו לעבד את הרישום',
    en: 'Could not process registration',
    ru: 'Не удалось обработать регистрацию',
    ar: 'تعذر معالجة التسجيل'
  },
  matrixWarn: {
    he: amt => `שים לב, סכום ${amt} ₪ לא תואם למטריצה. צור קשר 053-775-7323`,
    en: amt => `Note: amount ₪${amt} not in price matrix. Call 053-775-7323`,
    ru: amt => `Внимание: сумма ₪${amt} не в матрице. Звоните 053-775-7323`,
    ar: amt => `تنبيه: المبلغ ₪${amt} غير ضمن المصفوفة. اتصل بـ 053-775-7323`
  }
};

let currentLang = 'he';

function getStoredLang() {
  try { return localStorage.getItem(STORAGE_KEY) || 'he'; } catch { return 'he'; }
}
function setStoredLang(lang) {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
}

function applyLanguage(lang) {
  if (!LANG_CYCLE.includes(lang)) lang = 'he';
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL_LANGS.has(lang) ? 'rtl' : 'ltr';

  // Update all elements with data-{lang} attributes
  document.querySelectorAll('[data-he]').forEach(el => {
    const val = el.getAttribute('data-' + lang);
    if (val !== null) el.innerHTML = val;
  });

  // Update placeholders
  document.querySelectorAll('[data-placeholder-he]').forEach(el => {
    const val = el.getAttribute('data-placeholder-' + lang);
    if (val !== null) el.placeholder = val;
  });

  // Update localized aria-labels (e.g. hamburger menu)
  document.querySelectorAll('[data-aria-label-he]').forEach(el => {
    const val = el.getAttribute('data-aria-label-' + lang);
    if (val !== null) el.setAttribute('aria-label', val);
  });

  // Show CURRENT language code on the toggle button
  document.querySelectorAll('[data-cur-lang]').forEach(el => {
    el.textContent = LANG_LABELS[lang];
  });

  // Mark currently selected item in menus
  document.querySelectorAll('.lang-menu button[data-lang]').forEach(btn => {
    if (btn.getAttribute('data-lang') === lang) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  setStoredLang(lang);

  // Re-render dynamic parts (price breakdown)
  if (typeof updatePriceDisplay === 'function') updatePriceDisplay();
  // Re-render status banner if visible
  if (typeof refreshStatusBannerLang === 'function') refreshStatusBannerLang();
}

/* ====== LANGUAGE MENU OPEN/CLOSE ====== */
function closeAllLangMenus() {
  document.querySelectorAll('.lang-wrap').forEach(wrap => {
    const menu = wrap.querySelector('.lang-menu');
    const trigger = wrap.querySelector('.lang-toggle, .lang-float');
    if (menu) menu.hidden = true;
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  });
}

function toggleLangMenu(wrap) {
  const menu = wrap.querySelector('.lang-menu');
  const trigger = wrap.querySelector('.lang-toggle, .lang-float');
  if (!menu || !trigger) return;
  const isOpen = !menu.hidden;
  closeAllLangMenus();
  if (!isOpen) {
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  }
}

document.addEventListener('click', e => {
  // Click on language item inside a menu
  const langItem = e.target.closest('.lang-menu button[data-lang]');
  if (langItem) {
    applyLanguage(langItem.getAttribute('data-lang'));
    closeAllLangMenus();
    return;
  }
  // Click on toggle/float button to open/close menu
  const trigger = e.target.closest('.lang-wrap .lang-toggle, .lang-wrap .lang-float');
  if (trigger) {
    const wrap = trigger.closest('.lang-wrap');
    if (wrap) toggleLangMenu(wrap);
    return;
  }
  // Click outside any menu , close all
  if (!e.target.closest('.lang-wrap')) {
    closeAllLangMenus();
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAllLangMenus();
});

/* ====== CONFIG ====== */
/*
 * הקמה:
 * 1. יוצרים Apps Script לפי ההוראות בקובץ 05_apps_script_create_form.js
 * 2. מפעילים createDksTrackDayForm() פעם אחת (Run בדף ה-Apps Script)
 * 3. Deploy as Web App > Anyone, ומעתיקים את ה-URL
 * 4. מעדכנים CONFIG.appsScriptUrl למטה
 * 5. Push update ל-GitHub
 */
const CONFIG = {
  // Apps Script Web App URL , מעבד הכל (שמירה ל-Form + יצירת LP CardCom)
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbyX80BdKV6fdp7ylZwmIKVSQOGWLQugqnoEs57EiViBZNdN5zI0U08qsVyo1iebB6N7ow/exec',

  pricing: {
    // Track days are private customer cars only (Paul, 03/08/26) , no DKS car rentals here.
    base: { track: 500, pad: 350 },
    addons: { additionalDriver: 250, helmetRental: 50 },
    deposit: 50
  },

  // Pre-validated matrix removed: the CardCom proxy creates LPs dynamically per-customer (any amount).
  validMatrixPrices: null
};

/* ====== AUTO-HIDE PAST DATES ======
   Cards carry data-date, form options carry the date as the value prefix.
   Anything before today disappears on load, so past dates never stay bookable
   even if the HTML isn't cleaned manually. Counters update to match. */
(function hidePastDates() {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD, string compare works
  document.querySelectorAll('.date-card[data-date]').forEach(card => {
    if (card.dataset.date < today) card.remove();
  });
  document.querySelectorAll('.dates-month').forEach(month => {
    if (!month.querySelector('.date-card')) month.remove();
  });
  document.querySelectorAll('select[name="eventDate"] option[value]').forEach(opt => {
    const d = opt.value.split('|')[0];
    if (d && d < today) opt.remove();
  });
  // Sync the two counters with what actually remains
  const left = document.querySelectorAll('.date-card[data-date]').length;
  const stat = document.getElementById('stat-days-left');
  if (stat) stat.textContent = String(left);
  // Replace the LAST number (the date count) - the first number is the year "2026"
  const eyebrow = document.getElementById('dates-eyebrow');
  const countRe = /\d+(?!.*\d)/;
  if (eyebrow) {
    LANG_CYCLE.forEach(l => {
      const v = eyebrow.getAttribute('data-' + l);
      if (v) eyebrow.setAttribute('data-' + l, v.replace(countRe, String(left)));
    });
    eyebrow.textContent = eyebrow.textContent.replace(countRe, String(left));
  }
})();

/* ====== DOM REFERENCES ====== */
const form = document.getElementById('registration-form');
const steps = document.querySelectorAll('.form-step');
const progressSteps = document.querySelectorAll('.progress-step');

/* ====== MULTI-STEP NAVIGATION ====== */
function showStep(stepNumber) {
  steps.forEach(s => s.classList.toggle('active', Number(s.dataset.step) === stepNumber));
  progressSteps.forEach(p => {
    const num = Number(p.dataset.step);
    p.classList.toggle('active', num === stepNumber);
    p.classList.toggle('done', num < stepNumber);
  });
  // Scroll to top of form section smoothly
  document.getElementById('form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.querySelectorAll('.btn-next').forEach(btn => {
  btn.addEventListener('click', () => {
    const currentStep = Number(btn.closest('.form-step').dataset.step);
    if (validateStep(currentStep)) {
      showStep(Number(btn.dataset.target));
    }
  });
});
document.querySelectorAll('.btn-back').forEach(btn => {
  btn.addEventListener('click', () => showStep(Number(btn.dataset.target)));
});

/* ====== VALIDATION ====== */
function validateStep(stepNumber) {
  const step = document.querySelector(`.form-step[data-step="${stepNumber}"]`);
  const inputs = step.querySelectorAll('input[required], select[required]');
  let valid = true;
  const errors = new Set();

  inputs.forEach(input => {
    // For radio groups, check if any in the group is checked
    if (input.type === 'radio') {
      const groupChecked = step.querySelector(`input[name="${input.name}"]:checked`);
      if (!groupChecked) {
        errors.add(input.name);
        valid = false;
      }
      return;
    }

    if (!input.checkValidity()) {
      input.classList.add('invalid');
      errors.add(input.name);
      const errEl = step.querySelector(`[data-error="${input.name}"]`);
      if (errEl) errEl.classList.add('show');
      valid = false;
    } else {
      input.classList.remove('invalid');
      const errEl = step.querySelector(`[data-error="${input.name}"]`);
      if (errEl) errEl.classList.remove('show');
    }
  });

  if (!valid) {
    const firstInvalid = step.querySelector('.invalid, input[required]:not(:checked)');
    if (firstInvalid && firstInvalid.scrollIntoView) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
  return valid;
}

// Live validation feedback
form.addEventListener('input', e => {
  const t = e.target;
  if (t.matches('input, select, textarea') && t.classList.contains('invalid') && t.checkValidity()) {
    t.classList.remove('invalid');
    const errEl = t.closest('label')?.querySelector('.error-msg');
    if (errEl) errEl.classList.remove('show');
  }
});

/* ====== CONDITIONAL FIELDS (Progressive Disclosure) ====== */
function syncConditionalFields() {
  const additionalDriver = form.querySelector('input[name="additionalDriver"]:checked')?.value;
  const isYes = additionalDriver === 'yes';
  document.getElementById('additional-driver-fields').hidden = !isYes;
  document.getElementById('helmet-secondary-group').hidden = !isYes;
}
form.addEventListener('change', syncConditionalFields);

/* ====== LIVE PRICE CALCULATOR ====== */
function collectFormData() {
  const data = {};
  ['carClass', 'additionalDriver', 'helmetPrimary', 'helmetSecondary', 'paymentOption']
    .forEach(name => {
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      data[name] = checked ? checked.value : null;
    });
  return data;
}

const CAR_LABEL_KEY = {
  track: 'carTrack',
  pad:   'carPad'
};

function calculatePrice(d) {
  const breakdown = [];
  const L = key => I18N_BREAKDOWN[key][currentLang] || I18N_BREAKDOWN[key].he;
  const carKey = (d.carClass && CONFIG.pricing.base[d.carClass] != null) ? d.carClass : 'regular';
  let total = CONFIG.pricing.base[carKey];
  breakdown.push({
    label: L(CAR_LABEL_KEY[carKey]),
    amount: total
  });

  if (d.additionalDriver === 'yes') {
    const addAmount = CONFIG.pricing.addons.additionalDriver;
    total += addAmount;
    breakdown.push({ label: L('addDriver'), amount: addAmount });

    if (d.helmetSecondary === 'yes') {
      total += CONFIG.pricing.addons.helmetRental;
      breakdown.push({ label: L('helmet2'), amount: CONFIG.pricing.addons.helmetRental });
    }
  }

  if (d.helmetPrimary === 'yes') {
    total += CONFIG.pricing.addons.helmetRental;
    breakdown.push({ label: L('helmet1'), amount: CONFIG.pricing.addons.helmetRental });
  }

  const payNow = d.paymentOption === 'full' ? total : CONFIG.pricing.deposit;
  const payLater = d.paymentOption === 'full' ? 0 : Math.max(0, total - CONFIG.pricing.deposit);
  const validPrice = CONFIG.validMatrixPrices ? CONFIG.validMatrixPrices.includes(total) : true;

  return { total, payNow, payLater, breakdown, validPrice };
}

function updatePriceDisplay() {
  const data = collectFormData();
  const result = calculatePrice(data);

  document.getElementById('total-price').textContent = `${result.total} ₪`;
  document.getElementById('pay-now').textContent = `${result.payNow} ₪`;
  document.getElementById('pay-later').textContent = `${result.payLater} ₪`;

  // Full price label on payment-tile
  const fullDisp = document.getElementById('full-price-display');
  if (fullDisp) fullDisp.textContent = `${result.total} ₪`;

  // Breakdown list
  const list = document.getElementById('breakdown-list');
  list.innerHTML = result.breakdown
    .map(item => `<li><span>${item.label}</span><span>${item.amount} ₪</span></li>`)
    .join('');

  // Warning if not in matrix
  const warn = document.getElementById('warning');
  if (!result.validPrice) {
    warn.hidden = false;
    const fn = I18N_ALERTS.matrixWarn[currentLang] || I18N_ALERTS.matrixWarn.he;
    warn.textContent = fn(result.total);
  } else {
    warn.hidden = true;
  }
}

// Recalculate on every form change
form.addEventListener('change', updatePriceDisplay);
form.addEventListener('input', updatePriceDisplay);

/* ====== SUBMIT: Apps Script proxy (saves to Form + creates CardCom LP) ====== */
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validateStep(3)) return;

  const submitBtn = form.querySelector('.btn-submit');
  submitBtn.disabled = true;
  submitBtn.textContent = I18N_ALERTS.submitting[currentLang] || I18N_ALERTS.submitting.he;

  const data = collectFormData();
  const priceResult = calculatePrice(data);
  const formData = new FormData(form);

  if (!CONFIG.appsScriptUrl || CONFIG.appsScriptUrl.includes('PLACEHOLDER')) {
    alert(I18N_ALERTS.backendNotConfigured[currentLang] || I18N_ALERTS.backendNotConfigured.he);
    submitBtn.disabled = false;
    submitBtn.textContent = I18N_ALERTS.submitBtn[currentLang] || I18N_ALERTS.submitBtn.he;
    return;
  }

  // Build single payload for Apps Script (saves to Form + creates LP)
  const payload = {
    fullName: formData.get('fullName') || '',
    idNumber: formData.get('idNumber') || '',
    phone: formData.get('phone') || '',
    email: formData.get('email') || '',
    racingLicense: formData.get('racingLicense') || '',
    eventDate: formData.get('eventDate') || '',
    carClass: formData.get('carClass') || '',
    additionalDriver: formData.get('additionalDriver') || '',
    additionalName: formData.get('additionalName') || '',
    additionalId: formData.get('additionalId') || '',
    additionalLicense: formData.get('additionalLicense') || '',
    helmetPrimary: formData.get('helmetPrimary') || '',
    helmetSecondary: formData.get('helmetSecondary') || '',
    paymentOption: formData.get('paymentOption') || 'deposit',
    notes: formData.get('notes') || '',
    calculatedTotal: priceResult.total
  };

  try {
    const response = await fetch(CONFIG.appsScriptUrl, {
      method: 'POST',
      // Apps Script Web Apps prefer text/plain for cross-origin POSTs to avoid CORS preflight
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });

    const result = await response.json();

    if (!result.ok) {
      throw new Error(result.error || 'שגיאה בעיבוד ההרשמה');
    }

    // Redirect to CardCom payment page
    window.location.href = result.lpUrl;

  } catch (err) {
    console.error('Submission error:', err);
    const generalMsg = I18N_ALERTS.generalError[currentLang] || I18N_ALERTS.generalError.he;
    alert((err.message || generalMsg) + '\n053-775-7323');
    submitBtn.disabled = false;
    submitBtn.textContent = I18N_ALERTS.submitBtn[currentLang] || I18N_ALERTS.submitBtn.he;
  }
});

/* ====== STATUS BANNER (post-CardCom redirect) ====== */
let _currentStatusKey = null;

function refreshStatusBannerLang() {
  if (!_currentStatusKey) return;
  const banner = document.getElementById('status-banner');
  if (!banner || banner.hidden) return;
  const s = (I18N_STATUS[_currentStatusKey] || {})[currentLang] || (I18N_STATUS[_currentStatusKey] || {}).he;
  if (!s) return;
  document.getElementById('status-icon').textContent = s.icon;
  document.getElementById('status-title').textContent = s.title;
  document.getElementById('status-msg').textContent = s.msg;
}

function showStatusBanner() {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status');
  if (!status || !I18N_STATUS[status]) return;

  const banner = document.getElementById('status-banner');
  const closeBtn = document.getElementById('status-close');
  if (!banner) return;

  _currentStatusKey = status;
  banner.classList.add(status);
  banner.hidden = false;
  refreshStatusBannerLang();

  closeBtn.addEventListener('click', () => {
    banner.hidden = true;
    _currentStatusKey = null;
  });
}

/* ====== REVEAL ON SCROLL ====== */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || els.length === 0) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
  els.forEach(el => obs.observe(el));
}

/* ====== HAMBURGER / MOBILE MENU ====== */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!hamburger || !menu) return;
  hamburger.addEventListener('click', () => {
    const opened = menu.classList.toggle('open');
    hamburger.classList.toggle('open', opened);
    hamburger.setAttribute('aria-expanded', opened ? 'true' : 'false');
  });
}
window.closeMobile = function () {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (hamburger) {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  if (menu) menu.classList.remove('open');
};

/* ====== PRESELECT A DATE ======
   Links with data-pick-date, or ?date=YYYY-MM-DD in the page address,
   choose that date in the form so the customer lands on it ready to register. */
function pickDate(iso) {
  const sel = document.querySelector('select[name="eventDate"]');
  if (!sel || !iso) return false;
  const opt = Array.from(sel.options).find(o => o.value.split('|')[0] === iso);
  if (!opt) return false;
  sel.value = opt.value;
  sel.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}
document.querySelectorAll('[data-pick-date]').forEach(a => {
  a.addEventListener('click', () => pickDate(a.dataset.pickDate));
});
(function preselectFromUrl() {
  const iso = new URLSearchParams(window.location.search).get('date');
  if (iso && pickDate(iso)) {
    const f = document.getElementById('form');
    if (f) setTimeout(() => f.scrollIntoView({ behavior: 'smooth' }), 300);
  }
})();

/* ====== INIT ====== */
applyLanguage(getStoredLang());
syncConditionalFields();
updatePriceDisplay();
showStatusBanner();
initReveal();
initHamburger();
