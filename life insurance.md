# Comprehensive Life Insurance Domain Guide & Technical Blueprint

---

## 1. Executive Summary & Overview

Life insurance is a financial contract between a policyholder and an insurance carrier, wherein the carrier guarantees payment of a designated death benefit to named beneficiaries upon the insured individual's death (or upon maturity in certain permanent policies), in exchange for regular premium payments.

This document serves as both a domain knowledge repository and the technical blueprint for the interactive **Life Insurance Portal & Quote Engine**.

---

## 2. Taxonomy of Life Insurance Products

```
                     ┌──────────────────────────────────────────┐
                     │          Life Insurance Products         │
                     └────────────────────┬─────────────────────┘
                                          │
                  ┌───────────────────────┴───────────────────────┐
                  ▼                                               ▼
     ┌─────────────────────────┐                     ┌─────────────────────────┐
     │ Temporary Coverage      │                     │ Permanent Coverage      │
     │ (Term Life)             │                     │ (Whole / Universal)     │
     └────────────┬────────────┘                     └────────────┬────────────┘
                  │                                               │
        ┌─────────┴─────────┐                           ┌─────────┴─────────┐
        ▼                   ▼                           ▼                   ▼
┌───────────────┐   ┌───────────────┐           ┌───────────────┐   ┌───────────────┐
│ Level Term    │   │ Decreasing    │           │ Whole Life    │   │ Universal     │
│ (10-30 Yrs)   │   │ (Mortgage)    │           │ (Guaranteed)  │   │ (Flexible)    │
└───────────────┘   └───────────────┘           └───────────────┘   └───────────────┘
```

### 2.1 Term Life Insurance
* **Description:** Provides coverage for a specified term (e.g., 10, 15, 20, 25, or 30 years).
* **Key Characteristics:** Pure risk protection; no cash accumulation; lower initial premiums.
* **Best Suited For:** Income replacement during child-rearing years, mortgage protection, debt payoff.

### 2.2 Whole Life Insurance
* **Description:** Permanent insurance covering the policyholder's entire lifetime (up to age 100 or 121).
* **Key Characteristics:** Fixed premiums, guaranteed cash value growth, guaranteed death benefit.
* **Best Suited For:** Estate planning, final expenses, wealth transfer.

### 2.3 Universal Life Insurance (UL)
* **Description:** Flexible permanent coverage combining death benefits with cash value growth tied to interest rates or equity indexes (Indexed Universal Life / IUL).
* **Key Characteristics:** Flexible premium payments, adjustable death benefit, market-linked cash growth potential.
* **Best Suited For:** Tax-deferred accumulation, flexible financial planning.

### 2.4 Unit-Linked Insurance Plans (ULIP) / Variable Life
* **Description:** Hybrid product where a portion of the premium pays for life cover and the remaining is invested in equity/debt funds.
* **Key Characteristics:** Investment risk borne by policyholder; market-driven returns.

---

## 3. Actuarial Premium Calculation Engine

### 3.1 Mathematical Premium Formula

The annual premium \( P \) is computed using actuarial principles factoring in baseline mortality, term duration risk, sum assured scaling, health class multipliers, and rider additions:

\[
P = \left( SA \times R_{base}(A, G) \times M_{term}(T) \times M_{health}(H) \times M_{smoker}(S) \right) + \sum R_{rider}
\]

Where:
* **\( SA \):** Sum Assured in units of $1,000 (\( SA = \frac{\text{Coverage Amount}}{1000} \)).
* **\( R_{base}(A, G) \):** Base annual rate per $1,000 coverage based on Age \( A \) and Gender \( G \):
  \[
  R_{base}(A, \text{Male}) = 0.45 \times e^{0.045 \times (A - 18)}
  \]
  \[
  R_{base}(A, \text{Female}) = 0.38 \times e^{0.044 \times (A - 18)}
  \]
* **\( M_{term}(T) \):** Term length adjustment multiplier:
  * 10 Years: \( 1.00 \)
  * 15 Years: \( 1.12 \)
  * 20 Years: \( 1.28 \)
  * 30 Years: \( 1.65 \)
  * Permanent / Whole Life: \( 3.80 \)
* **\( M_{health}(H) \):** Underwriting Risk Class Multiplier:
  * Super Preferred (Preferred Plus): \( 0.85 \)
  * Standard Preferred: \( 1.00 \)
  * Standard: \( 1.25 \)
  * Substandard (Table Rated): \( 1.60 \)
* **\( M_{smoker}(S) \):** Tobacco Usage Multiplier:
  * Non-Smoker: \( 1.00 \)
  * Tobacco User: \( 2.20 \)
* **\( \sum R_{rider} \):** Annual cost of selected rider add-ons (Critical Illness, Accidental Death, Disability Waiver).

### 3.2 Payment Frequency Factor
* Annual Payment: Discounted by 5% (\( \text{Monthly} \times 12 \times 0.95 \)).
* Monthly Payment: Standard monthly rate (\( \frac{P}{12} \)).

---

## 4. Underwriting & Risk Assessment Matrix

| Underwriting Category | Blood Pressure | BMI Index | Cholesterol Ratio | Family History | Tobacco Use |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Super Preferred** | \(\le 120/80\) | 18.5 – 24.9 | \(< 4.5\) | No cardiovascular history \(< 60\) | Clean \(> 5\) Yrs |
| **Preferred** | \(\le 130/85\) | 25.0 – 27.5 | \(< 5.5\) | No early cardiovascular death | Clean \(> 3\) Yrs |
| **Standard** | \(\le 140/90\) | 27.6 – 31.0 | \(< 6.5\) | Controlled condition allowed | Clean \(> 1\) Yr |
| **Substandard** | \(> 140/90\) | \(> 31.0\) | \(> 6.5\) | Pre-existing major conditions | Current smoker |

---

## 5. Standard Rider Add-ons

1. **Critical Illness Rider:** Pays a lump-sum advance on diagnosis of specified major illnesses (Cancer, Heart Attack, Stroke).
2. **Accidental Death Benefit (ADB) Rider:** Doubles or increases payout if death occurs due to an accident.
3. **Waiver of Premium (WOP) Rider:** Waives future premium obligations if the insured becomes totally and permanently disabled.
4. **Guaranteed Insurability Rider:** Permits purchasing additional coverage at specified age milestones without medical re-underwriting.

---

## 6. Coverage Needs Calculation (DIME Method)

To determine total optimal coverage amount \( C_{total} \):

\[
C_{total} = D + I + M + E - S
\]

* **D (Debt & Final Expenses):** Total short-term debts, credit cards, auto loans, personal loans + estimated funeral costs ($15,000).
* **I (Income Replacement):** Annual Gross Income \(\times\) Years of Support required (typically 10 to 20 years).
* **M (Mortgage Balance):** Remaining principal balance on home mortgages.
* **E (Education Expenses):** Expected total higher education cost for dependent children ($100,000 per child baseline).
* **S (Existing Assets/Savings):** Existing liquid investments, existing life insurance policies, savings accounts.

---

## 7. Claim Settlement Workflow

```
┌──────────────────────────────────────────────────────────┐
│ Step 1: Claim Intimation & Notice of Loss               │
│ Inform carrier via web portal or claims helpline.        │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│ Step 2: Document Submission                             │
│ Upload Death Certificate, Policy Document, Claimant ID,   │
│ Attending Physician Statement (APS).                    │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│ Step 3: Verification & Underwriting Audit                │
│ Verification of policy active status, contestability     │
│ period (2-year clause audit), cause of death.           │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────┐
│ Step 4: Claim Disbursement                              │
│ Lump-sum payout, annuity transfer, or tax-free electronic│
│ bank transfer within 3-5 business days.                  │
└──────────────────────────────────────────────────────────┘
```

---

## 8. Web Application Technical Architecture

* **UI Layer:** HTML5, CSS Grid, Flexbox, Custom Glassmorphic design variables, Google Fonts (`Outfit`, `Plus Jakarta Sans`).
* **Calculation Engine:** Client-side JavaScript ES6 (`app.js`) handling real-time actuarial formulas, DIME wizard steps, policy filtering, and interactive state management.
* **Accessibility & Responsiveness:** Mobile-first layout, high-contrast dark palette (`#0B0F19` deep space background, `#10B981` emerald success, `#F59E0B` radiant gold), custom interactive range sliders, responsive tables.
