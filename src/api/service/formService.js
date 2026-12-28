const axios = require("axios");
const formModel = require("../../models/formModel");
const mathCaptcha = require("../utils/mathCaptcha");


const COUNTRY_CODE_MAP = {
    "+1": "United States",
    "+1-242": "Bahamas",
    "+1-246": "Barbados",
    "+1-264": "Anguilla",
    "+1-268": "Antigua and Barbuda",
    "+1-284": "British Virgin Islands",
    "+1-340": "US Virgin Islands",
    "+1-345": "Cayman Islands",
    "+1-441": "Bermuda",
    "+1-473": "Grenada",
    "+1-649": "Turks and Caicos Islands",
    "+1-664": "Montserrat",
    "+1-670": "Northern Mariana Islands",
    "+1-671": "Guam",
    "+1-684": "American Samoa",
    "+1-758": "Saint Lucia",
    "+1-767": "Dominica",
    "+1-784": "Saint Vincent and the Grenadines",
    "+1-809": "Dominican Republic",
    "+1-829": "Dominican Republic",
    "+1-868": "Trinidad and Tobago",
    "+1-869": "Saint Kitts and Nevis",
    "+1-876": "Jamaica",
    "+1-939": "Puerto Rico",
    "+7": "Russia",
    "+20": "Egypt",
    "+27": "South Africa",
    "+30": "Greece",
    "+31": "Netherlands",
    "+32": "Belgium",
    "+33": "France",
    "+34": "Spain",
    "+36": "Hungary",
    "+39": "Italy",
    "+40": "Romania",
    "+41": "Switzerland",
    "+43": "Austria",
    "+44": "United Kingdom",
    "+45": "Denmark",
    "+46": "Sweden",
    "+47": "Norway",
    "+48": "Poland",
    "+49": "Germany",
    "+51": "Peru",
    "+52": "Mexico",
    "+53": "Cuba",
    "+54": "Argentina",
    "+55": "Brazil",
    "+56": "Chile",
    "+57": "Colombia",
    "+58": "Venezuela",
    "+60": "Malaysia",
    "+61": "Australia",
    "+62": "Indonesia",
    "+63": "Philippines",
    "+64": "New Zealand",
    "+65": "Singapore",
    "+66": "Thailand",
    "+81": "Japan",
    "+82": "South Korea",
    "+84": "Vietnam",
    "+86": "China",
    "+90": "Turkey",
    "+91": "India",
    "+92": "Pakistan",
    "+93": "Afghanistan",
    "+94": "Sri Lanka",
    "+95": "Myanmar",
    "+98": "Iran",
    "+212": "Morocco",
    "+213": "Algeria",
    "+216": "Tunisia",
    "+218": "Libya",
    "+220": "Gambia",
    "+221": "Senegal",
    "+222": "Mauritania",
    "+223": "Mali",
    "+224": "Guinea",
    "+225": "Ivory Coast",
    "+226": "Burkina Faso",
    "+227": "Niger",
    "+228": "Togo",
    "+229": "Benin",
    "+230": "Mauritius",
    "+231": "Liberia",
    "+232": "Sierra Leone",
    "+233": "Ghana",
    "+234": "Nigeria",
    "+235": "Chad",
    "+236": "Central African Republic",
    "+237": "Cameroon",
    "+238": "Cape Verde",
    "+239": "São Tomé and Príncipe",
    "+240": "Equatorial Guinea",
    "+241": "Gabon",
    "+242": "Republic of the Congo",
    "+243": "Democratic Republic of the Congo",
    "+244": "Angola",
    "+245": "Guinea-Bissau",
    "+246": "Diego Garcia",
    "+248": "Seychelles",
    "+249": "Sudan",
    "+250": "Rwanda",
    "+251": "Ethiopia",
    "+252": "Somalia",
    "+253": "Djibouti",
    "+254": "Kenya",
    "+255": "Tanzania",
    "+256": "Uganda",
    "+257": "Burundi",
    "+258": "Mozambique",
    "+260": "Zambia",
    "+261": "Madagascar",
    "+262": "Réunion",
    "+263": "Zimbabwe",
    "+264": "Namibia",
    "+265": "Malawi",
    "+266": "Lesotho",
    "+267": "Botswana",
    "+268": "Eswatini",
    "+269": "Comoros",
    "+290": "Saint Helena",
    "+291": "Eritrea",
    "+297": "Aruba",
    "+298": "Faroe Islands",
    "+299": "Greenland",
    "+350": "Gibraltar",
    "+351": "Portugal",
    "+352": "Luxembourg",
    "+353": "Ireland",
    "+354": "Iceland",
    "+355": "Albania",
    "+356": "Malta",
    "+357": "Cyprus",
    "+358": "Finland",
    "+359": "Bulgaria",
    "+370": "Lithuania",
    "+371": "Latvia",
    "+372": "Estonia",
    "+373": "Moldova",
    "+374": "Armenia",
    "+375": "Belarus",
    "+376": "Andorra",
    "+377": "Monaco",
    "+378": "San Marino",
    "+380": "Ukraine",
    "+381": "Serbia",
    "+382": "Montenegro",
    "+383": "Kosovo",
    "+385": "Croatia",
    "+386": "Slovenia",
    "+387": "Bosnia and Herzegovina",
    "+389": "North Macedonia",
    "+420": "Czech Republic",
    "+421": "Slovakia",
    "+423": "Liechtenstein",
    "+500": "Falkland Islands",
    "+501": "Belize",
    "+502": "Guatemala",
    "+503": "El Salvador",
    "+504": "Honduras",
    "+505": "Nicaragua",
    "+506": "Costa Rica",
    "+507": "Panama",
    "+508": "Saint Pierre and Miquelon",
    "+509": "Haiti",
    "+590": "Guadeloupe",
    "+591": "Bolivia",
    "+592": "Guyana",
    "+593": "Ecuador",
    "+594": "French Guiana",
    "+595": "Paraguay",
    "+596": "Martinique",
    "+597": "Suriname",
    "+598": "Uruguay",
    "+599": "Curaçao",
    "+670": "East Timor",
    "+672": "Norfolk Island",
    "+673": "Brunei",
    "+674": "Nauru",
    "+675": "Papua New Guinea",
    "+676": "Tonga",
    "+677": "Solomon Islands",
    "+678": "Vanuatu",
    "+679": "Fiji",
    "+680": "Palau",
    "+681": "Wallis and Futuna",
    "+682": "Cook Islands",
    "+683": "Niue",
    "+684": "American Samoa",
    "+685": "Samoa",
    "+686": "Kiribati",
    "+687": "New Caledonia",
    "+688": "Tuvalu",
    "+689": "French Polynesia",
    "+690": "Tokelau",
    "+691": "Micronesia",
    "+692": "Marshall Islands",
    "+850": "North Korea",
    "+852": "Hong Kong",
    "+853": "Macau",
    "+855": "Cambodia",
    "+856": "Laos",
    "+880": "Bangladesh",
    "+886": "Taiwan",
    "+960": "Maldives",
    "+961": "Lebanon",
    "+962": "Jordan",
    "+963": "Syria",
    "+964": "Iraq",
    "+965": "Kuwait",
    "+966": "Saudi Arabia",
    "+967": "Yemen",
    "+968": "Oman",
    "+970": "Palestine",
    "+971": "United Arab Emirates",
    "+972": "Israel",
    "+973": "Bahrain",
    "+974": "Qatar",
    "+975": "Bhutan",
    "+976": "Mongolia",
    "+977": "Nepal",
    "+992": "Tajikistan",
    "+993": "Turkmenistan",
    "+994": "Azerbaijan",
    "+995": "Georgia",
    "+996": "Kyrgyzstan",
    "+998": "Uzbekistan",
};
 
/**
 * Extract country name from phone number based on country code
 * @param {string} phoneNumber - Phone number with country code (e.g., +919898989898)
 * @returns {string} Country name or empty string if not found
 */
function extractCountryFromPhone(phoneNumber) {
    if (!phoneNumber || typeof phoneNumber !== "string") {
        console.warn("⚠️ Invalid phone number format:", phoneNumber);
        return "";
    }
 
    // Trim and remove spaces
    const cleanPhone = phoneNumber.trim().replace(/\s/g, "");
 
    // Check for longer codes first (e.g., +1-242 before +1)
    const sortedCodes = Object.keys(COUNTRY_CODE_MAP).sort(
        (a, b) => b.length - a.length
    );
 
    for (const code of sortedCodes) {
        if (cleanPhone.startsWith(code)) {
            return COUNTRY_CODE_MAP[code];
        }
    }
 
    console.warn("⚠️ Country code not found for phone:", phoneNumber);
    return "";
}
 
/**
 * Validate form data
 * @param {object} data - Form data object
 * @returns {object} Validation result { valid: boolean, error?: string }
 */
function validateFormData(data) {
    // Name Validation
    if (!data.name || data.name.trim() === "") {
        return {
            valid: false,
            error: "Name is required",
        };
    }

    if (data.name.length < 2) {
        return {
            valid: false,
            error: "Name must be at least 2 characters",
        };
    }

    if (data.name.length > 100) {
        return {
            valid: false,
            error: "Name must not exceed 100 characters",
        };
    }

    // Email Validation
    if (!data.email || data.email.trim() === "") {
        return {
            valid: false,
            error: "Email is required",
        };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(data.email)) {
        return {
            valid: false,
            error: "Invalid email format",
        };
    }

    // Phone Validation
    if (!data.phone || data.phone.trim() === "") {
        return {
            valid: false,
            error: "Phone number is required",
        };
    }

    const phoneRegex = /^\+?[1-9]\d{7,14}$/;

    if (!phoneRegex.test(data.phone.replace(/\s/g, ""))) {
        return {
            valid: false,
            error: "Invalid phone number format",
        };
    }

    // Subject Validation
    if (!data.subject || data.subject.trim() === "") {
        return {
            valid: false,
            error: "Subject is required",
        };
    }

    if (data.subject.length > 200) {
        return {
            valid: false,
            error: "Subject must not exceed 200 characters",
        };
    }

    // Message Validation
    if (!data.message || data.message.trim() === "") {
        return {
            valid: false,
            error: "Message is required",
        };
    }

    if (data.message.length > 5000) {
        return {
            valid: false,
            error: "Message must not exceed 5000 characters",
        };
    }

    return {
        valid: true,
    };
}
/**
 * Sanitize form input to prevent XSS
 * @param {string} input - Input string
 * @returns {string} Sanitized string
 */
function sanitizeInput(input) {
    if (!input) return "";
    return input
        .trim()
        .replace(/[<>]/g, "") // Remove < and >
        .substring(0, 1000); // Limit length
}
 
/**
 * Main form submission handler
 */
// Simple per-IP limit: at most 5 submissions per 10 minutes.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const recentByIp = new Map();
function isRateLimited(ip) {
    const now = Date.now();
    const hits = (recentByIp.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
    hits.push(now);
    recentByIp.set(ip, hits);
    if (recentByIp.size > 5000) {
        for (const [key, times] of recentByIp) {
            if (!times.some((t) => now - t < RATE_WINDOW_MS)) recentByIp.delete(key);
        }
    }
    return hits.length > RATE_MAX;
}

// Google error codes that mean our own key setup is wrong, not that the
// visitor is a bot. The visitor still sent a real token for our site key.
const KEY_SETUP_ERRORS = ["invalid-keys", "missing-input-secret", "invalid-input-secret"];

exports.getFormData = async (req, res, next) => {
    try {
        // 0. Honeypot: real visitors never fill the hidden "website" field.
        if (req.body.website) {
            console.warn("⚠️ Honeypot filled, dropping submission from:", req.ip);
            return { success: true, message: "Form submitted successfully", data: {} };
        }
        // The API sits behind nginx, so use the forwarded client address.
        const clientIp = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.ip;
        if (req.headers["x-forwarded-for"] && isRateLimited(clientIp)) {
            return {
                success: false,
                message: "Too many requests. Please try again in a few minutes or email us.",
            };
        }

        // 1. Number CAPTCHA ("4 + 7 = ?") from GET /form-captcha.
        let captchaResponse = { data: {} };
        if (req.body.captchaToken) {
            if (!mathCaptcha.verify(req.body.captchaToken, req.body.captchaAnswer)) {
                return {
                    success: false,
                    code: "captcha",
                    message: "Wrong answer to the number question. Please try the new one.",
                };
            }
        } else {
            // Older cached pages still send a reCAPTCHA token.
            const recaptchaToken = req.body["g-recaptcha-response"];
            if (!recaptchaToken) {
                console.warn("⚠️ Missing reCAPTCHA token from:", req.ip);
                return{
                    success: false,
                    message: "Please complete the CAPTCHA",
                };
            }
 
            // 2. Verify reCAPTCHA with Google
            const verificationURL = "https://www.google.com/recaptcha/api/siteverify";
 
            try {
                captchaResponse = await axios.post(verificationURL, null, {
                    params: {
                        secret: process.env.SECRETKEY,
                        response: recaptchaToken,
                    },
                    timeout: 5000, // 5 second timeout
                });
            } catch (captchaError) {
                console.error("❌ reCAPTCHA verification error:", captchaError.message);
                return{
                    success: false,
                    message: "Could not reach the CAPTCHA service. Please try again.",
                };
            }
            console.log("Google reCAPTCHA Response:", captchaResponse.data);
 
            const errorCodes = captchaResponse.data["error-codes"] || [];
            const keySetupProblem = errorCodes.some((c) => KEY_SETUP_ERRORS.includes(c));
            if (!captchaResponse.data.success && keySetupProblem) {
                // Don't lose real leads because of a server key mismatch: accept
                // (honeypot + rate limit still apply) and log loudly so it gets fixed.
                console.error("❌ reCAPTCHA key setup problem (SECRETKEY does not match the site key). Accepting submission. Codes:", errorCodes.join(", "));
            } else if (!captchaResponse.data.success) {
                console.warn("⚠️ reCAPTCHA failed for IP:", req.ip, "Score:", captchaResponse.data.score);
                const codes = errorCodes.join(", ");
                return{
                    success: false,
                    message: codes ? `CAPTCHA verification failed (${codes}). Please try again.` : "CAPTCHA verification failed. Please try again.",
                };
            }
        }

        // 3. Extract and validate form data
        const formData = {
    name: sanitizeInput(req.body.name),
    email: sanitizeInput(req.body.email),
    phone: sanitizeInput(req.body.phone),
    country: sanitizeInput(req.body.country || ""),
    subject: sanitizeInput(req.body.subject),
    message: sanitizeInput(req.body.message),
    pagefrom: sanitizeInput(req.body.pagefrom || ""),
};
 
        // 4. Validate form data
        const validation = validateFormData(formData);
        if (!validation.valid) {
            console.warn("⚠️ Form validation failed:", validation.error);
            return{
                success: false,
                message: validation.error,
            };
        }
 
        // 5. Extract country from phone if not provided
        if (!formData.country && formData.phone) {
            formData.country = extractCountryFromPhone(formData.phone);
        }
 
        // 6. Log incoming data
        console.log("📨 Form submission received:", {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            country: formData.country,
            pagefrom: formData.pagefrom,
            ipAddress: req.ip,
            timestamp: new Date().toISOString(),
        });
 
        // 7. Save to database
        const savedData = await formModel.create({
            name: formData.name,
            email: formData.email,
            country: formData.country,
            number: formData.phone,
            subject: formData.subject,
            message: formData.message,
            pagefrom: formData.pagefrom,
            ipAddress: req.ip,
            recaptchaScore: captchaResponse.data.score || null,
        });
 
        console.log("✅ Form Data Saved Successfully:", {
            id: savedData._id,
            name: savedData.name,
            country: savedData.country,
            createdAt: savedData.createdAt,
        });
 
        // 8. Return success response
        return {
            success: true,
            message: "Form submitted successfully",
            data: {
                id: savedData._id,
                submittedAt: savedData.createdAt,
            },
        };
 
    } catch (error) {
        console.error("❌ Form Submission Error:", {
            message: error.message,
            stack: error.stack,
            ipAddress: req.ip,
            timestamp: new Date().toISOString(),
        });
 
        return {
            success: false,
            message: "Internal server error",
        };
    }
};