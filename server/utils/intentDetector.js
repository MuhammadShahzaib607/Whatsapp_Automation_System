const detectIntent = (rawText) => {
    const text = rawText.toLowerCase().trim();

    if (/^(hi|hello|hey|hola|salam|assalam|good morning|good evening|good afternoon)\b/i.test(text)) {
        return "welcome_user";
    }

    if (/\b(website|web dev|web development|site|landing page|e-?commerce)\b/i.test(text)) {
        return "website_development_service";
    }

    if (/\b(digital marketing|marketing|seo|ads|advertising|promot|social media management|campaign)\b/i.test(text)) {
        return "digital_marketing_service";
    }

    if (/\b(graphic|design|logo|branding|brochure|business card|creative)\b/i.test(text)) {
        return "graphic_designing_service";
    }

    if (/\b(service|services|tell|about|price|pricing|cost|product|package|quote|rate|charges|offer|interested|want|info|information)\b/i.test(text)) {
        return "our_services_overview";
    }

    return null;
};

export default detectIntent;