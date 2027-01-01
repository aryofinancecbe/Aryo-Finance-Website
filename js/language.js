/**
 * Aryo Finance – Complete English & Tamil Language System
 * ========================================================
 * Persists preference in localStorage ("aryo_lang"), updates <html lang>,
 * translates all data-i18n, data-i18n-html, data-i18n-placeholder,
 * data-i18n-aria elements, toggles [data-lang-block] for long legal/about
 * copy, updates document.title/meta description, and re-applies SITE_CONFIG.
 */

(function initLanguageSystem() {
  "use strict";

  var STORAGE_KEY = "aryo_lang";

  var TRANSLATIONS = {
    en: {
      /* Global / Navigation / Buttons */
      "skip.content": "Skip to main content",
      "nav.home": "Home",
      "nav.loanDetails": "Loan Details",
      "nav.eligibility": "Eligibility",
      "nav.documents": "Documents",
      "nav.howItWorks": "How It Works",
      "nav.faqs": "FAQs",
      "nav.contact": "Contact",
      "nav.about": "About Us",
      "nav.menuLabel": "Open navigation menu",
      "nav.closeLabel": "Close navigation menu",
      "cta.applyNow": "Apply Now",
      "cta.whatsappUs": "WhatsApp Us",
      "cta.callNow": "Call Now",
      "cta.getDirections": "Get Directions",
      "cta.seeDocuments": "See Documents List",
      "cta.backHome": "Back to Home",
      "cta.submitEnquiry": "Submit Enquiry",

      /* Home – Section 1: Hero */
      "hero.badge": "Coimbatore & Nearby Areas • Loan Against Property",
      "hero.title": "Your property can fund your next big step.",
      "hero.subtitle":
        "Loan Against Property from ₹2 lakh to ₹20 lakh for salaried people, self-employed people and business owners in Coimbatore. Simple documents, a local team you can meet in person, and money in your account within a week once your documents and property are verified.",
      "hero.rateNote": "Interest rate: contact us for the best rate for your profile.",
      "hero.statAmountLabel": "Loan Amount",
      "hero.statAmountVal": "₹2L – ₹20L",
      "hero.statTenureLabel": "Repayment Tenure",
      "hero.statTenureVal": "Up to 7 Years",
      "hero.statSpeedLabel": "Disbursal Target",
      "hero.statSpeedVal": "Within 1 Week*",
      "hero.float1Title": "Licensed Local Lender",
      "hero.float1Sub": "Tamil Nadu Money Lenders Act",
      "hero.float2Title": "Up to ₹20 Lakh",
      "hero.float2Sub": "Gandhipudur, Coimbatore",

      /* Home – Section 2: Trust Strip */
      "trust.1": "Licensed money lender under Tamil Nadu Money Lenders Act.",
      "trust.2": "Our own office in Gandhipudur, Coimbatore.",
      "trust.3": "Loan within a week after document verification.",
      "trust.4": "Transparent process with all charges explained in writing.",

      /* Home – Section 3: Loan Details */
      "loan.eyebrow": "Loan Details",
      "loan.title": "Loan Against Property, made simple.",
      "loan.lead":
        "Clear loan terms designed around your property value and monthly repayment comfort — explained plainly before you sign.",
      "loan.amountLabel": "Loan Amount",
      "loan.amountVal": "₹2 lakh to ₹20 lakh",
      "loan.amountSub": "₹2,00,000 to ₹20,00,000 based on property & income",
      "loan.tenureLabel": "Loan Tenure",
      "loan.tenureVal": "Up to 7 years",
      "loan.tenureSub": "Flexible repayment schedule",
      "loan.rateLabel": "Interest Rate",
      "loan.rateVal": "Profile-based rate",
      "loan.rateSub": "Contact us for the best rate for your profile.",
      "loan.repayLabel": "Repayment",
      "loan.repayVal": "Monthly EMI",
      "loan.repaySub": "Structured to suit your monthly cash flow",
      "loan.propertyTitle": "Accepted Property Types",
      "loan.prop1": "Residential house",
      "loan.prop2": "Flat",
      "loan.prop3": "Commercial shop",
      "loan.prop4": "Office",
      "loan.prop5": "Godown",
      "loan.prop6": "Approved residential or commercial plots",
      "loan.purposeTitle": "What You Can Use the Loan For",
      "loan.purp1": "Business expansion",
      "loan.purp2": "Working capital",
      "loan.purp3": "Children's education",
      "loan.purp4": "Medical expenses",
      "loan.purp5": "Weddings and family functions",
      "loan.purp6": "Closing high-interest loans",
      "loan.purp7": "Home renovation",

      /* Home – Section 4: Eligibility */
      "elig.eyebrow": "Eligibility Criteria",
      "elig.title": "Who can apply?",
      "elig.lead":
        "We welcome applications from salaried employees, self-employed professionals, and small business owners with clear property in Coimbatore and nearby areas.",
      "elig.salariedTitle": "Salaried Employees",
      "elig.sal1": "Indian resident.",
      "elig.sal2": "Age 21 to 60 years (indicative; final age band subject to policy confirmation).",
      "elig.sal3": "At least one year in current job (indicative; subject to policy confirmation).",
      "elig.sal4": "Salary credited to a bank account.",
      "elig.selfTitle": "Self-Employed & Business Owners",
      "elig.self1": "Indian resident.",
      "elig.self2": "Age 21 to 65 years (indicative; final age band subject to policy confirmation).",
      "elig.self3": "Business running for at least two years (indicative; subject to policy confirmation).",
      "elig.self4": "Bank statements or ITR showing income.",
      "elig.allTitle": "For Everyone",
      "elig.all1": "Property must be in Coimbatore or nearby areas.",
      "elig.all2": "Clear property title.",
      "elig.all3": "Property may be in applicant's or family member's name.",
      "elig.all4": "Property owner joins as co-applicant.",
      "elig.policyNote":
        "Note: Eligibility norms, loan amount and interest terms are assessed individually after document and property verification. Indicative age and tenure ranges are subject to final credit policy confirmation. Submission of an enquiry does not guarantee loan approval.",

      /* Home – Section 5: Documents Required */
      "docs.eyebrow": "Document Checklist",
      "docs.title": "Documents required",
      "docs.lead":
        "Keep these standard documents ready when we speak. Please do not send or upload original KYC or property documents through this website enquiry form.",
      "docs.tabKyc": "KYC Documents",
      "docs.tabSalaried": "Salaried Income",
      "docs.tabSelf": "Self-Employed Income",
      "docs.tabProperty": "Property Documents",
      "docs.kycTitle": "Identity & Address Proof (KYC)",
      "docs.kyc1": "Aadhaar card",
      "docs.kyc2": "PAN card",
      "docs.kyc3": "Two passport-size photographs",
      "docs.salTitle": "For Salaried Applicants",
      "docs.sal1": "Last three months' salary slips",
      "docs.sal2": "Last six months' bank statements",
      "docs.sal3": "Form 16 or latest ITR",
      "docs.selfTitle": "For Self-Employed & Business Owners",
      "docs.self1": "Last two years' ITR",
      "docs.self2": "Last twelve months' bank statements",
      "docs.self3": "Business proof (GST, Udyam or trade licence)",
      "docs.propTitle": "Property Ownership & Title Documents",
      "docs.prop1": "Sale deed and parent documents",
      "docs.prop2": "Encumbrance Certificate (EC)",
      "docs.prop3": "Patta and Chitta",
      "docs.prop4": "Approved building plan, if built",
      "docs.prop5": "Latest property tax receipt",

      /* Home – Section 6: How It Works */
      "steps.eyebrow": "Simple 4-Step Process",
      "steps.title": "From enquiry to money in your account, within a week.",
      "steps.lead": "A straightforward local workflow with clear milestones at every stage.",
      "steps.1.day": "Day 1",
      "steps.1.title": "Enquire",
      "steps.1.desc":
        "Share your basic loan requirement online or visit our Gandhipudur office. Our team calls you back the same working day.",
      "steps.2.day": "Days 1 to 2",
      "steps.2.title": "Share documents",
      "steps.2.desc":
        "Provide KYC, income and property document copies for initial eligibility and title review.",
      "steps.3.day": "Days 2 to 5",
      "steps.3.title": "Property visit and checks",
      "steps.3.desc":
        "Our local team completes the property visit, valuation, and legal title verification in Coimbatore.",
      "steps.4.day": "By Day 7",
      "steps.4.title": "Sign and receive",
      "steps.4.desc":
        "Review all terms and charges in writing, complete agreement signing, and receive the loan amount in your bank account.",
      "steps.disclaimer": "Timelines apply once all documents are complete and the property title is clear.",

      /* Home – Section 7: Why Aryo Finance */
      "why.eyebrow": "Why Choose Us",
      "why.title": "Why Aryo Finance",
      "why.lead": "Local accountability, plain-language terms, and a respectful lending experience.",
      "why.1.title": "One place for your whole loan.",
      "why.1.desc": "From your first enquiry to legal checks and disbursal, one local team coordinates every step.",
      "why.2.title": "Money within a week after verification.",
      "why.2.desc": "Quick local evaluation in Coimbatore helps you receive funds within a week once documents and title are verified.",
      "why.3.title": "Licensed and accountable.",
      "why.3.desc": "Aryo Finance is a licensed money lender under the Tamil Nadu Money Lenders Act, committed to fair practices.",
      "why.4.title": "No hidden charges.",
      "why.4.desc": "All applicable interest terms, processing fees and statutory charges are explained clearly in writing upfront.",
      "why.5.title": "Meet us face to face.",
      "why.5.desc": "Walk into our Gandhipudur, Coimbatore office anytime during business hours to speak directly with our team.",
      "why.6.title": "EMIs that fit your income.",
      "why.6.desc": "With repayment tenures up to 7 years, we help structure monthly EMIs around your genuine repayment capacity.",

      /* Home – Section 8: FAQs */
      "faq.eyebrow": "Frequently Asked Questions",
      "faq.title": "Clear answers to common questions",
      "faq.lead": "Everything you should know before applying for a Loan Against Property in Coimbatore.",
      "faq.q1": "1. What is a Loan Against Property?",
      "faq.a1":
        "A Loan Against Property (LAP) is a secured loan where you pledge your residential house, flat, commercial shop, office, godown or approved plot as security to raise funds for business or personal needs. You continue to retain ownership and use of your property while repaying the loan through monthly EMIs.",
      "faq.q2": "2. How much can I get?",
      "faq.a2":
        "Aryo Finance offers Loans Against Property from ₹2 lakh to ₹20 lakh (₹2,00,000 to ₹20,00,000). The final sanctioned amount depends on the assessed market value of your property, title clarity, and your monthly repayment capacity.",
      "faq.q3": "3. What is the interest rate?",
      "faq.a3":
        "Interest rates depend on your income profile, loan amount, tenure and property evaluation. Please contact us or submit an enquiry for the best rate for your profile. All interest terms and repayment schedules are shared with you in writing before signing.",
      "faq.q4": "4. How fast will I get the money?",
      "faq.a4":
        "We aim to disburse funds within a week (by Day 7) once all required KYC, income and property documents are complete and the property title is verified as clear. Timelines apply once all documents are complete and the property title is clear.",
      "faq.q5": "5. Which properties are accepted?",
      "faq.a5":
        "We accept residential houses, flats, commercial shops, offices, godowns, and approved residential or commercial plots located in Coimbatore and nearby areas, subject to clear marketable title and valuation.",
      "faq.q6": "6. The property is in my parent's or spouse's name. Can I apply?",
      "faq.a6":
        "Yes. The property may be in your name or in the name of an immediate family member such as your parent or spouse. In such cases, the property owner joins the loan as a co-applicant.",
      "faq.q7": "7. I'm self-employed with irregular income. Can I still apply?",
      "faq.a7":
        "Yes, you can apply. We review your last twelve months' bank statements, last two years' ITR (where available), and business proof (GST, Udyam or trade licence) to understand your overall business cash flow fairly before making a credit assessment.",
      "faq.q8": "8. What charges are there apart from interest?",
      "faq.a8":
        "Depending on your loan, standard costs such as processing fees, legal and property valuation charges, and applicable stamp duty or mortgage registration fees may apply. Every charge is disclosed clearly in writing in the sanction letter before you accept the loan — with no hidden fees.",
      "faq.q9": "9. Can I close the loan early?",
      "faq.a9":
        "Yes, foreclosure or early closure options are available in accordance with the terms mentioned in your loan agreement and sanction letter. Please ask our team for the exact prepayment and closure terms applicable to your loan before signing.",
      "faq.q10": "10. Is my property safe with you? When do I get the documents back?",
      "faq.a10_html":
        'Your original property documents are stored safely under documented custody while your loan is active, and you continue to stay in or use your property. Upon full repayment and closure of all loan dues, your original property documents are returned to you within <span data-config-text="documentReturnDays" data-allow-placeholder="true">[X]</span> working days along with a loan closure letter and mortgage release support.',

      /* Home – Section 9: Enquiry Form */
      "form.eyebrow": "Quick Loan Enquiry",
      "form.title": "Tell us about your loan need.",
      "form.subtitle": "Share a few details. We'll call you back the same working day.",
      "form.asideTitle": "What happens after you enquire?",
      "form.asideIntro":
        "Your enquiry goes directly to our Coimbatore office team — never to third-party telemarketers.",
      "form.aside1": "Same working day callback from our local loan advisor.",
      "form.aside2": "Clear explanation of eligible loan range, tenure and document list.",
      "form.aside3": "No document uploads required at this stage — just basic details.",
      "form.aside4": "Option to visit our Gandhipudur office for a face-to-face discussion.",
      "form.labelName": "Full Name",
      "form.phName": "Enter your full name",
      "form.labelMobile": "Mobile Number",
      "form.phMobile": "10-digit mobile number",
      "form.labelCity": "City / Area",
      "form.phCity": "e.g., Gandhipudur, RS Puram, Peelamedu, Pollachi",
      "form.labelAmount": "Loan Amount Needed",
      "form.optAmountDefault": "Select loan amount",
      "form.optAmount1": "₹2 to 5 lakh",
      "form.optAmount2": "₹5 to 10 lakh",
      "form.optAmount3": "₹10 to 15 lakh",
      "form.optAmount4": "₹15 to 20 lakh",
      "form.labelProperty": "Property Type",
      "form.optPropDefault": "Select property type",
      "form.optProp1": "House / Flat",
      "form.optProp2": "Shop / Commercial",
      "form.optProp3": "Plot",
      "form.labelEmployment": "Employment Type",
      "form.optEmpDefault": "Select employment type",
      "form.optEmp1": "Salaried",
      "form.optEmp2": "Self-employed / Business owner",
      "form.labelIncome": "Monthly Income",
      "form.optIncDefault": "Select monthly income",
      "form.optInc1": "Below ₹25,000",
      "form.optInc2": "₹25,000 to ₹50,000",
      "form.optInc3": "₹50,000 to ₹1 lakh",
      "form.optInc4": "Above ₹1 lakh",
      "form.labelEmis": "Existing EMIs",
      "form.optEmiDefault": "Select existing monthly EMIs",
      "form.optEmi1": "None",
      "form.optEmi2": "Below ₹10,000",
      "form.optEmi3": "₹10,000 to ₹25,000",
      "form.optEmi4": "₹25,000 to ₹50,000",
      "form.optEmi5": "Above ₹50,000",
      "form.consent_html":
        'I agree that Aryo Finance may call, SMS or WhatsApp me about my enquiry, and I accept the <a href="/privacy-policy/">Privacy Policy</a>.',
      "form.privacyNote":
        "Please do not share Aadhaar, PAN numbers, bank details or property documents in this initial enquiry form.",

      /* Home – Section 10: Contact */
      "contact.eyebrow": "Visit or Reach Us",
      "contact.title": "Meet our Coimbatore team in person",
      "contact.lead":
        "Prefer talking face to face? Visit our Gandhipudhur, Uppilipalayam office to discuss your Loan Against Property requirement in English or Tamil.",
      "contact.officeTitle": "Aryo Finance – Coimbatore Office",
      "contact.addressLabel": "Office Address",
      "contact.addressVal": "16, Chennimalai Nagar, Gandhipudhur, Uppilipalayam, Coimbatore - 641015",
      "contact.phoneLabel": "Phone",
      "contact.whatsappLabel": "WhatsApp",
      "contact.emailLabel": "Business Email",
      "contact.instagramLabel": "Instagram",
      "contact.hoursLabel": "Office Hours",
      "contact.pendingNotice":
        "Direct phone, WhatsApp, email and office hours will appear here once updated by our office. Meanwhile, please submit the enquiry form above or visit our Gandhipudhur, Uppilipalayam office.",
      "contact.mapTitle": "Gandhipudhur, Uppilipalayam, Coimbatore - 641015",
      "contact.mapDesc": "16, Chennimalai Nagar, Gandhipudhur, Uppilipalayam, Coimbatore - 641015",
      "contact.grievancePrompt_html":
        'For complaints, see our <a href="/grievance/">Grievance Redressal</a> page.',

      /* LAP Landing Page */
      "lap.h1.badge": "Coimbatore LAP • Fast Local Verification",
      "lap.h1.title": "Loan Against Property in Coimbatore, within a week of verification.",
      "lap.h1.sub":
        "Borrow ₹2 lakh to ₹20 lakh for up to 7 years against your house, flat, shop, office, godown or approved plot in Coimbatore.",
      "lap.h2.badge": "Business Funding • Coimbatore",
      "lap.h2.title": "Grow your business with the property you already own.",
      "lap.h2.sub":
        "Fund business expansion, working capital or equipment with ₹2 lakh to ₹20 lakh Loan Against Property and comfortable monthly EMIs up to 7 years.",
      "lap.h3.badge": "Licensed Local Lender • Gandhipudur, Coimbatore",
      "lap.h3.title": "A licensed Coimbatore lender you can meet in person.",
      "lap.h3.sub":
        "Licensed under the Tamil Nadu Money Lenders Act with our own office in Gandhipudur. Clear written terms and personal guidance from enquiry to disbursal.",
      "lap.factsTitle": "Key Loan Highlights",
      "lap.fact1.title": "₹2 Lakh to ₹20 Lakh",
      "lap.fact1.desc": "Suitable for business growth, working capital, education, medical or family needs.",
      "lap.fact2.title": "Tenure up to 7 Years",
      "lap.fact2.desc": "Repay comfortably through structured monthly EMIs that match your income.",
      "lap.fact3.title": "Local Coimbatore Office",
      "lap.fact3.desc": "16, Chennimalai Nagar, Gandhipudhur, Uppilipalayam, Coimbatore - 641015 — meet our team face to face anytime.",
      "lap.ctaBandTitle": "Ready to check your property loan options?",
      "lap.ctaBandSub": "Share your basic details now for a same-working-day callback from our Coimbatore office.",
      "lap.ctaBandBtn": "Go to Enquiry Form",

      /* Thank You Page */
      "ty.title": "Thank you. We've received your enquiry.",
      "ty.body": "Our team will call you within one working day.",
      "ty.refLabel": "Enquiry Reference ID:",
      "ty.nextNote":
        "Keep your basic KYC and property document checklist handy so we can help you faster during our call.",

      /* About Page */
      "about.bannerTitle": "About Aryo Finance",
      "about.bannerSub":
        "A Coimbatore-based partnership firm licensed under the Tamil Nadu Money Lenders Act, focused on straightforward Loan Against Property.",

      /* Contact Page */
      "contactPage.bannerTitle": "Contact Aryo Finance",
      "contactPage.bannerSub":
        "Visit our Gandhipudhur, Uppilipalayam, Coimbatore office or send an online enquiry for Loan Against Property from ₹2 lakh to ₹20 lakh.",

      /* Legal Page Titles */
      "legal.privacyTitle": "Privacy Policy",
      "legal.termsTitle": "Terms and Conditions",
      "legal.refundTitle": "Refund and Cancellation Policy",
      "legal.disclaimerTitle": "Disclaimer",
      "legal.grievanceTitle": "Grievance Redressal",
      "legal.fairPracticesTitle": "Fair Practices Code",
      "legal.devReviewNotice":
        "Pre-Launch Review Note: Legal and compliance copy on this page contains editable business placeholders and must be reviewed and approved by a qualified lawyer or Chartered Accountant before public launch.",

      /* Footer */
      "footer.desc":
        "Coimbatore-based partnership firm offering Loan Against Property from ₹2 lakh to ₹20 lakh for salaried individuals, self-employed professionals and small business owners.",
      "footer.licencePrefix": "Licensed under the Tamil Nadu Money Lenders Act.",
      "footer.quickLinks": "Quick Links",
      "footer.legalLinks": "Legal & Compliance",
      "footer.officeHeading": "Our Office",
      "footer.linkLap": "LAP Quick Enquiry",
      "footer.copyright": "Aryo Finance. All rights reserved.",
      "footer.disclaimer":
        "Loan sanction, amount, tenure and interest rate are subject to document verification, property legal & technical evaluation, and Aryo Finance credit policy. Submitting an enquiry does not guarantee loan approval."
    },

    ta: {
      /* Global / Navigation / Buttons */
      "skip.content": "முதன்மை உள்ளடக்கத்திற்குச் செல்லவும்",
      "nav.home": "முகப்பு",
      "nav.loanDetails": "கடன் விவரம்",
      "nav.eligibility": "தகுதி",
      "nav.documents": "ஆவணங்கள்",
      "nav.howItWorks": "செயல்முறை",
      "nav.faqs": "கேள்விகள்",
      "nav.contact": "தொடர்பு",
      "nav.about": "எங்களைப் பற்றி",
      "nav.menuLabel": "பட்டியலைத் திறக்கவும்",
      "nav.closeLabel": "பட்டியலை மூடவும்",
      "cta.applyNow": "விண்ணப்பிக்கவும்",
      "cta.whatsappUs": "WhatsApp-இல் பேசவும்",
      "cta.callNow": "அழைக்கவும்",
      "cta.getDirections": "வழிகாட்டி பார்க்கவும்",
      "cta.seeDocuments": "ஆவணங்கள் பட்டியலைப் பார்க்கவும்",
      "cta.backHome": "முகப்புக்குத் திரும்பவும்",
      "cta.submitEnquiry": "விசாரணையைச் சமர்ப்பிக்கவும்",

      /* Home – Section 1: Hero (Exact Tamil Heading & Content from Brief) */
      "hero.badge": "கோயம்புத்தூர் மற்றும் அருகிலுள்ள பகுதிகள் • சொத்து அடமானக் கடன்",
      "hero.title": "உங்கள் சொத்து, உங்கள் அடுத்த முன்னேற்றத்துக்குத் துணை.",
      "hero.subtitle":
        "₹2 லட்சம் முதல் ₹20 லட்சம் வரை சொத்து அடமானக் கடன். சம்பளம் வாங்குபவர்கள், சுயதொழில் செய்பவர்கள், சிறு வியாபாரிகள் எல்லோருக்கும். எளிமையான ஆவணங்கள், நேரில் வந்து பேசக்கூடிய கோயம்புத்தூர் அலுவலகம். ஆவணங்களும் சொத்தும் சரிபார்த்த பிறகு ஒரே வாரத்தில் பணம் உங்கள் வங்கிக் கணக்கில்.",
      "hero.rateNote": "வட்டி விகிதம்: உங்கள் தகுதிக்கு ஏற்ற சிறந்த வட்டி விகிதத்தை அறிய எங்களைத் தொடர்பு கொள்ளவும்.",
      "hero.statAmountLabel": "கடன் தொகை",
      "hero.statAmountVal": "₹2 லட்சம் – ₹20 லட்சம்",
      "hero.statTenureLabel": "திருப்பிச் செலுத்தும் காலம்",
      "hero.statTenureVal": "7 ஆண்டுகள் வரை",
      "hero.statSpeedLabel": "கடன் வழங்கல் இலக்கு",
      "hero.statSpeedVal": "1 வாரத்திற்குள்*",
      "hero.float1Title": "உரிமம் பெற்ற நிறுவனம்",
      "hero.float1Sub": "தமிழ்நாடு பணக்கடன் சட்டம்",
      "hero.float2Title": "₹20 லட்சம் வரை",
      "hero.float2Sub": "காந்திபுதூர், கோயம்புத்தூர்",

      /* Home – Section 2: Trust Strip */
      "trust.1": "தமிழ்நாடு பணக்கடன் வழங்குநர்கள் சட்டத்தின் கீழ் உரிமம் பெற்ற நிறுவனம்.",
      "trust.2": "கோயம்புத்தூர் காந்திபுதூரில் எங்கள் சொந்த அலுவலகம்.",
      "trust.3": "ஆவணங்கள் சரிபார்க்கப்பட்ட பிறகு ஒரு வாரத்திற்குள் கடன்.",
      "trust.4": "அனைத்து கட்டணங்களும் எழுத்துப்பூர்வமாக விளக்கப்படும் வெளிப்படையான செயல்முறை.",

      /* Home – Section 3: Loan Details */
      "loan.eyebrow": "கடன் விவரங்கள்",
      "loan.title": "சொத்து அடமானக் கடன் — எளிமையாகவும் தெளிவாகவும்.",
      "loan.lead":
        "உங்கள் சொத்து மதிப்பு மற்றும் மாதத் திருப்பிச் செலுத்தும் திறனுக்கு ஏற்ற தெளிவான கடன் நிபந்தனைகள் — கையொப்பமிடும் முன்பே முழுமையாக விளக்கப்படும்.",
      "loan.amountLabel": "கடன் தொகை",
      "loan.amountVal": "₹2 லட்சம் முதல் ₹20 லட்சம் வரை",
      "loan.amountSub": "சொத்து மதிப்பு மற்றும் வருமானத்திற்கு ஏற்ப ₹2,00,000 – ₹20,00,000",
      "loan.tenureLabel": "கடன் காலம்",
      "loan.tenureVal": "7 ஆண்டுகள் வரை",
      "loan.tenureSub": "எளிதாக திருப்பிச் செலுத்தும் கால அவகாசம்",
      "loan.rateLabel": "வட்டி விகிதம்",
      "loan.rateVal": "தகுதிக்கு ஏற்ற விகிதம்",
      "loan.rateSub": "உங்கள் விவரங்களுக்கு ஏற்ற சிறந்த வட்டி விகிதத்திற்கு எங்களைத் தொடர்பு கொள்ளவும்.",
      "loan.repayLabel": "திருப்பிச் செலுத்தல்",
      "loan.repayVal": "மாதாந்திர EMI",
      "loan.repaySub": "உங்கள் மாத வருமானத்திற்கு ஏற்ப அமைக்கப்படும்",
      "loan.propertyTitle": "ஏற்றுக்கொள்ளப்படும் சொத்து வகைகள்",
      "loan.prop1": "குடியிருப்பு வீடு",
      "loan.prop2": "அடுக்குமாடி வீடு (Flat)",
      "loan.prop3": "வணிகக் கடை",
      "loan.prop4": "அலுவலக இடம்",
      "loan.prop5": "கிடங்கு (Godown)",
      "loan.prop6": "அங்கீகரிக்கப்பட்ட குடியிருப்பு அல்லது வணிக மனைகள்",
      "loan.purposeTitle": "கடனை எதற்காகப் பயன்படுத்தலாம்",
      "loan.purp1": "வியாபார விரிவாக்கம்",
      "loan.purp2": "நடைமுறை மூலதனம் (Working Capital)",
      "loan.purp3": "குழந்தைகளின் கல்வி",
      "loan.purp4": "மருத்துவச் செலவுகள்",
      "loan.purp5": "திருமணம் மற்றும் குடும்ப நிகழ்ச்சிகள்",
      "loan.purp6": "அதிக வட்டிக் கடன்களை அடைத்தல்",
      "loan.purp7": "வீடு புதுப்பித்தல்",

      /* Home – Section 4: Eligibility */
      "elig.eyebrow": "தகுதி விவரங்கள்",
      "elig.title": "யார் விண்ணப்பிக்கலாம்?",
      "elig.lead":
        "கோயம்புத்தூர் மற்றும் அருகிலுள்ள பகுதிகளில் தெளிவான உரிமையுள்ள சொத்து கொண்ட சம்பளம் வாங்குபவர்கள், சுயதொழில் செய்பவர்கள் மற்றும் சிறு வியாபாரிகள் விண்ணப்பிக்கலாம்.",
      "elig.salariedTitle": "சம்பளம் வாங்குபவர்கள்",
      "elig.sal1": "இந்திய குடிமகனாக இருக்க வேண்டும்.",
      "elig.sal2": "வயது 21 முதல் 60 வரை (அறிவிப்பு: இறுதி வயது வரம்பு நிறுவன கொள்கை உறுதிப்படுத்தலுக்கு உட்பட்டது).",
      "elig.sal3": "தற்போதைய வேலையில் குறைந்தது ஒரு வருடம் (நிறுவன கொள்கை உறுதிப்படுத்தலுக்கு உட்பட்டது).",
      "elig.sal4": "வங்கிக் கணக்கில் சம்பளம் வரவு வைக்கப்பட வேண்டும்.",
      "elig.selfTitle": "சுயதொழில் & சிறு வியாபாரிகள்",
      "elig.self1": "இந்திய குடிமகனாக இருக்க வேண்டும்.",
      "elig.self2": "வயது 21 முதல் 65 வரை (அறிவிப்பு: இறுதி வயது வரம்பு நிறுவன கொள்கை உறுதிப்படுத்தலுக்கு உட்பட்டது).",
      "elig.self3": "குறைந்தது இரண்டு ஆண்டுகளாக இயங்கும் தொழில் (நிறுவன கொள்கை உறுதிப்படுத்தலுக்கு உட்பட்டது).",
      "elig.self4": "வருமானத்தைக் காட்டும் வங்கி அறிக்கை அல்லது வருமான வரி கணக்கு (ITR).",
      "elig.allTitle": "அனைவருக்கும் பொதுவான நிபந்தனைகள்",
      "elig.all1": "சொத்து கோயம்புத்தூர் அல்லது அருகிலுள்ள பகுதிகளில் இருக்க வேண்டும்.",
      "elig.all2": "தெளிவான சொத்து உரிமை (Clear Title) இருக்க வேண்டும்.",
      "elig.all3": "சொத்து விண்ணப்பதாரர் அல்லது குடும்ப உறுப்பினர் பெயரில் இருக்கலாம்.",
      "elig.all4": "சொத்து உரிமையாளர் இணை விண்ணப்பதாரராக (Co-applicant) சேர வேண்டும்.",
      "elig.policyNote":
        "குறிப்பு: தகுதி நிபந்தனைகள், கடன் தொகை மற்றும் வட்டி விதிமுறைகள் ஆவணங்கள் மற்றும் சொத்து சரிபார்ப்புக்குப் பிறகே தனிப்பட்ட முறையில் முடிவு செய்யப்படும். விசாரணையைச் சமர்ப்பிப்பது கடன் உறுதியாகக் கிடைக்கும் என்பதற்கு உத்தரவாதம் அல்ல.",

      /* Home – Section 5: Documents Required */
      "docs.eyebrow": "ஆவணப் பட்டியல்",
      "docs.title": "தேவையான ஆவணங்கள்",
      "docs.lead":
        "நாங்கள் அழைக்கும்போது இந்த அடிப்படை ஆவணங்களைத் தயாராக வைத்திருங்கள். இந்த இணையதள விசாரணைப் படிவத்தில் ஆதார், பான் அல்லது சொத்து ஆவணங்களைப் பதிவேற்ற வேண்டாம்.",
      "docs.tabKyc": "KYC ஆவணங்கள்",
      "docs.tabSalaried": "சம்பள வருமானம்",
      "docs.tabSelf": "சுயதொழில் வருமானம்",
      "docs.tabProperty": "சொத்து ஆவணங்கள்",
      "docs.kycTitle": "அடையாளம் & முகவரிச் சான்று (KYC)",
      "docs.kyc1": "ஆதார் அட்டை",
      "docs.kyc2": "பான் (PAN) அட்டை",
      "docs.kyc3": "இரண்டு பாஸ்போர்ட் அளவு புகைப்படங்கள்",
      "docs.salTitle": "சம்பளம் வாங்குபவர்களுக்கு",
      "docs.sal1": "கடந்த மூன்று மாத சம்பளச் சீட்டுகள்",
      "docs.sal2": "கடந்த ஆறு மாத வங்கி அறிக்கைகள்",
      "docs.sal3": "Form 16 அல்லது சமீபத்திய ITR",
      "docs.selfTitle": "சுயதொழில் & வியாபாரிகளுக்கு",
      "docs.self1": "கடந்த இரண்டு ஆண்டுகளின் ITR",
      "docs.self2": "கடந்த பன்னிரண்டு மாத வங்கி அறிக்கைகள்",
      "docs.self3": "தொழில் சான்று (GST, Udyam அல்லது வணிக உரிமம்)",
      "docs.propTitle": "சொத்து உரிமை ஆவணங்கள்",
      "docs.prop1": "கிரயப் பத்திரம் மற்றும் மூலப் பத்திரங்கள்",
      "docs.prop2": "வில்லங்கச் சான்றிதழ் (EC)",
      "docs.prop3": "பட்டா மற்றும் சிட்டா",
      "docs.prop4": "கட்டிடம் இருந்தால், அங்கீகரிக்கப்பட்ட கட்டிட வரைபடம்",
      "docs.prop5": "சமீபத்திய சொத்து வரி ரசீது",

      /* Home – Section 6: How It Works */
      "steps.eyebrow": "எளிய 4 படிநிலைகள்",
      "steps.title": "விசாரணை முதல் உங்கள் வங்கிக் கணக்கில் பணம் வரை — ஒரு வாரத்திற்குள்.",
      "steps.lead": "ஒவ்வொரு கட்டத்திலும் தெளிவான தகவலுடன் எளிமையான உள்ளூர் செயல்முறை.",
      "steps.1.day": "நாள் 1",
      "steps.1.title": "விசாரணை",
      "steps.1.desc":
        "ஆன்லைனில் அடிப்படை விவரங்களைப் பகிருங்கள் அல்லது எங்கள் காந்திபுதூர் அலுவலகத்திற்கு நேரில் வாருங்கள். அதே வேலை நாளில் அழைப்போம்.",
      "steps.2.day": "நாட்கள் 1 – 2",
      "steps.2.title": "ஆவணங்களைப் பகிருங்கள்",
      "steps.2.desc":
        "ஆரம்ப தகுதி மற்றும் உரிமைப் பரிசீலனைக்காக KYC, வருமானம் மற்றும் சொத்து ஆவண நகல்களை வழங்குங்கள்.",
      "steps.3.day": "நாட்கள் 2 – 5",
      "steps.3.title": "சொத்து பார்வையிடல் & சரிபார்ப்பு",
      "steps.3.desc":
        "எங்கள் கோயம்புத்தூர் குழு சொத்தை நேரில் பார்வையிட்டு மதிப்பீடு மற்றும் சட்ட உரிமை சரிபார்ப்பை முடிக்கும்.",
      "steps.4.day": "7-ஆம் நாளுக்குள்",
      "steps.4.title": "கையொப்பம் & பணம் பெறுதல்",
      "steps.4.desc":
        "அனைத்து விதிமுறைகளையும் கட்டணங்களையும் எழுத்துப்பூர்வமாகப் படித்து கையொப்பமிட்டதும், கடன் தொகை உங்கள் வங்கிக் கணக்கில் செலுத்தப்படும்.",
      "steps.disclaimer":
        "அனைத்து ஆவணங்களும் முழுமையாக வழங்கப்பட்டு, சொத்து உரிமை தெளிவாக இருக்கும்போது மட்டுமே இந்தக் கால அளவு பொருந்தும்.",

      /* Home – Section 7: Why Aryo Finance */
      "why.eyebrow": "ஏன் ஆர்யோ ஃபைனான்ஸ்",
      "why.title": "ஆர்யோ ஃபைனான்ஸை ஏன் தேர்ந்தெடுக்க வேண்டும்",
      "why.lead": "உள்ளூர் பொறுப்புணர்வு, வெளிப்படையான நிபந்தனைகள் மற்றும் மரியாதையான சேவை.",
      "why.1.title": "முழு கடன் செயல்முறைக்கும் ஒரே இடம்.",
      "why.1.desc": "விசாரணை முதல் சட்ட சரிபார்ப்பு மற்றும் பணம் வழங்கல் வரை அனைத்தையும் ஒரே உள்ளூர் குழு கையாளும்.",
      "why.2.title": "சரிபார்ப்புக்குப் பிறகு ஒரு வாரத்தில் பணம்.",
      "why.2.desc": "கோயம்புத்தூரிலேயே விரைவான மதிப்பீடு செய்வதால் ஆவணங்கள் சரிபார்க்கப்பட்ட ஒரு வாரத்திற்குள் பணம் பெற உதவுகிறோம்.",
      "why.3.title": "உரிமம் பெற்ற, பொறுப்பான நிறுவனம்.",
      "why.3.desc": "தமிழ்நாடு பணக்கடன் வழங்குநர்கள் சட்டத்தின் கீழ் உரிமம் பெற்று, நியாயமான நடைமுறைகளைப் பின்பற்றுகிறோம்.",
      "why.4.title": "மறைமுகக் கட்டணங்கள் இல்லை.",
      "why.4.desc": "வட்டி, செயலாக்கக் கட்டணம் மற்றும் சட்டப்பூர்வ கட்டணங்கள் அனைத்தும் முன்கூட்டியே எழுத்துப்பூர்வமாகத் தெரிவிக்கப்படும்.",
      "why.5.title": "நேரில் சந்தித்துப் பேசலாம்.",
      "why.5.desc": "அலுவலக நேரங்களில் கோயம்புத்தூர் காந்திபுதூரில் உள்ள எங்கள் அலுவலகத்திற்கு நேரில் வந்து பேசலாம்.",
      "why.6.title": "உங்கள் வருமானத்திற்கு ஏற்ற EMI.",
      "why.6.desc": "7 ஆண்டுகள் வரை திருப்பிச் செலுத்தும் கால அவகாசத்துடன் உங்கள் மாத வருமானத்திற்கு ஏற்ற EMI அமைக்க உதவுகிறோம்.",

      /* Home – Section 8: FAQs (All 10 Questions in Natural Tamil) */
      "faq.eyebrow": "அடிக்கடி கேட்கப்படும் கேள்விகள்",
      "faq.title": "பொதுவான கேள்விகளுக்குத் தெளிவான பதில்கள்",
      "faq.lead": "கோயம்புத்தூரில் சொத்து அடமானக் கடன் பெறுவதற்கு முன்பு நீங்கள் அறிய வேண்டிய முக்கிய தகவல்கள்.",
      "faq.q1": "1. சொத்து அடமானக் கடன் (Loan Against Property) என்றால் என்ன?",
      "faq.a1":
        "உங்கள் குடியிருப்பு வீடு, அடுக்குமாடி வீடு, வணிகக் கடை, அலுவலகம், கிடங்கு அல்லது அங்கீகரிக்கப்பட்ட மனையைப் பிணையாக வைத்து வியாபார அல்லது குடும்பத் தேவைகளுக்காகப் பெறும் பாதுகாப்பான கடனே சொத்து அடமானக் கடன். கடனை மாதத் தவணைகளில் (EMI) திருப்பிச் செலுத்தும் போதும் உங்கள் சொத்தின் உரிமையும் பயன்பாடும் உங்களிடமே இருக்கும்.",
      "faq.q2": "2. எவ்வளவு கடன் தொகை கிடைக்கும்?",
      "faq.a2":
        "ஆர்யோ ஃபைனான்ஸ் ₹2 லட்சம் முதல் ₹20 லட்சம் வரை (₹2,00,000 முதல் ₹20,00,000 வரை) சொத்து அடமானக் கடன் வழங்குகிறது. உங்கள் சொத்தின் மதிப்பு, ஆவணங்களின் தெளிவு மற்றும் மாத திருப்பிச் செலுத்தும் திறன் ஆகியவற்றின் அடிப்படையில் இறுதி கடன் தொகை தீர்மானிக்கப்படும்.",
      "faq.q3": "3. வட்டி விகிதம் எவ்வளவு?",
      "faq.a3":
        "உங்கள் வருமான விவரம், கடன் தொகை, கடன் காலம் மற்றும் சொத்து மதிப்பீடு ஆகியவற்றின் அடிப்படையில் வட்டி விகிதம் மாறுபடும். உங்கள் தகுதிக்கு ஏற்ற சிறந்த வட்டி விகிதத்தை அறிய எங்களைத் தொடர்பு கொள்ளவும். கையொப்பமிடும் முன்பே அனைத்து விவரங்களும் எழுத்துப்பூர்வமாக வழங்கப்படும்.",
      "faq.q4": "4. எவ்வளவு விரைவாகப் பணம் கிடைக்கும்?",
      "faq.a4":
        "தேவையான KYC, வருமானம் மற்றும் சொத்து ஆவணங்கள் முழுமையாகப் பெறப்பட்டு, சொத்தின் உரிமை தெளிவாக உள்ளதா என சரிபார்க்கப்பட்ட பிறகு ஒரு வாரத்திற்குள் (7-ஆம் நாளுக்குள்) பணம் உங்கள் வங்கிக் கணக்கில் வழங்கப்படும்.",
      "faq.q5": "5. எந்த வகையான சொத்துகள் ஏற்றுக்கொள்ளப்படும்?",
      "faq.a5":
        "கோயம்புத்தூர் மற்றும் அருகிலுள்ள பகுதிகளில் உள்ள குடியிருப்பு வீடுகள், அடுக்குமாடி வீடுகள் (Flats), வணிகக் கடைகள், அலுவலகங்கள், கிடங்குகள் (Godowns) மற்றும் அங்கீகரிக்கப்பட்ட குடியிருப்பு அல்லது வணிக மனைகள் — தெளிவான உரிமையுடன் இருந்தால் ஏற்றுக்கொள்ளப்படும்.",
      "faq.q6": "6. சொத்து என் பெற்றோர் அல்லது துணைவர் பெயரில் உள்ளது. நான் விண்ணப்பிக்கலாமா?",
      "faq.a6":
        "ஆம், விண்ணப்பிக்கலாம். சொத்து உங்கள் பெயரிலோ அல்லது பெற்றோர், துணைவர் போன்ற நெருங்கிய குடும்ப உறுப்பினர் பெயரிலோ இருக்கலாம். அத்தகைய சூழலில், சொத்து உரிமையாளர் இணை விண்ணப்பதாரராக (Co-applicant) கடன் ஒப்பந்தத்தில் சேர வேண்டும்.",
      "faq.q7": "7. நான் சுயதொழில் செய்பவர்; மாத வருமானம் சீராக இல்லை. விண்ணப்பிக்கலாமா?",
      "faq.a7":
        "ஆம், நிச்சயமாக விண்ணப்பிக்கலாம். உங்கள் கடந்த 12 மாத வங்கி அறிக்கைகள், கடந்த 2 ஆண்டுகளின் ITR (இருந்தால்) மற்றும் தொழில் சான்று (GST, Udyam அல்லது வணிக உரிமம்) ஆகியவற்றை நியாயமாகப் பரிசீலித்து உங்கள் வியாபார வருமானத்தை மதிப்பிடுவோம்.",
      "faq.q8": "8. வட்டியைத் தவிர வேறு என்ன கட்டணங்கள் உண்டு?",
      "faq.a8":
        "கடனுக்கு ஏற்ப செயலாக்கக் கட்டணம் (Processing Fee), சட்ட மற்றும் சொத்து மதிப்பீட்டுக் கட்டணம், முத்திரைத் தாள் மற்றும் அடமானப் பதிவுக் கட்டணங்கள் பொருந்தலாம். கடனை ஏற்கும் முன்பே ஒவ்வொரு கட்டணமும் அனுமதிக் கடிதத்தில் (Sanction Letter) எழுத்துப்பூர்வமாகத் தெளிவாகக் குறிப்பிடப்படும் — மறைமுகக் கட்டணங்கள் எதுவும் இல்லை.",
      "faq.q9": "9. கடனை முன்கூட்டியே முழுமையாக அடைக்கலாமா?",
      "faq.a9":
        "ஆம், உங்கள் கடன் ஒப்பந்தம் மற்றும் அனுமதிக் கடிதத்தில் உள்ள விதிமுறைகளின்படி கடனை முன்கூட்டியே அடைக்கும் வசதி உள்ளது. கையொப்பமிடும் முன்பே முன்கூட்டிய கடன் அடைப்பு விதிமுறைகளை எங்கள் குழுவிடம் கேட்டுத் தெளிவுபடுத்திக் கொள்ளலாம்.",
      "faq.q10": "10. என் சொத்து ஆவணங்கள் பாதுகாப்பாக இருக்குமா? ஆவணங்கள் எப்போது திருப்பித் தரப்படும்?",
      "faq.a10_html":
        'கடன் செயல்பாட்டில் இருக்கும்போது உங்கள் அசல் சொத்து ஆவணங்கள் ஆவணப்படுத்தப்பட்ட பாதுகாப்பில் வைக்கப்படும்; நீங்கள் உங்கள் சொத்தில் தொடர்ந்து வசிக்கலாம் அல்லது பயன்படுத்தலாம். கடன் தொகை முழுமையாகத் திருப்பிச் செலுத்தப்பட்ட பிறகு, <span data-config-text="documentReturnDays" data-allow-placeholder="true">[X]</span> வேலை நாட்களுக்குள் கடன் நிறைவுக் கடிதம் மற்றும் அடமான விடுவிப்பு உதவியுடன் உங்கள் அசல் ஆவணங்கள் திருப்பி வழங்கப்படும்.',

      /* Home – Section 9: Enquiry Form */
      "form.eyebrow": "விரைவு கடன் விசாரணை",
      "form.title": "உங்கள் கடன் தேவையைப் பற்றி கூறுங்கள்.",
      "form.subtitle": "சில அடிப்படை விவரங்களைப் பகிருங்கள். அதே வேலை நாளில் நாங்கள் உங்களை அழைப்போம்.",
      "form.asideTitle": "விசாரணை அனுப்பிய பிறகு என்ன நடக்கும்?",
      "form.asideIntro":
        "உங்கள் விசாரணை நேரடியாக எங்கள் கோயம்புத்தூர் அலுவலகக் குழுவுக்கு மட்டுமே செல்லும் — வெளி முகவர்களுக்குப் பகிரப்படாது.",
      "form.aside1": "அதே வேலை நாளில் எங்கள் உள்ளூர் கடன் ஆலோசகரிடம் இருந்து அழைப்பு.",
      "form.aside2": "தகுதியான கடன் தொகை, கால அளவு மற்றும் ஆவணங்களின் தெளிவான விளக்கம்.",
      "form.aside3": "இந்த நிலையில் எந்த ஆவணத்தையும் பதிவேற்றத் தேவையில்லை — அடிப்படை விவரங்கள் போதும்.",
      "form.aside4": "விரும்பினால் காந்திபுதூர் அலுவலகத்திற்கு நேரில் வந்து பேசும் வசதி.",
      "form.labelName": "முழுப் பெயர்",
      "form.phName": "உங்கள் முழுப் பெயரை உள்ளிடவும்",
      "form.labelMobile": "மொபைல் எண்",
      "form.phMobile": "10 இலக்க மொபைல் எண்",
      "form.labelCity": "நகரம் / பகுதி",
      "form.phCity": "உதா: காந்திபுதூர், ஆர்.எஸ்.புரம், பீளமேடு, பொள்ளாச்சி",
      "form.labelAmount": "தேவையான கடன் தொகை",
      "form.optAmountDefault": "கடன் தொகையைத் தேர்ந்தெடுக்கவும்",
      "form.optAmount1": "₹2 முதல் ₹5 லட்சம்",
      "form.optAmount2": "₹5 முதல் ₹10 லட்சம்",
      "form.optAmount3": "₹10 முதல் ₹15 லட்சம்",
      "form.optAmount4": "₹15 முதல் ₹20 லட்சம்",
      "form.labelProperty": "சொத்து வகை",
      "form.optPropDefault": "சொத்து வகையைத் தேர்ந்தெடுக்கவும்",
      "form.optProp1": "வீடு / அடுக்குமாடி வீடு",
      "form.optProp2": "கடை / வணிகச் சொத்து",
      "form.optProp3": "மனை (Plot)",
      "form.labelEmployment": "தொழில் வகை",
      "form.optEmpDefault": "தொழில் வகையைத் தேர்ந்தெடுக்கவும்",
      "form.optEmp1": "சம்பளம் வாங்குபவர்",
      "form.optEmp2": "சுயதொழில் / வியாபாரி",
      "form.labelIncome": "மாத வருமானம்",
      "form.optIncDefault": "மாத வருமானத்தைத் தேர்ந்தெடுக்கவும்",
      "form.optInc1": "₹25,000-க்குக் கீழ்",
      "form.optInc2": "₹25,000 முதல் ₹50,000 வரை",
      "form.optInc3": "₹50,000 முதல் ₹1 லட்சம் வரை",
      "form.optInc4": "₹1 லட்சத்திற்கு மேல்",
      "form.labelEmis": "தற்போதைய மாதத் தவணைகள் (EMIs)",
      "form.optEmiDefault": "தற்போதைய EMI விவரத்தைத் தேர்ந்தெடுக்கவும்",
      "form.optEmi1": "இல்லை",
      "form.optEmi2": "₹10,000-க்குக் கீழ்",
      "form.optEmi3": "₹10,000 முதல் ₹25,000 வரை",
      "form.optEmi4": "₹25,000 முதல் ₹50,000 வரை",
      "form.optEmi5": "₹50,000-க்கு மேல்",
      "form.consent_html":
        'எனது விசாரணை தொடர்பாக ஆர்யோ ஃபைனான்ஸ் என்னை அழைக்க, SMS அல்லது WhatsApp அனுப்ப ஒப்புக்கொள்கிறேன்; மேலும் <a href="/privacy-policy/">தனியுரிமைக் கொள்கையை</a> ஏற்கிறேன்.',
      "form.privacyNote":
        "இந்த ஆரம்ப விசாரணைப் படிவத்தில் ஆதார், பான் எண், வங்கி விவரங்கள் அல்லது சொத்து ஆவணங்களைப் பகிர வேண்டாம்.",

      /* Home – Section 10: Contact */
      "contact.eyebrow": "நேரில் அல்லது தொடர்பு கொள்ள",
      "contact.title": "எங்கள் கோயம்புத்தூர் குழுவை நேரில் சந்தியுங்கள்",
      "contact.lead":
        "நேரில் பேசித் தெரிந்துகொள்ள விரும்புகிறீர்களா? தமிழ் அல்லது ஆங்கிலத்தில் சொத்து அடமானக் கடன் விவரங்களை அறிய எங்கள் காந்திபுதூர் அலுவலகத்திற்கு வாருங்கள்.",
      "contact.officeTitle": "ஆர்யோ ஃபைனான்ஸ் – காந்திபுதூர் அலுவலகம்",
      "contact.addressLabel": "அலுவலக முகவரி",
      "contact.addressVal": "16, சென்னிமலை நகர், காந்திபுதூர், உப்பிலிபாளையம், கோயம்புத்தூர் - 641015",
      "contact.phoneLabel": "தொலைபேசி",
      "contact.whatsappLabel": "WhatsApp",
      "contact.emailLabel": "மின்னஞ்சல்",
      "contact.instagramLabel": "இன்ஸ்டாகிராம் (Instagram)",
      "contact.hoursLabel": "அலுவலக நேரம்",
      "contact.pendingNotice":
        "நேரடி தொலைபேசி, WhatsApp, மின்னஞ்சல் மற்றும் அலுவலக நேரம் எங்கள் அலுவலகத்தால் புதுப்பிக்கப்பட்டவுடன் இங்கே தோன்றும். அதுவரை, மேலே உள்ள விசாரணைப் படிவத்தைப் பயன்படுத்தவும் அல்லது காந்திபுதூர் அலுவலகத்திற்கு நேரில் வாருங்கள்.",
      "contact.mapTitle": "காந்திபுதூர், உப்பிலிபாளையம், கோயம்புத்தூர் - 641015",
      "contact.mapDesc": "16, சென்னிமலை நகர், காந்திபுதூர், உப்பிலிபாளையம், கோயம்புத்தூர் - 641015",
      "contact.grievancePrompt_html":
        'புகார்களுக்கு, எங்கள் <a href="/grievance/">குறைதீர்ப்பு (Grievance Redressal)</a> பக்கத்தைப் பார்க்கவும்.',

      /* LAP Landing Page */
      "lap.h1.badge": "கோயம்புத்தூர் சொத்து அடமானக் கடன் • விரைவான சரிபார்ப்பு",
      "lap.h1.title": "கோயம்புத்தூரில் சொத்து அடமானக் கடன் — சரிபார்ப்புக்குப் பிறகு ஒரே வாரத்தில்.",
      "lap.h1.sub":
        "கோயம்புத்தூரில் உள்ள உங்கள் வீடு, அடுக்குமாடி வீடு, கடை, அலுவலகம், கிடங்கு அல்லது அங்கீகரிக்கப்பட்ட மனையின் மீது ₹2 லட்சம் முதல் ₹20 லட்சம் வரை 7 ஆண்டுகள் வரை கடன்.",
      "lap.h2.badge": "வியாபார வளர்ச்சிக்கான கடன் • கோயம்புத்தூர்",
      "lap.h2.title": "உங்கள் சொந்த சொத்தின் மூலம் உங்கள் வியாபாரத்தை விரிவுபடுத்துங்கள்.",
      "lap.h2.sub":
        "வியாபார விரிவாக்கம் மற்றும் நடைமுறை மூலதனத்திற்கு ₹2 லட்சம் முதல் ₹20 லட்சம் வரை சொத்து அடமானக் கடன் — 7 ஆண்டுகள் வரை எளிய மாத EMI.",
      "lap.h3.badge": "உரிமம் பெற்ற உள்ளூர் நிறுவனம் • காந்திபுதூர், கோயம்புத்தூர்",
      "lap.h3.title": "நேரில் சந்தித்துப் பேசக்கூடிய உரிமம் பெற்ற கோயம்புத்தூர் கடன் நிறுவனம்.",
      "lap.h3.sub":
        "தமிழ்நாடு பணக்கடன் வழங்குநர்கள் சட்டத்தின் கீழ் உரிமம் பெற்ற காந்திபுதூர் அலுவலகம். தெளிவான எழுத்துப்பூர்வ நிபந்தனைகள் மற்றும் நேரடி வழிகாட்டல்.",
      "lap.factsTitle": "முக்கிய கடன் சிறப்பம்சங்கள்",
      "lap.fact1.title": "₹2 லட்சம் முதல் ₹20 லட்சம் வரை",
      "lap.fact1.desc": "வியாபார வளர்ச்சி, நடைமுறை மூலதனம், கல்வி, மருத்துவம் அல்லது குடும்பத் தேவைகளுக்கு ஏற்றது.",
      "lap.fact2.title": "7 ஆண்டுகள் வரை கால அவகாசம்",
      "lap.fact2.desc": "உங்கள் மாத வருமானத்திற்கு ஏற்ப வசதியான EMI முறையில் திருப்பிச் செலுத்தலாம்.",
      "lap.fact3.title": "கோயம்புத்தூர் சொந்த அலுவலகம்",
      "lap.fact3.desc": "16, சென்னிமலை நகர், காந்திபுதூர், உப்பிலிபாளையம், கோயம்புத்தூர் - 641015 — எங்கள் குழுவை நேரில் சந்தித்துப் பேசலாம்.",
      "lap.ctaBandTitle": "உங்கள் சொத்து அடமானக் கடன் வாய்ப்பை அறியத் தயாரா?",
      "lap.ctaBandSub": "அதே வேலை நாளில் கோயம்புத்தூர் அலுவலக அழைப்பைப் பெற உங்கள் அடிப்படை விவரங்களைப் பகிருங்கள்.",
      "lap.ctaBandBtn": "விசாரணைப் படிவத்திற்குச் செல்லவும்",

      /* Thank You Page */
      "ty.title": "நன்றி. உங்கள் விசாரணையைப் பெற்றுக்கொண்டோம்.",
      "ty.body": "எங்கள் குழு ஒரு வேலை நாளுக்குள் உங்களை அழைக்கும்.",
      "ty.refLabel": "விசாரணை குறிப்பு எண்:",
      "ty.nextNote":
        "நாங்கள் அழைக்கும்போது விரைவாக உதவ உங்கள் அடிப்படை KYC மற்றும் சொத்து ஆவணப் பட்டியலைப் பார்த்து வைத்துக்கொள்ளுங்கள்.",

      /* About Page */
      "about.bannerTitle": "ஆர்யோ ஃபைனான்ஸ் பற்றி",
      "about.bannerSub":
        "தமிழ்நாடு பணக்கடன் வழங்குநர்கள் சட்டத்தின் கீழ் உரிமம் பெற்ற கோயம்புத்தூர் கூட்டாண்மை நிறுவனம் — தெளிவான சொத்து அடமானக் கடனில் கவனம் செலுத்துகிறது.",

      /* Contact Page */
      "contactPage.bannerTitle": "ஆர்யோ ஃபைனான்ஸ் தொடர்பு",
      "contactPage.bannerSub":
        "₹2 லட்சம் முதல் ₹20 லட்சம் வரை சொத்து அடமானக் கடனுக்கு காந்திபுதூர் அலுவலகத்திற்கு நேரில் வாருங்கள் அல்லது ஆன்லைனில் விசாரிங்கள்.",

      /* Legal Page Titles */
      "legal.privacyTitle": "தனியுரிமைக் கொள்கை (Privacy Policy)",
      "legal.termsTitle": "விதிமுறைகள் மற்றும் நிபந்தனைகள் (Terms & Conditions)",
      "legal.refundTitle": "திரும்பப் பெறுதல் & ரத்து கொள்கை (Refund & Cancellation Policy)",
      "legal.disclaimerTitle": "பொறுப்புத் துறப்பு (Disclaimer)",
      "legal.grievanceTitle": "குறைதீர்ப்பு (Grievance Redressal)",
      "legal.fairPracticesTitle": "நியாயமான நடைமுறைக் கோட்பாடு (Fair Practices Code)",
      "legal.devReviewNotice":
        "வெளியீட்டிற்கு முந்தைய குறிப்பு: இந்தப் பக்கத்தில் உள்ள சட்ட மற்றும் இணக்க உள்ளடக்கத்தில் மாற்றத்தக்க வணிக இடநிரப்பிகள் உள்ளன; பொது வெளியீட்டிற்கு முன்பு தகுதிவாய்ந்த வழக்கறிஞர் அல்லது பட்டயக் கணக்காளரால் (CA) மதிப்பாய்வு செய்யப்பட வேண்டும்.",

      /* Footer */
      "footer.desc":
        "சம்பளம் வாங்குபவர்கள், சுயதொழில் செய்பவர்கள் மற்றும் சிறு வியாபாரிகளுக்கு ₹2 லட்சம் முதல் ₹20 லட்சம் வரை சொத்து அடமானக் கடன் வழங்கும் கோயம்புத்தூர் கூட்டாண்மை நிறுவனம்.",
      "footer.licencePrefix": "தமிழ்நாடு பணக்கடன் வழங்குநர்கள் சட்டத்தின் கீழ் உரிமம் பெற்றது.",
      "footer.quickLinks": "விரைவு இணைப்புகள்",
      "footer.legalLinks": "சட்டம் & இணக்கம்",
      "footer.officeHeading": "எங்கள் அலுவலகம்",
      "footer.linkLap": "LAP விரைவு விசாரணை",
      "footer.copyright": "ஆர்யோ ஃபைனான்ஸ். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
      "footer.disclaimer":
        "கடன் அனுமதி, தொகை, கால அளவு மற்றும் வட்டி விகிதம் ஆகியவை ஆவணச் சரிபார்ப்பு, சொத்து சட்ட மற்றும் தொழில்நுட்ப மதிப்பீடு மற்றும் ஆர்யோ ஃபைனான்ஸ் கடன் கொள்கைக்கு உட்பட்டவை. விசாரணை அனுப்புவது கடன் உறுதியாகும் என்பதற்கு உத்தரவாதம் அல்ல."
    }
  };

  function getSavedLanguage() {
    var params = new URLSearchParams(window.location.search);
    var queryLang = params.get("lang");
    if (queryLang === "ta" || queryLang === "en") {
      try {
        window.localStorage.setItem(STORAGE_KEY, queryLang);
      } catch (e) {}
      return queryLang;
    }
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "ta" || saved === "en") return saved;
    } catch (e) {}
    return "en";
  }

  function t(key, lang) {
    var active = lang || getCurrentLanguage();
    return (TRANSLATIONS[active] && TRANSLATIONS[active][key]) || TRANSLATIONS.en[key] || "";
  }

  function getCurrentLanguage() {
    return document.documentElement.getAttribute("lang") === "ta" ? "ta" : "en";
  }

  function applyLanguage(lang) {
    var target = lang === "ta" ? "ta" : "en";
    document.documentElement.setAttribute("lang", target);

    try {
      window.localStorage.setItem(STORAGE_KEY, target);
    } catch (e) {}

    // 1. Plain text translations
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var val = t(key, target);
      if (val) el.textContent = val;
    });

    // 2. HTML translations (trusted internal dictionary only)
    var basePrefix =
      window.ARYO_CONFIG_HELPERS && window.ARYO_CONFIG_HELPERS.getBasePrefix
        ? window.ARYO_CONFIG_HELPERS.getBasePrefix()
        : "./";
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      var val = t(key, target);
      if (val) {
        el.innerHTML = val.replace(/href="\//g, 'href="' + basePrefix);
      }
    });

    // 3. Placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      var val = t(key, target);
      if (val) el.setAttribute("placeholder", val);
    });

    // 4. ARIA labels
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      var val = t(key, target);
      if (val) el.setAttribute("aria-label", val);
    });

    // 5. Long bilingual blocks (About & Legal pages)
    document.querySelectorAll("[data-lang-block]").forEach(function (block) {
      var blockLang = block.getAttribute("data-lang-block");
      block.hidden = blockLang !== target;
    });

    // 6. Toggle button active states
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var btnLang = btn.getAttribute("data-set-lang");
      var active = btnLang === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // 7. Page title translation if provided on <body>
    var titleAttr = target === "ta" ? "data-title-ta" : "data-title-en";
    var pageTitle = document.body && document.body.getAttribute(titleAttr);
    if (pageTitle) {
      document.title = pageTitle;
    }

    // 8. Re-apply SITE_CONFIG & kinetic hero headline transition
    if (window.ARYO_CONFIG_HELPERS) {
      window.ARYO_CONFIG_HELPERS.applySiteConfig(target);
    }
    if (typeof window.ARYO_KINETIC === "function") {
      window.ARYO_KINETIC();
    }
  }

  function bindLanguageButtons() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-set-lang]");
      if (!btn) return;
      var newLang = btn.getAttribute("data-set-lang");
      applyLanguage(newLang);
    });
  }

  window.ARYO_I18N = {
    t: t,
    setLanguage: applyLanguage,
    getLanguage: getCurrentLanguage,
    apply: function () {
      applyLanguage(getCurrentLanguage());
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    bindLanguageButtons();
    applyLanguage(getSavedLanguage());
  });
})();
