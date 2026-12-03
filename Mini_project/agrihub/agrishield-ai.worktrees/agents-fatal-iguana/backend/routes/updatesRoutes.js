const express = require("express");
const router = express.Router();
const axios = require("axios");
const Crop = require("../models/Crop");
const Scheme = require("../models/Scheme");
const Loan = require("../models/Loan");

// ---------------------------------------------------------------------------
// Brevo email helper
// ---------------------------------------------------------------------------
const TEST_SUBSCRIBERS = [
  { name: "Ravi Kumar", email: "ravi.farmer@example.com", preferredLang: "en" },
  { name: "ಮಹೇಶ್ ಗೌಡ", email: "mahesh.gowda@example.com", preferredLang: "kn" },
  { name: "अनिल यादव", email: "anil.yadav@example.com", preferredLang: "hi" },
];

const emailStrings = {
  en: {
    subject: "New Crop Listed on AgriHub!",
    greeting: "Hello",
    body: "A new crop has been listed on AgriHub Marketplace.",
    title: "Crop",
    price: "Price",
    quantity: "Quantity",
    location: "Location",
    seller: "Seller",
    cta: "Visit AgriHub to view the listing.",
  },
  kn: {
    subject: "AgriHub ನಲ್ಲಿ ಹೊಸ ಬೆಳೆ ಪಟ್ಟಿ ಮಾಡಲಾಗಿದೆ!",
    greeting: "ನಮಸ್ಕಾರ",
    body: "AgriHub ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹೊಸ ಬೆಳೆಯನ್ನು ಪಟ್ಟಿ ಮಾಡಲಾಗಿದೆ.",
    title: "ಬೆಳೆ",
    price: "ಬೆಲೆ",
    quantity: "ಪ್ರಮಾಣ",
    location: "ಸ್ಥಳ",
    seller: "ಮಾರಾಟಗಾರ",
    cta: "ಪಟ್ಟಿಯನ್ನು ವೀಕ್ಷಿಸಲು AgriHub ಗೆ ಭೇಟಿ ನೀಡಿ.",
  },
  hi: {
    subject: "AgriHub पर नई फसल सूचीबद्ध!",
    greeting: "नमस्ते",
    body: "AgriHub मार्केटप्लेस पर एक नई फसल सूचीबद्ध की गई है।",
    title: "फसल",
    price: "कीमत",
    quantity: "मात्रा",
    location: "स्थान",
    seller: "विक्रेता",
    cta: "लिस्टिंग देखने के लिए AgriHub पर जाएं।",
  },
};

async function sendBrevoNotifications(crop) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("[Brevo] BREVO_API_KEY not set — skipping email notifications");
    return;
  }

  for (const subscriber of TEST_SUBSCRIBERS) {
    const lang = subscriber.preferredLang || "en";
    const s = emailStrings[lang] || emailStrings.en;

    const htmlContent = `
      <h2>${s.greeting}, ${subscriber.name}!</h2>
      <p>${s.body}</p>
      <ul>
        <li><strong>${s.title}:</strong> ${crop.title}</li>
        <li><strong>${s.price}:</strong> ₹${crop.price}</li>
        <li><strong>${s.quantity}:</strong> ${crop.quantity}</li>
        <li><strong>${s.location}:</strong> ${crop.location}</li>
        <li><strong>${s.seller}:</strong> ${crop.sellerName}</li>
      </ul>
      <p>${s.cta}</p>
    `;

    try {
      await axios.post(
        "https://api.brevo.com/v3/smtp/email",
        {
          sender: { name: "AgriHub", email: "noreply@agrihub.app" },
          to: [{ email: subscriber.email, name: subscriber.name }],
          subject: s.subject,
          htmlContent,
        },
        {
          headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
          },
        }
      );
      console.log(`[Brevo] Email sent to ${subscriber.email} (${lang})`);
    } catch (err) {
      console.error(`[Brevo] Failed to send to ${subscriber.email}:`, err.response?.data || err.message);
    }
  }
}

// ---------------------------------------------------------------------------
// CROP ENDPOINTS
// ---------------------------------------------------------------------------

// @route   GET /api/crops
router.get("/crops", async (req, res) => {
  try {
    const crops = await Crop.find().sort({ createdAt: -1 });
    res.json(crops);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/crops
router.post("/crops", async (req, res) => {
  try {
    const newCrop = new Crop(req.body);
    const crop = await newCrop.save();

    // Fire-and-forget email notifications
    sendBrevoNotifications(crop).catch((err) =>
      console.error("[Brevo] Notification error:", err.message)
    );

    res.json(crop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   PATCH /api/crops/:id/status
router.patch("/crops/:id/status", async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ msg: "Crop not found" });

    crop.status = crop.status === "Available" ? "Sold Out" : "Available";
    await crop.save();
    res.json(crop);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") return res.status(404).json({ msg: "Crop not found" });
    res.status(500).send("Server Error");
  }
});

// @route   DELETE /api/crops/:id
router.delete("/crops/:id", async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ msg: "Crop not found" });

    await crop.deleteOne();
    res.json({ msg: "Crop removed" });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") return res.status(404).json({ msg: "Crop not found" });
    res.status(500).send("Server Error");
  }
});

// ---------------------------------------------------------------------------
// SCHEME & LOAN ENDPOINTS
// ---------------------------------------------------------------------------

// @route   GET /api/schemes
router.get("/schemes", async (req, res) => {
  try {
    const schemes = await Scheme.find();
    res.json(schemes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/loans
router.get("/loans", async (req, res) => {
  try {
    const loans = await Loan.find();
    res.json(loans);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/seed-updates
// Idempotent seed — inserts mock data only if collections are empty
router.get("/seed-updates", async (req, res) => {
  try {
    const schemeCount = await Scheme.countDocuments();
    const loanCount = await Loan.countDocuments();

    let seededSchemes = 0;
    let seededLoans = 0;

    if (schemeCount === 0) {
      await Scheme.insertMany([
        {
          title: "PM-KISAN Samman Nidhi",
          summary:
            "Direct income support of ₹6,000 per year to farmer families, paid in 3 equal instalments of ₹2,000 each.",
          applicationLink: "https://pmkisan.gov.in/",
        },
        {
          title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
          summary:
            "Crop insurance scheme providing financial support to farmers suffering crop loss due to natural calamities, pests, or diseases.",
          applicationLink: "https://pmfby.gov.in/",
        },
        {
          title: "Kisan Credit Card (KCC)",
          summary:
            "Provides farmers with affordable credit for agricultural needs, with interest subvention of up to 2% for timely repayment.",
          applicationLink: "https://www.pmkisan.gov.in/",
        },
      ]);
      seededSchemes = 3;
    }

    if (loanCount === 0) {
      await Loan.insertMany([
        {
          providerName: "State Bank of India (SBI)",
          interestRate: "7.0% p.a.",
          guidelinesLink: "https://sbi.co.in/web/agri-rural/agriculture-banking",
        },
        {
          providerName: "NABARD Refinance",
          interestRate: "6.5% p.a.",
          guidelinesLink: "https://www.nabard.org/",
        },
        {
          providerName: "Punjab National Bank (PNB)",
          interestRate: "7.5% p.a.",
          guidelinesLink: "https://www.pnbindia.in/agriculture-loans.html",
        },
      ]);
      seededLoans = 3;
    }

    res.json({
      message: "Seed complete",
      seededSchemes,
      seededLoans,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
