/* ==========================================================================
   Aether Life Insurance Portal System - JavaScript Application Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPremiumCalculator();
  initNeedsWizard();
  initPolicyFilters();
  initClaimTracker();
  initFaqAccordion();
  initModalHandlers();
  animateHeroStats();
});

/* ==========================================================================
   1. Premium Calculator Engine
   ========================================================================== */
function initPremiumCalculator() {
  const ageSlider = document.getElementById('calc-age');
  const ageVal = document.getElementById('age-val');
  
  const coverageSlider = document.getElementById('calc-coverage');
  const coverageVal = document.getElementById('coverage-val');
  
  const termSelect = document.getElementById('calc-term');
  const genderRadios = document.getElementsByName('gender');
  const smokerRadios = document.getElementsByName('smoker');
  const healthRadios = document.getElementsByName('health');
  
  const riderCi = document.getElementById('rider-ci');
  const riderAdb = document.getElementById('rider-adb');
  const riderWop = document.getElementById('rider-wop');
  
  const frequencyRadios = document.getElementsByName('frequency');

  // Value display sync
  if (ageSlider && ageVal) {
    ageSlider.addEventListener('input', (e) => {
      ageVal.textContent = e.target.value;
      calculatePremium();
    });
  }

  if (coverageSlider && coverageVal) {
    coverageSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      coverageVal.textContent = '$' + val.toLocaleString();
      calculatePremium();
    });
  }

  // Attach change listeners to all controls
  const inputs = [
    termSelect, riderCi, riderAdb, riderWop
  ];
  inputs.forEach(el => {
    if (el) el.addEventListener('change', calculatePremium);
  });

  [genderRadios, smokerRadios, healthRadios, frequencyRadios].forEach(group => {
    group.forEach(radio => radio.addEventListener('change', calculatePremium));
  });

  // Initial calculation
  calculatePremium();
}

function calculatePremium() {
  const age = parseInt(document.getElementById('calc-age').value) || 30;
  const coverage = parseInt(document.getElementById('calc-coverage').value) || 500000;
  const term = document.getElementById('calc-term').value || '20';
  
  const gender = getSelectedRadioValue('gender') || 'male';
  const smoker = getSelectedRadioValue('smoker') || 'no';
  const health = getSelectedRadioValue('health') || 'preferred';
  const frequency = getSelectedRadioValue('frequency') || 'monthly';

  // Base calculation per $1,000 coverage
  const saUnits = coverage / 1000;
  
  // Actuarial Exponential Base Rate per $1k
  let baseRate = (gender === 'male')
    ? 0.45 * Math.exp(0.045 * (age - 18))
    : 0.38 * Math.exp(0.044 * (age - 18));

  // Term duration multiplier
  let termMultiplier = 1.28;
  switch (term) {
    case '10': termMultiplier = 1.00; break;
    case '15': termMultiplier = 1.12; break;
    case '20': termMultiplier = 1.28; break;
    case '30': termMultiplier = 1.65; break;
    case 'whole': termMultiplier = 3.85; break;
  }

  // Health risk class multiplier
  let healthMultiplier = 1.00;
  switch (health) {
    case 'super_preferred': healthMultiplier = 0.85; break;
    case 'preferred': healthMultiplier = 1.00; break;
    case 'standard': healthMultiplier = 1.25; break;
    case 'substandard': healthMultiplier = 1.65; break;
  }

  // Tobacco multiplier
  const smokerMultiplier = (smoker === 'yes') ? 2.20 : 1.00;

  // Calculate annual base premium
  let annualBase = saUnits * baseRate * termMultiplier * healthMultiplier * smokerMultiplier;

  // Riders calculation
  let ridersCostAnnual = 0;
  const ciChecked = document.getElementById('rider-ci')?.checked;
  const adbChecked = document.getElementById('rider-adb')?.checked;
  const wopChecked = document.getElementById('rider-wop')?.checked;

  if (ciChecked) ridersCostAnnual += saUnits * 0.18;   // Critical Illness
  if (adbChecked) ridersCostAnnual += saUnits * 0.08;  // Accidental Death
  if (wopChecked) ridersCostAnnual += saUnits * 0.05;  // Waiver of Premium

  const totalAnnual = annualBase + ridersCostAnnual;
  const totalMonthly = totalAnnual / 12;

  // Payment Frequency & Discount
  let displayPrice = 0;
  let periodText = '/ month';

  if (frequency === 'annual') {
    // 5% Annual payment discount
    displayPrice = Math.round(totalAnnual * 0.95);
    periodText = '/ year (5% discount)';
  } else {
    displayPrice = Math.round(totalMonthly);
    periodText = '/ month';
  }

  // Tax Savings Estimation (Approx 20% bracket)
  const estTaxSavings = Math.round(totalAnnual * 0.20);

  // Update DOM Elements
  const priceDisplay = document.getElementById('calculated-price');
  const periodDisplay = document.getElementById('calculated-period');
  const basePremDisplay = document.getElementById('breakdown-base');
  const riderPremDisplay = document.getElementById('breakdown-riders');
  const taxSavingsDisplay = document.getElementById('breakdown-tax');

  if (priceDisplay) priceDisplay.textContent = '$' + displayPrice.toLocaleString();
  if (periodDisplay) periodDisplay.textContent = periodText;
  if (basePremDisplay) basePremDisplay.textContent = '$' + Math.round(annualBase / 12).toLocaleString() + '/mo';
  if (riderPremDisplay) riderPremDisplay.textContent = '$' + Math.round(ridersCostAnnual / 12).toLocaleString() + '/mo';
  if (taxSavingsDisplay) taxSavingsDisplay.textContent = '$' + estTaxSavings.toLocaleString() + '/yr';
}

function getSelectedRadioValue(name) {
  const radio = document.querySelector(`input[name="${name}"]:checked`);
  return radio ? radio.value : null;
}


/* ==========================================================================
   2. DIME Needs Assessment Wizard
   ========================================================================== */
let currentQuizStep = 1;

function initNeedsWizard() {
  const nextBtn = document.getElementById('quiz-next-btn');
  const prevBtn = document.getElementById('quiz-prev-btn');
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentQuizStep < 4) {
        currentQuizStep++;
        updateQuizStep();
      } else {
        calculateNeeds();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentQuizStep > 1) {
        currentQuizStep--;
        updateQuizStep();
      }
    });
  }
}

function updateQuizStep() {
  const steps = document.querySelectorAll('.quiz-step');
  const progressFill = document.querySelector('.quiz-progress-fill');
  const prevBtn = document.getElementById('quiz-prev-btn');
  const nextBtn = document.getElementById('quiz-next-btn');

  steps.forEach((step, idx) => {
    if (idx + 1 === currentQuizStep) {
      step.classList.add('active');
    } else {
      step.classList.remove('active');
    }
  });

  if (progressFill) {
    progressFill.style.width = (currentQuizStep / 4 * 100) + '%';
  }

  if (prevBtn) {
    prevBtn.style.display = (currentQuizStep === 1) ? 'none' : 'inline-flex';
  }

  if (nextBtn) {
    nextBtn.textContent = (currentQuizStep === 4) ? 'Calculate Coverage Need' : 'Next Step →';
  }
}

function calculateNeeds() {
  const debt = parseFloat(document.getElementById('quiz-debt')?.value) || 0;
  const income = parseFloat(document.getElementById('quiz-income')?.value) || 0;
  const years = parseFloat(document.getElementById('quiz-years')?.value) || 10;
  const mortgage = parseFloat(document.getElementById('quiz-mortgage')?.value) || 0;
  const kids = parseFloat(document.getElementById('quiz-kids')?.value) || 0;
  const savings = parseFloat(document.getElementById('quiz-savings')?.value) || 0;

  // DIME Formula
  const funeralCost = 15000;
  const totalDebt = debt + funeralCost;
  const totalIncomeReplacement = income * years;
  const totalMortgage = mortgage;
  const totalEducation = kids * 100000; // $100k per child baseline

  const recommendedCoverage = Math.max(100000, (totalDebt + totalIncomeReplacement + totalMortgage + totalEducation - savings));

  // Open modal with recommendation
  showModal('Recommended Life Insurance Coverage', `
    <div style="text-align: center; padding: 1rem 0;">
      <div style="font-size: 0.9rem; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700;">DIME Method Analysis</div>
      <div style="font-size: 3.2rem; font-family: Outfit, sans-serif; font-weight: 800; color: #10B981; margin: 0.5rem 0;">$${Math.round(recommendedCoverage).toLocaleString()}</div>
      <p style="color: #9CA3AF; max-width: 440px; margin: 0 auto 1.5rem;">Based on your financial obligations, income replacement goals for ${years} years, and education funds for ${kids} children.</p>
      
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 1rem; text-align: left; margin-bottom: 1.5rem; font-size: 0.9rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: #9CA3AF;">Debts & Final Expenses:</span>
          <strong>$${totalDebt.toLocaleString()}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: #9CA3AF;">Income Replacement (${years} yrs):</span>
          <strong>$${totalIncomeReplacement.toLocaleString()}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: #9CA3AF;">Mortgage Balance:</span>
          <strong>$${totalMortgage.toLocaleString()}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: #9CA3AF;">Education Provision:</span>
          <strong>$${totalEducation.toLocaleString()}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; color: #EF4444;">
          <span>Less Current Savings/Assets:</span>
          <strong>-$${savings.toLocaleString()}</strong>
        </div>
      </div>

      <button class="btn btn-primary" style="width: 100%; font-size: 1rem;" onclick="applyCoverageToCalculator(${Math.round(recommendedCoverage)})">Apply to Instant Calculator</button>
    </div>
  `);
}

window.applyCoverageToCalculator = function(amount) {
  const coverageSlider = document.getElementById('calc-coverage');
  if (coverageSlider) {
    coverageSlider.value = Math.min(amount, 2000000);
    const coverageVal = document.getElementById('coverage-val');
    if (coverageVal) coverageVal.textContent = '$' + parseInt(coverageSlider.value).toLocaleString();
    calculatePremium();
  }
  closeModal();
  document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
};


/* ==========================================================================
   3. Policy Matrix Filters
   ========================================================================== */
function initPolicyFilters() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const policyCards = document.querySelectorAll('.policy-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      policyCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.3s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}


/* ==========================================================================
   4. Claim Tracker Simulation
   ========================================================================== */
function initClaimTracker() {
  const searchBtn = document.getElementById('track-claim-btn');
  const input = document.getElementById('claim-id-input');

  if (searchBtn && input) {
    searchBtn.addEventListener('click', () => {
      const claimId = input.value.trim() || 'CLM-88420';
      simulateClaimStatus(claimId);
    });
  }
}

function simulateClaimStatus(id) {
  const timelineItems = document.querySelectorAll('.timeline-item');
  timelineItems.forEach(item => item.classList.remove('active'));

  // Highlight step 1 and step 2
  timelineItems[0]?.classList.add('active');
  
  setTimeout(() => {
    timelineItems[1]?.classList.add('active');
  }, 400);

  setTimeout(() => {
    timelineItems[2]?.classList.add('active');
  }, 800);

  const resultContainer = document.getElementById('claim-result-box');
  if (resultContainer) {
    resultContainer.innerHTML = `
      <div style="margin-top: 1.5rem; padding: 1.25rem; background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.3); border-radius: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="color: #10B981;">Claim Ref: ${id.toUpperCase()}</strong>
          <span class="badge">In Audit Review</span>
        </div>
        <p style="font-size: 0.88rem; color: #9CA3AF; margin-top: 0.5rem;">Documents verified. Verification officer assigned. Estimated payout within 2 business days.</p>
      </div>
    `;
  }
}


/* ==========================================================================
   5. FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all others
      faqItems.forEach(i => i.classList.remove('open'));

      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });
}


/* ==========================================================================
   6. Modal System
   ========================================================================== */
function initModalHandlers() {
  const closeBtn = document.getElementById('modal-close-btn');
  const backdrop = document.getElementById('modal-backdrop');

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
  }

  // Quote Generation Button
  const getQuoteBtn = document.getElementById('get-quote-btn');
  if (getQuoteBtn) {
    getQuoteBtn.addEventListener('click', () => {
      const price = document.getElementById('calculated-price')?.textContent || '$45';
      const period = document.getElementById('calculated-period')?.textContent || '/ month';
      const coverage = document.getElementById('coverage-val')?.textContent || '$500,000';
      const age = document.getElementById('calc-age')?.value || '30';
      const term = document.getElementById('calc-term')?.value || '20';
      const quoteId = 'ATH-' + Math.floor(100000 + Math.random() * 900000);

      showModal('Your Instant Policy Quote Locked!', `
        <div style="text-align: center; padding: 1rem 0;">
          <div style="display: inline-block; background: rgba(16,185,129,0.15); border: 1px solid #10B981; border-radius: 999px; padding: 0.35rem 1.25rem; font-size: 0.85rem; color: #10B981; font-weight: 700; margin-bottom: 1rem;">
            QUOTE REF: ${quoteId}
          </div>
          <h3 style="font-size: 1.8rem; margin-bottom: 0.5rem;">Rate Locked for 30 Days</h3>
          <div style="font-size: 3rem; font-family: Outfit, sans-serif; font-weight: 800; color: #10B981; line-height: 1;">
            ${price} <span style="font-size: 1rem; color: #9CA3AF;">${period}</span>
          </div>
          <p style="color: #9CA3AF; font-size: 0.95rem; margin: 1rem 0 1.5rem;">Coverage of <strong>${coverage}</strong> for a <strong>${term}-Year Term</strong> policy (Age ${age}).</p>

          <form style="display: flex; flex-direction: column; gap: 0.8rem; text-align: left;" onsubmit="event.preventDefault(); alert('Application Submitted Successfully! An advisor will reach out shortly.'); closeModal();">
            <div>
              <label style="font-size: 0.85rem; font-weight: 600; color: #9CA3AF;">Full Name</label>
              <input type="text" class="input-field" placeholder="John Doe" required>
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600; color: #9CA3AF;">Email Address</label>
              <input type="email" class="input-field" placeholder="john@example.com" required>
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600; color: #9CA3AF;">Phone Number</label>
              <input type="tel" class="input-field" placeholder="+1 (555) 000-0000" required>
            </div>
            <button type="submit" class="btn btn-gold" style="width: 100%; margin-top: 0.5rem; font-size: 1.05rem;">Proceed to Underwriting Application →</button>
          </form>
        </div>
      `);
    });
  }
}

function showModal(title, bodyHtml) {
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const backdrop = document.getElementById('modal-backdrop');

  if (modalTitle) modalTitle.textContent = title;
  if (modalBody) modalBody.innerHTML = bodyHtml;
  if (backdrop) backdrop.classList.add('active');
}

window.closeModal = function() {
  const backdrop = document.getElementById('modal-backdrop');
  if (backdrop) backdrop.classList.remove('active');
};


/* ==========================================================================
   7. Hero Counter Animation
   ========================================================================== */
function animateHeroStats() {
  const statNums = document.querySelectorAll('.stat-num');
  
  statNums.forEach(el => {
    const target = parseInt(el.dataset.target) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    let count = 0;
    const duration = 1500;
    const stepTime = Math.max(10, Math.floor(duration / Math.max(target, 100)));

    const timer = setInterval(() => {
      count += Math.ceil(target / (duration / stepTime));
      if (count >= target) {
        count = target;
        clearInterval(timer);
      }
      el.textContent = prefix + count.toLocaleString() + suffix;
    }, stepTime);
  });
}
