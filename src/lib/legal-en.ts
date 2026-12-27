/**
 * English translation of the legal documents in legal.ts. Same structure and numbering.
 * The Russian text is the governing version.
 */
import { OPERATOR, operatorDetails, operatorSection, type LegalDoc } from "./legal";

export const LEGAL_DATE_EN = "27 December 2026";

const O = OPERATOR;
const NAME = O.name || "the owner of the Getin service";
const NONE = "details not published yet, see section 14 of the Terms";
/** How to reach the operator: "write …" */
const VIA = O.email ? `to ${O.email}` : 'through the "Leave feedback" form on the website';

const offer: LegalDoc = {
  slug: "offer",
  title: "Public Offer (Terms of Use)",
  short: "Terms",
  lead: "The terms for using Getin. By starting to use the service, you accept them.",
  sections: [
    {
      h: "1. General provisions",
      p: [
        `1.1. This document is a public offer by ${NAME} ${operatorDetails({ tin: "TIN" }, NONE, 'the "Operator"')} under Articles 367 and 369 of the Civil Code of the Republic of Uzbekistan. It is addressed to anyone who uses the website ${O.site} and its applications (the "Service").`,
        "1.2. Any of the following counts as acceptance of the offer (Article 370 of the Civil Code): signing up, filling in a profile, ticking \"I accept the terms\", or using the AI mentor or other features of the Service. Acceptance means full and unconditional agreement to all terms of this offer, the Privacy Policy and the Consent to Personal Data Processing.",
        "1.3. If you do not agree with the terms, do not use the Service.",
      ],
    },
    {
      h: "2. Definitions",
      p: [[
        "User: an individual who has accepted the offer.",
        "Legal representative: a parent, adoptive parent, guardian or custodian of a User who is a minor.",
        "Profile: the information a User enters about themselves (studies, exams, activities, goals, essays).",
        "AI mentor: a feature of the Service that generates answers and recommendations using artificial intelligence.",
        "User Content: texts, essays, messages, files and other materials that a User uploads to or creates in the Service.",
      ]],
    },
    {
      h: "3. Age and minors",
      p: [
        "3.1. The Service is designed for school students and university applicants. A User under 18 may use the Service only with the consent of a legal representative.",
        "3.2. By accepting the offer, a User who is a minor confirms that their legal representative has read the offer and the Privacy Policy and has consented to the processing of the User's personal data (Article 21 of the Law of the Republic of Uzbekistan \"On Personal Data\").",
        "3.3. A User under 14 may use the Service only through a legal representative, who signs up and accepts the offer in their own name.",
        "3.4. The Operator may request confirmation of the legal representative's consent and restrict access until it is received.",
      ],
    },
    {
      h: "4. Subject matter and services",
      p: [
        "4.1. The Operator gives the User access to the Service: a university catalogue, an admissions roadmap, a task plan, help choosing an extracurricular project (niche), essay support, an events calendar, the AI mentor and other features.",
        "4.2. Basic features are free. Paid features, if introduced, are charged at the rates published in the Service at the time of payment. Payment means agreement with the rate.",
        "4.3. The Service is provided \"as is\". The Operator may change, add and remove features.",
      ],
    },
    {
      h: "5. Informational nature of the Service and the AI mentor",
      p: [
        "5.1. The Service's recommendations, including the AI mentor's answers, are informational and educational. They are not a guarantee of admission, an official position of any university, or legal, financial or medical advice.",
        "5.2. The AI mentor's answers are generated automatically and may contain errors or outdated information. The User must check requirements, deadlines and tuition costs on the official websites of universities and exam organisers.",
        "5.3. The User (and, for minors, also the legal representative) makes their own decisions about admission, choice of university, applications and expenses.",
        "5.4. To run the AI mentor, the Operator uses third-party AI providers (Groq, Cerebras, OpenRouter, Cloudflare, Anthropic and others, listed in the Privacy Policy). The User's messages and the necessary profile information are sent to them to produce an answer. The Operator is the party to the contracts with the providers and is responsible to the User for the choice of providers. The Operator is not liable for temporary unavailability of AI features caused by provider limits or outages.",
        "5.5. Event information is collected from open sources, including public Telegram channels and organisers' websites. The Operator does not organise these events and is not responsible for their being held, changed or cancelled.",
      ],
    },
    {
      h: "6. User's rights and obligations",
      p: [
        "6.1. The User may use the features of the Service, receive support, delete their profile and data, and withdraw consent to personal data processing.",
        "6.2. The User agrees to: provide accurate information; not give third parties access to the account; not upload materials that infringe third-party rights or the laws of the Republic of Uzbekistan; not attempt to hack, overload or copy the Service; not use the AI mentor to create prohibited content.",
        "6.3. The User understands that submitting an essay written entirely by AI may breach universities' academic integrity rules. The Service helps with ideas, structure and editing; the User writes the final text themselves.",
      ],
    },
    {
      h: "7. Operator's rights and obligations",
      p: [
        "7.1. The Operator undertakes to keep the Service running within reasonable limits and to protect personal data in line with the Privacy Policy.",
        "7.2. The Operator may: suspend or terminate the User's access if the offer is breached; carry out maintenance; amend the offer as described in section 11.",
      ],
    },
    {
      h: "8. Intellectual property",
      p: [
        "8.1. All exclusive rights to the Service, including its source code, databases, design, texts, methods, recommendation algorithms, the name \"Getin\", the logo and the AI mentor character, belong to the Operator and are protected by the laws of the Republic of Uzbekistan, including the Law \"On Copyright and Related Rights\" and the Law \"On the Legal Protection of Computer Programs and Databases\".",
        "8.2. The User receives a simple (non-exclusive), non-transferable, free licence to use the Service for its intended purpose while the offer is in force. Copying, decompiling, distributing, selling, creating derivative products from the Service and extracting its data (including by scraping) are prohibited without the Operator's written permission.",
        "8.3. Rights to User Content (essays, texts, messages) remain with the User.",
        "8.4. By accepting the offer, the User grants the Operator a free, non-exclusive, worldwide licence to store, process, reproduce and analyse User Content to the extent needed to run the Service (including sending it to an AI provider to produce answers), for as long as the data is stored.",
        "8.5. The Operator may use anonymised and aggregated data (from which the User cannot be identified) to improve the Service and for analytics and research. The Operator does not publish User Content or use it in advertising without separate written consent.",
        "8.6. The Operator may use feedback and suggestions for improving the Service without paying a fee.",
      ],
    },
    {
      h: "9. Liability",
      p: [
        "9.1. The Operator is not liable for admission results, decisions of admissions committees, changes in university requirements, or damage arising from the use of recommendations made by the Service or the AI mentor.",
        "9.2. The Operator is not responsible for the content of third-party websites and Telegram channels linked from the Service.",
        "9.3. Where the Operator's liability cannot be excluded by law, it is limited to the amount the User actually paid for paid features over the last 3 months. This limit does not apply where consumer protection law prohibits it.",
        "9.4. The parties are released from liability for failure to perform their obligations due to force majeure.",
      ],
    },
    {
      h: "10. Term and termination",
      p: [
        "10.1. The offer is in force from acceptance until the User deletes their profile or the Operator terminates access.",
        "10.2. The User may delete their profile in the settings or write to the Operator at any time. Data is deleted within the periods stated in the Privacy Policy.",
      ],
    },
    {
      h: "11. Changes to the offer",
      p: [
        "11.1. The Operator may amend the offer. A new version takes effect 10 days after it is published in the Service unless it states otherwise. The Operator announces material changes in the Service or by email.",
        "11.2. Continuing to use the Service after the changes take effect means accepting them.",
      ],
    },
    {
      h: "12. Governing law and disputes",
      p: [
        "12.1. The offer is governed by the laws of the Republic of Uzbekistan.",
        `12.2. Disputes are resolved through negotiation. Claims are sent ${VIA}; the response time is 15 business days. If a dispute is not settled, it is heard by the court at the Operator's location, unless consumer protection law provides otherwise.`,
      ],
    },
    {
      h: "13. Contact details and messages",
      p: [
        "13.1. The Operator may collect and store the contact details the User provides: email address, phone number, Telegram and, for minors, the contacts of the legal representative.",
        "13.2. The Operator uses contacts to send service messages (sign-in, reminders, changes to the Service) and useful offers related to studying and admissions, including offers from partners such as tutors, courses and learning centres.",
        "13.3. The Operator sends these offers itself. Contacts are passed to partners only with the User's separate consent. For minors, sending offers and passing on contacts require the consent of the legal representative.",
        `13.4. The User may opt out of offers at any time by writing ${VIA}. Opting out does not affect access to the Service.`,
      ],
    },
    {
      h: "14. Operator's details",
      p: operatorSection(
        { name: "Name", tin: "TIN", address: "Address", email: "Email", phone: "Phone" },
        (f) => `Operator details not published yet: ${f}. They will appear in this section.`,
        `You can contact the Operator ${VIA}. To get a reply, leave your Telegram or email in the form.`,
      ),
    },
  ],
};

const privacy: LegalDoc = {
  slug: "privacy",
  title: "Privacy Policy",
  short: "Privacy",
  lead: "What data we collect, why, where we keep it and how you can manage it.",
  sections: [
    {
      h: "1. Who processes the data",
      p: [
        `1.1. The owner and operator of the personal data is ${NAME} ${operatorDetails({ tin: "TIN", address: "address" }, NONE)}, the "Operator".`,
        "1.2. This policy is based on the Law of the Republic of Uzbekistan No. ZRU-547 of 2 July 2019 \"On Personal Data\" and applies to all data the Operator receives through the Getin Service.",
        `1.3. For any questions about your data, write ${VIA}.`,
      ],
    },
    {
      h: "2. What data we collect",
      p: [[
        "Profile data: name, country, grade, graduation year, curriculum, average grade, exam results (SAT, ACT, IELTS, TOEFL, Duolingo, etc.), activities and achievements, chosen universities and goals.",
        "Account data: email address and password (stored only as a hash). When you sign in with Google: your name, email address and Google account identifier; we never receive your Google password.",
        "Content: essays, drafts, notes, messages to the AI mentor and its answers, tasks and progress.",
        "Contacts (if you provide them): email address, phone number, Telegram, details of your legal representative.",
        "Feedback: the text, your rating, the page you sent it from, the interface language and a contact, if you leave one.",
        "Technical data: IP address, device and browser type, language, date and time of actions, browser local storage (localStorage) and cookies; if you turn on notifications, your device's subscription address.",
        "Visits: which sections of the Service you open while signed in, how many times and when. Without an account we only count the total number of visits and do not link them to you.",
      ],
        "We do not collect biometric or genetic data, information about health or religion, or other special categories of data. Please do not enter them in the Service, including in messages to the AI mentor.",
      ],
    },
    {
      h: "3. Why we process data",
      p: [[
        "to compare your profile with university requirements and build your personal roadmap;",
        "so that the AI mentor takes your profile into account and remembers past conversations;",
        "to select tasks, projects, events and reminders;",
        "to contact you: service messages, replies to feedback and useful offers about studying and admissions, including from partners such as tutors, courses and learning centres;",
        "to keep the Service secure, prevent abuse and fix errors;",
        "to see which sections students use and to improve the Service. Only the Operator sees visits by account; we do not pass them to advertisers or partners;",
        "to comply with the laws of the Republic of Uzbekistan.",
      ]],
    },
    {
      h: "4. Legal grounds",
      p: [
        "4.1. We process data on the basis of your consent (Article 21 of the Law \"On Personal Data\"), which you give when you sign up or fill in your profile, and to perform the offer and comply with the law.",
        "4.2. Data of minors is processed with the consent of a legal representative. If we learn that we received a child's data without such consent, we will delete it.",
      ],
    },
    {
      h: "5. Where data is stored",
      p: [
        "5.1. Some data is kept only in your browser (localStorage) and is not sent to us until you sign in to an account. You can delete it in the settings or by clearing your browser data.",
        "5.2. Account data is stored on the servers of the Operator or its hosting providers. We comply with Article 27¹ of the Law \"On Personal Data\" on storing certain categories of data in the Republic of Uzbekistan and, where necessary, register databases in the State Register of Personal Data Databases.",
      ],
    },
    {
      h: "6. Sharing with third parties and transfers abroad",
      p: [
        "6.1. We do not sell personal data. We send useful offers, including partners' offers, ourselves, and pass your contacts to partners (for example, tutors) only with your separate consent.",
        "6.2. Without separate consent we share data only with contractors the Service cannot work without, under a contract and to the minimum extent needed:",
        [
          "artificial intelligence providers, to produce the AI mentor's answers and run other AI features: Groq, Inc. (USA); when connected, also Cerebras Systems, Inc. (USA), OpenRouter, Inc. (USA, which passes the request to the developer of the selected model), Cloudflare, Inc. (USA) and Anthropic PBC (USA). We send the message text, the conversation history and the profile information needed for the answer (grade, marks, exams, activities, goals, chosen universities). We try not to send names, contacts or parents' details unless the answer requires them;",
          "hosting and cloud providers, to store data and run the website;",
          "notification delivery services, if you turn on notifications.",
        ],
        "6.3. Sending data to providers outside the Republic of Uzbekistan is a cross-border transfer (Article 15 of the Law). By giving consent, you agree to such a transfer. Each provider processes data under its own terms and privacy policy. We choose providers and settings under which requests are not used to train models (for example, under its terms Groq does not train models on customer data). If a model in use allows the provider to store or use requests, we say so in the Service.",
        "6.4. Contracts with AI providers are made by the Operator (an adult), not by the User. The Operator is responsible for ensuring that the use of AI by minors complies with the law and the providers' terms: data is processed only with the consent of a legal representative, and the AI mentor is set up for education and admissions topics.",
        "6.5. Do not send the AI mentor passwords, document numbers, health information or other sensitive data.",
        "6.6. We disclose data to government bodies only in cases expressly provided for by law.",
      ],
    },
    {
      h: "7. Storage periods",
      p: [
        "7.1. Data is stored while you have an account or while your consent is in force.",
        "7.2. After you delete your account or withdraw consent, we delete or anonymise the data within 30 days, except for information the law requires us to keep longer.",
        "7.3. Backups are overwritten within 90 days.",
      ],
    },
    {
      h: "8. Your rights",
      p: [
        "Under Article 30 of the Law \"On Personal Data\", you (and, for minors, also the legal representative) may:",
        [
          "know whether your data is being processed and receive information about the processing;",
          "request correction of inaccurate or outdated data;",
          "request deletion of data or suspension of processing;",
          "withdraw consent to processing at any time;",
          "opt out of useful offers and partners' offers at any time while keeping access to the Service;",
          "receive a copy of your data (export is available in the settings);",
          "appeal the Operator's actions to the authorised state body for personal data protection or in court.",
        ],
        `Send requests ${VIA}. We will reply within the time set by law and no later than 10 days.`,
      ],
    },
    {
      h: "9. Data protection",
      p: [
        "We use encryption in transit (HTTPS), staff access controls, activity logging and regular backups. If a data breach affects you, we will notify you and, where the law requires it, the authorised body.",
      ],
    },
    {
      h: "10. Cookies and local storage",
      p: [
        "We use localStorage and cookies to save your profile, language and settings and to keep you signed in. The browser also stores the date of your last visit, so that one guest is not counted twice in a day. We do not use advertising trackers. You can delete this data in your browser settings, but then progress saved in the browser will be lost.",
      ],
    },
    {
      h: "11. Changes to the policy",
      p: [
        "We may update this policy. The current version is always available on this page, with its date shown at the top. We will announce material changes in the Service.",
      ],
    },
  ],
};

const consent: LegalDoc = {
  slug: "consent",
  title: "Consent to Personal Data Processing",
  short: "Data consent",
  lead: "The consent that you (or your parent) give by ticking the box when filling in the profile.",
  sections: [
    {
      h: "Consent of the personal data subject",
      p: [
        `I, a user of the Getin service, under the Law of the Republic of Uzbekistan "On Personal Data", freely, of my own will and in my own interest consent to the processing of my personal data by ${NAME} ${operatorDetails({ tin: "TIN", address: "address" }, NONE)} on the following terms.`,
      ],
    },
    {
      h: "1. Data covered",
      p: [
        "Name; country; grade and graduation year; curriculum; average grade; exam results; activities and achievements; chosen universities and goals; essays, notes and conversations with the AI mentor; feedback about the Service; email address, phone number and Telegram (if provided); technical data (IP address, device and browser information, cookies, localStorage); sections of the Service visited and the time of visits.",
      ],
    },
    {
      h: "2. Purposes",
      p: [
        "Providing the features of the Service: building an admissions roadmap, personal recommendations, the AI mentor with saved context, reminders; sending service messages and useful offers about studying and admissions, including from partners (for example, tutors and learning centres); improving the Service using visit statistics; complying with the law.",
      ],
    },
    {
      h: "3. Actions with the data",
      p: [
        "Collection, organisation, accumulation, storage, updating and modification, use, anonymisation, blocking, deletion and destruction, and transfer to the Operator's contractors, both with automated tools (including artificial intelligence) and without them. Contacts are passed to partners only with my separate consent.",
      ],
    },
    {
      h: "4. Cross-border transfer",
      p: [
        "I agree to the transfer of my data outside the Republic of Uzbekistan to the artificial intelligence providers (Groq, Inc., Cerebras Systems, Inc., OpenRouter, Inc., Cloudflare, Inc., Anthropic PBC, USA) and cloud infrastructure providers named in the Privacy Policy, solely for the operation of the Service.",
      ],
    },
    {
      h: "5. Public disclosure",
      p: ["I do not consent to public distribution of my data. The Operator does not publish my data without separate consent."],
    },
    {
      h: "6. Term and withdrawal of consent",
      p: [
        `This consent is valid until my account is deleted or the consent is withdrawn. I may withdraw it at any time by deleting my data in the settings or writing ${VIA}. I may also opt out of offers only. Withdrawal does not affect the lawfulness of processing carried out before it.`,
      ],
    },
    {
      h: "7. Consent of the legal representative (if the user is under 18)",
      p: [
        "I, the parent (legal representative) of a user who is a minor, confirm that I have read the Public Offer and the Privacy Policy and, under Article 21 of the Law \"On Personal Data\", consent to the processing of my child's personal data on the terms set out above.",
      ],
    },
  ],
};

export const LEGAL_DOCS_EN = { offer, privacy, consent } as const;
