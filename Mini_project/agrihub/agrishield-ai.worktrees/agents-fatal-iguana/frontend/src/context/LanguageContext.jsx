import React, { createContext, useContext, useState, useCallback } from "react";

const LanguageContext = createContext();

const translations = {
  // ── Navigation ──────────────────────────────────────────────────────────
  "nav.home": { en: "Home", kn: "ಮುಖಪುಟ", hi: "होम" },
  "nav.diagnose": { en: "Diagnose", kn: "ರೋಗ ಪತ್ತೆ", hi: "निदान" },
  "nav.jobs": { en: "Jobs", kn: "ಕೆಲಸಗಳು", hi: "नौकरियाँ" },
  "nav.machinery": { en: "Machinery", kn: "ಯಂತ್ರೋಪಕರಣ", hi: "मशीनरी" },
  "nav.weather": { en: "Weather", kn: "ಹವಾಮಾನ", hi: "मौसम" },

  // ── Common buttons ──────────────────────────────────────────────────────
  "btn.submit": { en: "Submit", kn: "ಸಲ್ಲಿಸು", hi: "जमा करें" },
  "btn.delete": { en: "Delete", kn: "ಅಳಿಸು", hi: "हटाएं" },
  "btn.cancel": { en: "Cancel", kn: "ರದ್ದು", hi: "रद्द करें" },
  "btn.add": { en: "+ Add", kn: "+ ಸೇರಿಸು", hi: "+ जोड़ें" },
  "btn.browse": { en: "Browse", kn: "ಬ್ರೌಸ್", hi: "ब्राउज़ करें" },
  "btn.login": { en: "Login", kn: "ಲಾಗಿನ್", hi: "लॉगिन" },
  "btn.register": { en: "Register", kn: "ನೋಂದಣಿ", hi: "रजिस्टर" },
  "btn.seeAll": { en: "See all", kn: "ಎಲ್ಲಾ ನೋಡಿ", hi: "सभी देखें" },
  "btn.callOwner": { en: "Call Owner", kn: "ಮಾಲೀಕರಿಗೆ ಕರೆ", hi: "मालिक को कॉल करें" },
  "btn.postJob": { en: "Post Job", kn: "ಕೆಲಸ ಪೋಸ್ಟ್", hi: "नौकरी पोस्ट करें" },
  "btn.listEquipment": { en: "List Equipment", kn: "ಉಪಕರಣ ಪಟ್ಟಿ", hi: "उपकरण सूची" },
  "btn.markSoldOut": { en: "Mark Sold Out", kn: "ಮಾರಾಟವಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ", hi: "बिक गया चिह्नित करें" },
  "btn.markAvailable": { en: "Mark Available", kn: "ಲಭ್ಯವಿದೆ ಎಂದು ಗುರುತಿಸಿ", hi: "उपलब्ध चिह्नित करें" },
  "btn.applyNow": { en: "Apply Now", kn: "ಈಗ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ", hi: "अभी आवेदन करें" },
  "btn.viewGuidelines": { en: "View Guidelines", kn: "ಮಾರ್ಗಸೂಚಿ ನೋಡಿ", hi: "दिशानिर्देश देखें" },
  "btn.addListing": { en: "Add Listing", kn: "ಪಟ್ಟಿ ಸೇರಿಸಿ", hi: "लिस्टिंग जोड़ें" },

  // ── Dashboard ───────────────────────────────────────────────────────────
  "dashboard.greeting": { en: "Namaskara,", kn: "ನಮಸ್ಕಾರ,", hi: "नमस्कार," },
  "dashboard.quickActions": { en: "Quick Actions", kn: "ತ್ವರಿತ ಕ್ರಿಯೆಗಳು", hi: "त्वरित क्रियाएं" },
  "dashboard.diagnoseCrop": { en: "Diagnose Crop", kn: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ", hi: "फसल निदान" },
  "dashboard.findWorkers": { en: "Find Workers", kn: "ಕೆಲಸಗಾರರನ್ನು ಹುಡುಕಿ", hi: "श्रमिक खोजें" },
  "dashboard.rentMachinery": { en: "Rent Machinery", kn: "ಯಂತ್ರೋಪಕರಣ ಬಾಡಿಗೆ", hi: "मशीनरी किराए पर लें" },
  "dashboard.marketPrices": { en: "Market Prices", kn: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು", hi: "बाज़ार भाव" },
  "dashboard.recentJobs": { en: "Recent Jobs near you", kn: "ನಿಮ್ಮ ಹತ್ತಿರದ ಇತ್ತೀಚಿನ ಕೆಲಸಗಳು", hi: "आपके पास हाल की नौकरियाँ" },
  "dashboard.noJobs": { en: "No recent jobs found.", kn: "ಇತ್ತೀಚಿನ ಕೆಲಸಗಳು ಕಂಡುಬಂದಿಲ್ಲ.", hi: "कोई हालिया नौकरी नहीं मिली." },
  "dashboard.currentWeather": { en: "Current Weather", kn: "ಪ್ರಸ್ತುತ ಹವಾಮಾನ", hi: "वर्तमान मौसम" },
  "dashboard.loadingWeather": { en: "Loading weather...", kn: "ಹವಾಮಾನ ಲೋಡ್ ಆಗುತ್ತಿದೆ...", hi: "मौसम लोड हो रहा है..." },

  // ── Sub-Dashboard Tabs ──────────────────────────────────────────────────
  "tab.machineries": { en: "Machineries", kn: "ಯಂತ್ರೋಪಕರಣಗಳು", hi: "मशीनरी" },
  "tab.crops": { en: "Crops", kn: "ಬೆಳೆಗಳು", hi: "फसलें" },
  "tab.schemes": { en: "Schemes", kn: "ಯೋಜನೆಗಳು", hi: "योजनाएं" },
  "tab.loans": { en: "Loans", kn: "ಸಾಲಗಳು", hi: "ऋण" },

  // ── Machinery Page ──────────────────────────────────────────────────────
  "machinery.title": { en: "Rent Machinery", kn: "ಯಂತ್ರೋಪಕರಣ ಬಾಡಿಗೆ", hi: "मशीनरी किराए पर लें" },
  "machinery.browse": { en: "Browse", kn: "ಬ್ರೌಸ್", hi: "ब्राउज़ करें" },
  "machinery.myMachinery": { en: "My Machinery", kn: "ನನ್ನ ಯಂತ್ರೋಪಕರಣ", hi: "मेरी मशीनरी" },
  "machinery.noEquipment": { en: "No equipment found.", kn: "ಉಪಕರಣ ಕಂಡುಬಂದಿಲ್ಲ.", hi: "कोई उपकरण नहीं मिला." },
  "machinery.noListed": { en: "You haven't listed any equipment.", kn: "ನೀವು ಯಾವುದೇ ಉಪಕರಣ ಪಟ್ಟಿ ಮಾಡಿಲ್ಲ.", hi: "आपने कोई उपकरण सूचीबद्ध नहीं किया है." },
  "machinery.listEquipment": { en: "List Equipment", kn: "ಉಪಕರಣ ಪಟ್ಟಿ", hi: "उपकरण सूचीबद्ध करें" },
  "machinery.category": { en: "Category", kn: "ವರ್ಗ", hi: "श्रेणी" },
  "machinery.brand": { en: "Brand (Optional)", kn: "ಬ್ರ್ಯಾಂಡ್ (ಐಚ್ಛಿಕ)", hi: "ब्रांड (वैकल्पिक)" },
  "machinery.description": { en: "Description", kn: "ವಿವರಣೆ", hi: "विवरण" },
  "machinery.pricePerDay": { en: "Price Per Day (₹)", kn: "ಪ್ರತಿ ದಿನ ಬೆಲೆ (₹)", hi: "प्रति दिन कीमत (₹)" },
  "machinery.contactPhone": { en: "Contact Phone", kn: "ಸಂಪರ್ಕ ಫೋನ್", hi: "संपर्क फोन" },
  "machinery.available": { en: "Available", kn: "ಲಭ್ಯವಿದೆ", hi: "उपलब्ध" },
  "machinery.unavailable": { en: "Unavailable", kn: "ಲಭ್ಯವಿಲ್ಲ", hi: "अनुपलब्ध" },
  "machinery.markUnavailable": { en: "Mark Unavailable", kn: "ಲಭ್ಯವಿಲ್ಲ ಎಂದು ಗುರುತಿಸಿ", hi: "अनुपलब्ध चिह्नित करें" },
  "machinery.markAvailable": { en: "Mark Available", kn: "ಲಭ್ಯವಿದೆ ಎಂದು ಗುರುತಿಸಿ", hi: "उपलब्ध चिह्नित करें" },
  "machinery.all": { en: "All", kn: "ಎಲ್ಲಾ", hi: "सभी" },
  "machinery.perDay": { en: "/ day", kn: "/ ದಿನ", hi: "/ दिन" },

  // ── Job Board Page ──────────────────────────────────────────────────────
  "jobs.title": { en: "Job Board", kn: "ಉದ್ಯೋಗ ಮಂಡಳಿ", hi: "जॉब बोर्ड" },
  "jobs.feed": { en: "Job Feed", kn: "ಉದ್ಯೋಗ ಫೀಡ್", hi: "जॉब फीड" },
  "jobs.myPosts": { en: "My Posts", kn: "ನನ್ನ ಪೋಸ್ಟ್‌ಗಳು", hi: "मेरी पोस्ट" },
  "jobs.postJob": { en: "+ Post Job", kn: "+ ಕೆಲಸ ಪೋಸ್ಟ್", hi: "+ नौकरी पोस्ट करें" },
  "jobs.allWorkTypes": { en: "All Work Types", kn: "ಎಲ್ಲಾ ಕೆಲಸ ಪ್ರಕಾರಗಳು", hi: "सभी कार्य प्रकार" },
  "jobs.noJobs": { en: "No jobs found.", kn: "ಕೆಲಸಗಳು ಕಂಡುಬಂದಿಲ್ಲ.", hi: "कोई नौकरी नहीं मिली." },
  "jobs.noPostsYet": { en: "You haven't posted any jobs.", kn: "ನೀವು ಯಾವುದೇ ಕೆಲಸ ಪೋಸ್ಟ್ ಮಾಡಿಲ್ಲ.", hi: "आपने कोई नौकरी पोस्ट नहीं की है." },
  "jobs.completed": { en: "Completed", kn: "ಪೂರ್ಣಗೊಂಡಿದೆ", hi: "पूर्ण" },
  "jobs.postNewJob": { en: "Post a New Job", kn: "ಹೊಸ ಕೆಲಸ ಪೋಸ್ಟ್ ಮಾಡಿ", hi: "नई नौकरी पोस्ट करें" },
  "jobs.workType": { en: "Work Type", kn: "ಕೆಲಸ ಪ್ರಕಾರ", hi: "कार्य प्रकार" },
  "jobs.workersNeeded": { en: "Workers Needed", kn: "ಅಗತ್ಯ ಕೆಲಸಗಾರರು", hi: "आवश्यक श्रमिक" },
  "jobs.duration": { en: "Duration (Days)", kn: "ಅವಧಿ (ದಿನಗಳು)", hi: "अवधि (दिन)" },
  "jobs.salary": { en: "Salary Amount (₹)", kn: "ವೇತನ (₹)", hi: "वेतन (₹)" },
  "jobs.salaryType": { en: "Salary Type", kn: "ವೇತನ ಪ್ರಕಾರ", hi: "वेतन प्रकार" },
  "jobs.perDay": { en: "Per Day", kn: "ಪ್ರತಿ ದಿನ", hi: "प्रति दिन" },
  "jobs.contract": { en: "Total Contract", kn: "ಒಟ್ಟು ಗುತ್ತಿಗೆ", hi: "कुल ठेका" },
  "jobs.amenities": { en: "Amenities Provided", kn: "ಒದಗಿಸಿದ ಸೌಲಭ್ಯಗಳು", hi: "प्रदान की गई सुविधाएँ" },

  // ── Weather Page ────────────────────────────────────────────────────────
  "weather.title": { en: "Weather & Markets", kn: "ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ", hi: "मौसम और बाज़ार" },
  "weather.loading": { en: "Loading weather...", kn: "ಹವಾಮಾನ ಲೋಡ್ ಆಗುತ್ತಿದೆ...", hi: "मौसम लोड हो रहा है..." },
  "weather.failed": { en: "Failed to load weather data.", kn: "ಹವಾಮಾನ ಡೇಟಾ ಲೋಡ್ ಆಗಿಲ್ಲ.", hi: "मौसम डेटा लोड होने में विफल." },
  "weather.forecast": { en: "5-Day Forecast", kn: "5 ದಿನದ ಮುನ್ಸೂಚನೆ", hi: "5 दिन का पूर्वानुमान" },
  "weather.today": { en: "Today", kn: "ಇಂದು", hi: "आज" },
  "weather.feels": { en: "Feels", kn: "ಅನುಭವ", hi: "अनुभव" },
  "weather.marketPrices": { en: "Local Market Prices (Mandi)", kn: "ಸ್ಥಳೀಯ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು (ಮಂಡಿ)", hi: "स्थानीय बाज़ार भाव (मंडी)" },
  "weather.mandiNote": {
    en: "*Live Mandi API integration coming soon. Showing reference prices.",
    kn: "*ಲೈವ್ ಮಂಡಿ API ಸಂಯೋಜನೆ ಶೀಘ್ರದಲ್ಲೇ ಬರುತ್ತಿದೆ. ಉಲ್ಲೇಖ ಬೆಲೆಗಳನ್ನು ತೋರಿಸುತ್ತಿದೆ.",
    hi: "*लाइव मंडी API एकीकरण जल्द आ रहा है। संदर्भ मूल्य दिखा रहे हैं."
  },
  "weather.crop": { en: "Crop", kn: "ಬೆಳೆ", hi: "फसल" },
  "weather.estPrice": { en: "Est. Price (₹/Quintal)", kn: "ಅಂ. ಬೆಲೆ (₹/ಕ್ವಿಂಟಲ್)", hi: "अनु. मूल्य (₹/क्विंटल)" },
  "weather.trend": { en: "Trend", kn: "ಪ್ರವೃತ್ತಿ", hi: "रुझान" },

  // ── Onboarding ──────────────────────────────────────────────────────────
  "onboarding.appName": { en: "AgriHub AI", kn: "AgriHub AI", hi: "AgriHub AI" },
  "onboarding.loginPrompt": { en: "Don't have an account? ", kn: "ಖಾತೆ ಇಲ್ಲವೇ? ", hi: "खाता नहीं है? " },
  "onboarding.registerPrompt": { en: "Already have an account? ", kn: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ", hi: "पहले से खाता है? " },
  "onboarding.welcomeBack": { en: "Welcome back!", kn: "ಮತ್ತೆ ಸ್ವಾಗತ!", hi: "वापसी पर स्वागत!" },
  "onboarding.registerSuccess": { en: "Registration successful! Verify OTP.", kn: "ನೋಂದಣಿ ಯಶಸ್ವಿ! OTP ಪರಿಶೀಲಿಸಿ.", hi: "पंजीकरण सफल! OTP सत्यापित करें." },

  // ── Crops Marketplace ───────────────────────────────────────────────────
  "crops.title": { en: "Crop Marketplace", kn: "ಬೆಳೆ ಮಾರುಕಟ್ಟೆ", hi: "फसल बाज़ार" },
  "crops.browse": { en: "Browse", kn: "ಬ್ರೌಸ್", hi: "ब्राउज़ करें" },
  "crops.addListing": { en: "+ Add Listing", kn: "+ ಪಟ್ಟಿ ಸೇರಿಸಿ", hi: "+ लिस्टिंग जोड़ें" },
  "crops.noCrops": { en: "No crops listed yet.", kn: "ಇನ್ನೂ ಯಾವುದೇ ಬೆಳೆಗಳು ಪಟ್ಟಿ ಮಾಡಿಲ್ಲ.", hi: "अभी तक कोई फसल सूचीबद्ध नहीं है." },
  "crops.cropTitle": { en: "Crop Title", kn: "ಬೆಳೆ ಶೀರ್ಷಿಕೆ", hi: "फसल शीर्षक" },
  "crops.description": { en: "Description", kn: "ವಿವರಣೆ", hi: "विवरण" },
  "crops.quantity": { en: "Quantity (kg)", kn: "ಪ್ರಮಾಣ (ಕೆ.ಜಿ)", hi: "मात्रा (किग्रा)" },
  "crops.price": { en: "Price (₹)", kn: "ಬೆಲೆ (₹)", hi: "कीमत (₹)" },
  "crops.location": { en: "Location", kn: "ಸ್ಥಳ", hi: "स्थान" },
  "crops.sellerName": { en: "Seller Name", kn: "ಮಾರಾಟಗಾರರ ಹೆಸರು", hi: "विक्रेता का नाम" },
  "crops.sellerContact": { en: "Seller Contact", kn: "ಮಾರಾಟಗಾರ ಸಂಪರ್ಕ", hi: "विक्रेता संपर्क" },
  "crops.sellerEmail": { en: "Seller Email (optional)", kn: "ಮಾರಾಟಗಾರ ಇಮೇಲ್ (ಐಚ್ಛಿಕ)", hi: "विक्रेता ईमेल (वैकल्पिक)" },
  "crops.available": { en: "Available", kn: "ಲಭ್ಯವಿದೆ", hi: "उपलब्ध" },
  "crops.soldOut": { en: "Sold Out", kn: "ಮಾರಾಟವಾಗಿದೆ", hi: "बिक गया" },
  "crops.addCrop": { en: "Add Crop Listing", kn: "ಬೆಳೆ ಪಟ್ಟಿ ಸೇರಿಸಿ", hi: "फसल लिस्टिंग जोड़ें" },
  "crops.seller": { en: "Seller", kn: "ಮಾರಾಟಗಾರ", hi: "विक्रेता" },

  // ── Schemes ─────────────────────────────────────────────────────────────
  "schemes.title": { en: "Government Schemes", kn: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು", hi: "सरकारी योजनाएं" },
  "schemes.noSchemes": { en: "No schemes available.", kn: "ಯಾವುದೇ ಯೋಜನೆಗಳು ಲಭ್ಯವಿಲ್ಲ.", hi: "कोई योजना उपलब्ध नहीं है." },

  // ── Loans ───────────────────────────────────────────────────────────────
  "loans.title": { en: "Agricultural Loans", kn: "ಕೃಷಿ ಸಾಲಗಳು", hi: "कृषि ऋण" },
  "loans.noLoans": { en: "No loans available.", kn: "ಯಾವುದೇ ಸಾಲಗಳು ಲಭ್ಯವಿಲ್ಲ.", hi: "कोई ऋण उपलब्ध नहीं है." },
  "loans.interestRate": { en: "Interest Rate", kn: "ಬಡ್ಡಿ ದರ", hi: "ब्याज दर" },

  // ── Voice Bot ───────────────────────────────────────────────────────────
  "voice.unsupported": { en: "Voice commands not supported in this browser.", kn: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಆಜ್ಞೆಗಳು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.", hi: "इस ब्राउज़र में वॉयस कमांड समर्थित नहीं हैं." },
  "voice.listening": { en: "Listening...", kn: "ಕೇಳುತ್ತಿದೆ...", hi: "सुन रहा है..." },
  "voice.notRecognized": { en: "Command not recognized", kn: "ಆಜ್ಞೆ ಗುರುತಿಸಲಿಲ್ಲ", hi: "कमांड पहचाना नहीं गया" },
  "voice.navigating": { en: "Navigating to", kn: "ಇಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದೆ", hi: "पर जा रहे हैं" },

  // ── Statuses ────────────────────────────────────────────────────────────
  "status.offline": { en: "You're currently offline", kn: "ನೀವು ಪ್ರಸ್ತುತ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ", hi: "आप वर्तमान में ऑफ़लाइन हैं" },
  "status.offlineNote": { en: "AgriHub is running in offline mode. Syncing is paused.", kn: "AgriHub ಆಫ್‌ಲೈನ್ ಮೋಡ್‌ನಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದೆ. ಸಿಂಕ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ.", hi: "AgriHub ऑफ़लाइन मोड में चल रहा है। सिंक रुका हुआ है." },

  // ── Language Selector ───────────────────────────────────────────────────
  "lang.label": { en: "Language", kn: "ಭಾಷೆ", hi: "भाषा" },
  "lang.en": { en: "English", kn: "English", hi: "English" },
  "lang.kn": { en: "ಕನ್ನಡ", kn: "ಕನ್ನಡ", hi: "ಕನ್ನಡ" },
  "lang.hi": { en: "हिन्दी", kn: "हिन्दी", hi: "हिन्दी" },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem("agrihub_lang") || "en";
  });

  const t = useCallback(
    (key) => {
      const entry = translations[key];
      if (!entry) return key;
      return entry[lang] || entry.en || key;
    },
    [lang]
  );

  const changeLang = useCallback((newLang) => {
    setLang(newLang);
    localStorage.setItem("agrihub_lang", newLang);
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

export default LanguageContext;
