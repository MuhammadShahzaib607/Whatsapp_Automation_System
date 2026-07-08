export const BUTTON_ID_MAP = {
    "btn_website_dev": "website_development_service",
    "btn_digital_marketing": "digital_marketing_service",
    "btn_graphic_design": "graphic_designing_service",
    "btn_talk_to_agent": "TALK_TO_AGENT",
    "btn_our_services": "our_services_overview"
};

export const TEMPLATE_DEFINITIONS = {
    welcome_user: {
        header: { type: "header", text: "Quick Update!" },
        body: { type: "body", text: "Hello {{1}}, welcome to our automated assistant! How can" },
        footer: { type: "footer", text: "Automated message by Brandsocia." },
        buttons: [
            { type: "reply", replyId: "btn_website_dev", title: "Website Development" },
            { type: "reply", replyId: "btn_digital_marketing", title: "Digital Marketing" },
            { type: "reply", replyId: "btn_graphic_design", title: "Graphic Designing" },
            { type: "url", title: "Visit Our Site", url: "https://yourwebsite.com" }
        ]
    },

    website_development_service: {
        header: { type: "header", text: "Website Development Services" },
        body: {
            type: "body",
            text: "Hello {{1}}, thank you for your interest in our web development services.\n\nWe build fast, modern, and fully responsive websites including business websites, e-commerce stores, and custom web applications tailored to your needs.\n\nOur process includes clean design, reliable performance, and ongoing support after launch.\n\nReply to this message and our team will guide you through the next steps."
        },
        footer: { type: "footer", text: "Shahzaib Digital Solutions" },
        buttons: [
            { type: "url", title: "Visit website", url: "https://yourwebsite.com" },
            { type: "reply", replyId: "btn_talk_to_agent", title: "Talk To Agent" }
        ]
    },

    graphic_designing_service: {
        header: { type: "header", text: "Graphic Designing Services" },
        body: {
            type: "body",
            text: "Hello {{1}}, thank you for reaching out about our graphic design services.\n\nWe create professional logos, brand identity, social media creatives, business cards, brochures, and marketing visuals that help your business stand out.\n\nEvery design is made with attention to detail and aligned with your brand's vision.\n\nReply to this message to discuss your design requirements with our team."
        },
        footer: { type: "footer", text: "Shahzaib Digital Solutions" },
        buttons: [
            { type: "url", title: "Visit website", url: "https://yourwebsite.com" },
            { type: "reply", replyId: "btn_talk_to_agent", title: "Talk To Agent" }
        ]
    },

    digital_marketing_service: {
        header: { type: "header", text: "Digital Marketing Services" },
        body: {
            type: "body",
            text: "Hello {{1}}, thank you for your interest in our digital marketing services.\n\nWe help businesses grow through social media management, search engine optimization, paid advertising campaigns, and content strategy designed to reach the right audience.\n\nOur approach focuses on measurable results and long term business growth.\n\nReply to this message and our team will share more details with you."
        },
        footer: { type: "footer", text: "Shahzaib Digital Solutions" },
        buttons: [
            { type: "url", title: "Visit website", url: "https://yourwebsite.com" },
            { type: "reply", replyId: "btn_talk_to_agent", title: "Talk To Agent" }
        ]
    },

    our_services_overview: {
        header: { type: "header", text: "Our Services" },
        body: {
            type: "body",
            text: "Hello {{1}}, thank you for contacting us. Here are the services we offer:\n\n1. Website Development – Business websites, e-commerce stores, and custom web applications.\n\n2. Graphic Designing – Logos, brand identity, social media creatives, and marketing materials.\n\n3. Digital Marketing – Social media management, SEO, and paid advertising campaigns.\n\nReply with the service name you are interested in and our team will assist you further."
        },
        footer: null,
        buttons: [
            { type: "reply", replyId: "btn_website_dev", title: "Website Developer" },
            { type: "reply", replyId: "btn_digital_marketing", title: "Digital Marketing" },
            { type: "reply", replyId: "btn_graphic_design", title: "Graphic Designing" },
            { type: "reply", replyId: "btn_talk_to_agent", title: "Talk To Agent" },
            { type: "url", title: "Visit website", url: "https://yourwebsite.com" }
        ]
    }
};