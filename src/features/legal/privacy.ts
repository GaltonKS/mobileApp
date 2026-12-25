import type { LegalDocument } from './types';

/** GaltonKS Privacy Policy, DRAFT v3 for System II, 2026-11-22. */
export const privacyPolicy: LegalDocument = {
  id: 'privacy',
  title: 'Privacy Policy',
  version: 'privacy-v3-draft-2026-11-22',
  draftNotice:
    'DRAFT v3 for System II, 2026-11-22. Not approved or published. Replaces the System I drafts (v1 and v2, November 1, 2026). Bracketed text is a decision for Lonnie or counsel.',
  effectiveDate: '[date of publication]',
  blocks: [
    { type: 'heading', text: '1. Who we are and what this covers' },
    {
      type: 'paragraph',
      text: 'GaltonKS LLC ("GaltonKS," "we," "us") is a Minnesota limited liability company at 11424 Kensington Dr, Eden Prairie, MN 55347.',
    },
    {
      type: 'paragraph',
      text: 'We build System II: a custom financial decision system for one owner-run business at a time. Each system reads the business\'s QuickBooks records and one other system it already runs (such as a point of sale, booking tool or job board), and an assistant called Galton answers the owner\'s questions with charts, key numbers and plain explanations.',
    },
    { type: 'paragraph', text: 'This policy covers:' },
    {
      type: 'list',
      items: [
        'galtonks.com and the pages that link to this policy (the "Site").',
        'Each business\'s System II, in its pilot and full-build forms (the "System").',
      ],
    },
    {
      type: 'paragraph',
      text: 'The Site and the System together are the "Services." The Services are for businesses in the United States. They are not meant for consumers or for use outside the United States.',
    },
    {
      type: 'paragraph',
      text: 'Two roles. For the information in this policy about you as a visitor, owner or user, GaltonKS decides how it is used. For the business records a client gives us (its books, sales, appointments, staff and customer records), we act on behalf of that client and use them only as the client\'s agreement with us allows. Section 4 covers that data.',
    },
    { type: 'heading', text: '2. Information we collect' },
    { type: 'paragraph', text: 'From visitors to the Site' },
    {
      type: 'list',
      items: [
        'Contact and demo requests. Name, work email, business name, role, the systems you run and your message. If you tick the box, that you want occasional notes from us.',
        'Quote details. If you ask for a price, the business facts we need to calculate it: annual revenue, profit, growth, industry, headcount, locations and the systems you run. These are business figures, used only to quote you.',
        'Technical data that any web server receives: IP address, browser, pages requested and time. [Confirm: the new site runs no analytics today. If one is added, name it here.]',
      ],
    },
    { type: 'paragraph', text: 'From clients and their users' },
    {
      type: 'list',
      items: [
        'Account and contact details. Names, emails and roles of the owner and the people the owner names as users (for example a bookkeeper or a manager).',
        'Sign-in data. A session cookie that keeps you signed in (Section 7).',
        'Usage records. Sign-ins, pages viewed, time active, the questions asked of Galton (kept as typed), ideas saved, numbers corrected, and which report files were brought in and when. Usage records are built so they do not hold the business\'s figures: those are stripped before a record is saved. They never show what is in an uploaded file.',
        'Billing details for full-build clients: contact, invoices and payment status. Payments are made through Stripe, which collects the card or bank account details directly. We receive only limited details back, such as the card type, the last four digits and payment status, and never store full card or bank account numbers. Stripe\'s own use of that information is covered by its privacy policy (stripe.com/privacy).',
      ],
    },
    { type: 'paragraph', text: 'Client Data (held on the client\'s behalf, Section 4)' },
    {
      type: 'list',
      items: [
        'Reports and exports from QuickBooks, such as Profit and Loss, Balance Sheet, sales detail, and receivables and payables aging.',
        'Exports from the client\'s sector system, such as sales, appointments, services, staff hours and pay.',
        'In a full build, the same records read directly from QuickBooks and the sector system through a connection the client authorizes, refreshed nightly.',
        'Excel workbooks the client brings in, corrected numbers, saved ideas and operating facts the owner gives us (hours, rent, pay plans, cash floor, tax profile).',
      ],
    },
    {
      type: 'paragraph',
      text: 'What we do not want. Do not give us Social Security numbers, EINs, other government IDs, bank or card numbers, or passwords. The System is built to reject anything that looks like a government ID.',
    },
    { type: 'heading', text: '3. How we use information' },
    {
      type: 'list',
      items: [
        'Provide the Services: build and run each client\'s System, sign users in, answer questions, and support the owner.',
        'Price the Services: calculate and recalculate each client\'s monthly fee from its revenue, profit, growth, headcount, locations and connected systems.',
        'Communicate: reply to requests, send service and security notices, and, if you opted in, occasional notes. You can stop those at any time.',
        'Improve the Services: learn which features owners use and what they ask, so we know what to build next. Usage records are the main evidence for that.',
        'Improve the models: learn how our models perform across clients, only in de-identified, aggregated form (Section 4.4).',
        'Protect the Services: rate limits, abuse prevention and security.',
        'Meet legal duties: tax, accounting, and lawful requests.',
      ],
    },
    {
      type: 'paragraph',
      text: 'We do not sell personal information. We do not share it for cross-context behavioral advertising. We do not use Client Data for advertising of any kind.',
    },
    { type: 'heading', text: '4. Client Data' },
    { type: 'heading', text: '4.1 The client owns it' },
    {
      type: 'paragraph',
      text: 'Client Data belongs to the client. We use it only to provide that client\'s System and to calculate its fee, as the client\'s agreement with us allows. We do not share one client\'s data with another client.',
    },
    { type: 'heading', text: '4.2 Read-only' },
    {
      type: 'paragraph',
      text: 'The System only reads Client Data. It never writes to, changes or deletes anything in QuickBooks or any other client system, and it never moves money.',
    },
    { type: 'heading', text: '4.3 Customer and staff details inside Client Data' },
    {
      type: 'paragraph',
      text: 'Client records can name the client\'s own customers and staff. We keep those details out of the System wherever we can: customers are counted and turned into shares (for example "the top 20% of customers bring X% of sales"), and staff appear only under the names the owner uses for them. Raw exports are kept out of our code and deleted on the schedule in Section 8.',
    },
    {
      type: 'paragraph',
      text: 'The client is responsible for having the right to share its records with us and for any notice its own customers or staff are owed. If you are a customer or employee of one of our clients and want to see, correct or delete your information, contact that business. We will help it respond.',
    },
    { type: 'heading', text: '4.4 De-identified learning' },
    {
      type: 'paragraph',
      text: 'We may learn how our models perform across clients (for example how far a cash forecast was from the result) and use that to improve the software. We do this only with data that cannot identify a client, its staff or its customers, and we do not try to re-identify it. We keep it for up to 2 years from when it is created. [Counsel to set the de-identification standard.]',
    },
    { type: 'heading', text: '4.5 QuickBooks data' },
    {
      type: 'paragraph',
      text: 'Pilots run on reports the client exports from QuickBooks, or that we pull with view-only access the client grants; nothing connects live. A full build connects through our own QuickBooks app: the client signs in through Intuit and grants read access, and the System reads nightly. We use QuickBooks data only to provide that client\'s System, consistent with Intuit\'s terms for apps. The client can disconnect at any time from QuickBooks or by asking us, and the System then stops reading.',
    },
    { type: 'heading', text: '4.6 Owner-only figures' },
    {
      type: 'paragraph',
      text: 'Some owners ask that no one else, GaltonKS included, can see their figures. In that case the owner brings in reports under their own sign-in, those figures are held only for that sign-in, and our own view of the System shows that files were brought in, never what they contain.',
    },
    { type: 'heading', text: '5. Galton, the assistant' },
    {
      type: 'paragraph',
      text: 'When a user asks Galton a question, we send the question and the summary numbers needed to answer it to Anthropic, which runs the model that writes the answer. Our engine computes the figures; the model reads the request and explains the result. Anthropic acts as our service provider under a data processing agreement, and it does not use this data to train its models. Questions are kept in the usage records as typed, so do not type anything into Galton you would not want us to read.',
    },
    { type: 'heading', text: '6. How we share information' },
    { type: 'paragraph', text: 'Only in these cases:' },
    {
      type: 'list',
      items: [
        'Service providers that help us run the Services and may use the information only to do so: Fly.io hosts each client\'s System and its stored files; Render hosts galtonks.com; Anthropic runs the model behind Galton; Intuit (QuickBooks) supplies QuickBooks data the client authorizes; [Sector system vendor, per client] supplies the data the client authorizes; Google Workspace is our email and documents; FormSubmit delivers Site contact requests to our email; Stripe collects full-build fees.',
        'At the client\'s direction, for example sharing a read-out with its accountant.',
        'Legal reasons: when the law, a subpoena or other legal process requires it, or to protect the rights or safety of GaltonKS, our clients or others.',
        'Business transfers: if GaltonKS is part of a merger, acquisition or sale of assets, information may transfer with it under this policy\'s protections. We will tell clients before their data is handled under different terms.',
      ],
    },
    { type: 'heading', text: '7. Cookies' },
    {
      type: 'paragraph',
      text: 'The System uses one essential cookie that keeps you signed in for up to 14 days. It is required, and it is not used for tracking. The Site sets no cookies of its own. Stripe\'s payment pages set their own cookies, needed to process payments and prevent fraud. [Update if analytics or a booking tool such as Acuity is added to the Site; Acuity sets its own cookies.]',
    },
    { type: 'heading', text: '8. How long we keep information' },
    {
      type: 'list',
      items: [
        'Pilot Client Data, raw exports and the pilot app: deleted within 30 days after the pilot ends without a full build, or sooner if the client asks in writing.',
        'Full-build Client Data: while the client\'s agreement is active, then deleted within 30 days after it ends.',
        'Usage records: for the life of the System. A pilot\'s usage summary (no figures) may be kept to decide on the full build, then deleted with the pilot [or: kept up to 2 years with identifying details removed].',
        'Contact and demo requests, and quote details: up to 2 years from the last contact, unless you become a client.',
        'Billing records: 7 years after the end of the tax year they relate to, the shortest period that covers every IRS review window that can apply.',
        'De-identified, aggregated data: up to 2 years from when it is created.',
      ],
    },
    {
      type: 'paragraph',
      text: 'When a period ends we delete the data or remove what identifies anyone, and we confirm deletion of Client Data in writing on request.',
    },
    { type: 'heading', text: '9. Security' },
    {
      type: 'list',
      items: [
        'Each client\'s System runs as its own separate app, with its own storage, so one client\'s data is never in another\'s.',
        'Access is by password, with a separate sign-in for the client and for GaltonKS. Repeated failed sign-ins are blocked.',
        'Data is encrypted in transit and at rest.',
        'Galton has daily and per-minute limits.',
        'Only GaltonKS staff working on a client\'s System can reach it, and access is logged.',
      ],
    },
    {
      type: 'paragraph',
      text: 'No system is completely secure. If an incident affects Client Data, we will tell the client within 72 hours of learning of it, and notify individuals and authorities where the law requires.',
    },
    { type: 'heading', text: '10. Your choices and rights' },
    {
      type: 'list',
      items: [
        'Unsubscribe from our notes with the link in any message. Service and security notices continue.',
        'Ask us to see, correct or delete personal information we hold about you as a visitor or user.',
        'Depending on where you live, state privacy laws (such as Minnesota\'s, California\'s and others) may give you rights to access, correct, delete or move your information and to opt out of sale, targeted advertising or profiling. We do not sell or share personal information for advertising, and we do not make decisions about individuals by profiling.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Email privacy@galtonks.com. We may need to verify who you are. We answer within 45 days, and you can appeal a refusal by replying to it. We will not treat you differently for using these rights.',
    },
    {
      type: 'paragraph',
      text: 'If your information is in a client\'s records (Section 4.3), contact that business first.',
    },
    { type: 'heading', text: '11. Children' },
    {
      type: 'paragraph',
      text: 'The Services are for businesses and are not directed to children under 13 [counsel: or 16]. We do not knowingly collect their information. If you think we have, email privacy@galtonks.com and we will delete it.',
    },
    { type: 'heading', text: '12. Changes' },
    {
      type: 'paragraph',
      text: 'When we change this policy we update the effective date and post the new version on the Site. For material changes we tell clients by email at least 30 days before they take effect.',
    },
    { type: 'heading', text: '13. Contact' },
    {
      type: 'paragraph',
      text: 'GaltonKS LLC, 11424 Kensington Dr, Eden Prairie, MN 55347. Privacy: privacy@galtonks.com. Everything else: admin@galtonks.com.',
    },
  ],
};
