import type { LegalDocument } from './types';

/** GaltonKS Terms and Conditions, DRAFT v2 for System II, 2026-11-22. */
export const termsAndConditions: LegalDocument = {
  id: 'terms',
  title: 'Terms and Conditions',
  version: 'terms-v2-draft-2026-11-22',
  draftNotice:
    'DRAFT v2 for System II, 2026-11-22. Not legal advice and not approved. Replaces the System I Terms of Service working draft (November 1, 2026). Bracketed text is a decision for Lonnie or counsel.',
  effectiveDate: '[date of publication] · Version 2.0 draft',
  blocks: [
    { type: 'heading', text: '1. The agreement' },
    {
      type: 'paragraph',
      text: 'These Terms are an agreement between GaltonKS LLC, a Minnesota limited liability company ("GaltonKS," "we," "us"), and the business that uses System II ("Client," "you").',
    },
    { type: 'paragraph', text: 'Each client also signs one of these:' },
    {
      type: 'list',
      items: [
        'a Pilot Agreement, for a free 30-day pilot; or',
        'a Services Agreement (or order form), for a full build.',
      ],
    },
    {
      type: 'paragraph',
      text: 'That signed document sets the dates, scope, systems, named users and fees. These Terms set everything else. Where the two conflict, the signed document wins. Our Privacy Policy explains how we handle personal information.',
    },
    {
      type: 'paragraph',
      text: 'Whoever signs or accepts for the Client confirms they can bind the business.',
    },
    { type: 'heading', text: '2. What System II is' },
    {
      type: 'paragraph',
      text: 'System II is a custom financial decision system built for one business. It reads the Client\'s QuickBooks records and one other system the Client runs (a point of sale, booking tool or job board), brings them together, and shows sales, profit, cash and the likely range of future results. The owner types an idea in plain words, and Galton, the assistant, answers with a chart, the key numbers and a plain explanation.',
    },
    {
      type: 'paragraph',
      text: 'Every client\'s System runs on one shared core. Per client, only the connections and the calibration change.',
    },
    { type: 'paragraph', text: 'What it does not do' },
    {
      type: 'list',
      items: [
        'Read-only. The System never writes to, changes or deletes anything in QuickBooks or any other Client system, and never moves money.',
        'Not advice. GaltonKS does not give financial, accounting, tax, legal or investment advice. Forecasts are estimates with ranges, not promises. Tax figures, where shown, are planning estimates, not a tax return or tax advice. The Client makes every business decision and should check important ones with its own accountant or advisers.',
        'Labeled numbers. Early results may rest on sample or benchmark numbers until the Client\'s own data is in. They are labeled. Do not present them to anyone as the business\'s real results.',
      ],
    },
    { type: 'heading', text: '3. Pilot' },
    {
      type: 'list',
      items: [
        'Free. The pilot costs nothing unless the Pilot Agreement says otherwise.',
        '30 days from the start date in the Pilot Agreement, unless extended in writing.',
        'Snapshot data. The pilot runs on exports the Client provides or that we pull with view-only access the Client grants. It does not connect live to any Client system.',
        'No obligation. Within 14 days after it ends we review results together. The Client may sign a Services Agreement, extend the pilot in writing, or stop.',
        'As is. We may change features during the pilot, and either side may end it with 5 days\' email notice.',
      ],
    },
    { type: 'heading', text: '4. Full build' },
    {
      type: 'list',
      items: [
        'Scope. A System connected to live QuickBooks plus one more system, updated nightly, with the custom workflows set out in the Services Agreement.',
        'One monthly fee. There is no setup fee. The full build is paid for by a single monthly fee.',
        'How the fee is set. We calculate the monthly fee for each Client with our pricing model. It starts from a standard base fee and scales it by size (the Client\'s annual revenue), profitability (take-home profit as a share of revenue; before we have the books, we estimate it from industry margins and revenue per employee), growth (the Client\'s revenue growth rate, used only when there are at least 3 years of data), and complexity (each connected system beyond the first two, each location beyond the first, headcount, and any custom (bespoke) work).',
        'The fee is never below a minimum monthly fee [$50]. The Services Agreement states the inputs we used and the resulting fee, and that figure controls. We will show you the calculation on request.',
        'Data used for pricing. You let us use the revenue, profit, growth, headcount and location figures in Client Data, or that you give us for a quote, to calculate and recalculate the fee.',
        'Billing. We bill through Stripe. The monthly fee is charged automatically [in advance each month], starting [at go-live], to the card or bank account you add in Stripe. Stripe handles your payment details; we never see or store full card or bank account numbers. Prices exclude sales and similar taxes, which we add where required.',
        'Recalculation. If the scope of the System changes (for example a system is added or removed), we rerun the pricing model and tell you the new fee in writing. It applies only once you agree to it.',
        'Yearly recalculation. Once a year, on the anniversary of go-live, we rerun the pricing model on your latest full year of revenue, profit and growth, and send you the result with the inputs at least 30 days before it takes effect. An increase is capped at 10% over the fee you paid the year before. A decrease applies in full. If you do not accept an increase, you may cancel before it takes effect and pay nothing more.',
        'Other changes. Otherwise we change the fee only with at least 30 days\' notice, taking effect at the next billing period, and never during a fixed term you already agreed.',
        'Late payment. We tell you, and may suspend access if a payment is more than [15] days late. Data is not deleted for late payment while the agreement is active.',
        'Term. Month to month, unless the Services Agreement sets a minimum term. Either side may cancel with [30] days\' written notice, and the fee stops at the end of that notice period.',
        'Refunds. Fees are not refundable except as the law requires or these Terms say.',
      ],
    },
    { type: 'heading', text: '5. Client responsibilities' },
    {
      type: 'list',
      items: [
        'Provide the data, access and one contact person needed to build and run the System, and honest feedback.',
        'Have the right to share every record you give us, including records about your customers and staff, and give any notice they are owed.',
        'Do not give us Social Security numbers, EINs or other government IDs, bank or card numbers, or passwords other than the System\'s own.',
        'Give access only to the named users in your signed agreement. Keep the System\'s passwords private and tell us at once at admin@galtonks.com if one may have leaked. You are responsible for what is done under your sign-in.',
        'Review outputs before relying on them.',
      ],
    },
    { type: 'heading', text: '6. Connections to QuickBooks and other systems' },
    {
      type: 'list',
      items: [
        'The Client authorizes each connection, through the provider\'s own sign-in where one exists, and can withdraw it at any time. The System then stops reading.',
        'Intuit\'s terms govern QuickBooks, and each vendor\'s terms govern its own system. We are not responsible for their outages, changes or errors, and a provider changing or ending its access may limit what the System can do. If that happens we will tell you and work on a fix.',
        'How QuickBooks connects. A pilot uses exported reports or view-only access, with no live connection. A full build connects through GaltonKS\'s own QuickBooks app, using read-only access the Client grants through Intuit\'s sign-in.',
        'These Terms serve as the end-user agreement Intuit requires for apps that connect to QuickBooks. [Counsel to confirm they meet Intuit\'s current requirements.]',
      ],
    },
    { type: 'heading', text: '7. Client Data' },
    {
      type: 'list',
      items: [
        'You own it. "Client Data" means everything we receive from your systems or from you, including books, sales, appointments, customer lists, staff and pay records, workbooks, corrected numbers and questions asked of Galton.',
        'Our licence. You let us host, process, copy and display Client Data only to provide, support and secure your System, and to calculate your fee (Section 4).',
        'No sale, no sharing. We do not sell Client Data, share it with other clients, or use it to market to your customers.',
        'Service providers. We use hosting providers and Anthropic\'s API to store and process Client Data, under written terms that protect it at least as well as these Terms. The current list is in the Privacy Policy.',
        'Usage records. We record how the System is used (sign-ins, pages, questions as typed, ideas saved, numbers corrected), with the business\'s figures stripped out. We use them to support you and decide what to build.',
        'De-identified learning. We may use what we learn about how our models perform to improve the software, only in a form that cannot identify you, your staff or your customers.',
        'Security. Your System is kept separate from other clients\', encrypted in transit and at rest, and open only to your named users and the GaltonKS staff working on it. Access is logged. We will tell you within 72 hours of learning that Client Data was accessed without permission.',
        'Return and deletion. Within 30 days after a pilot or full build ends, or sooner if you ask in writing, we delete Client Data and disconnect our access, and confirm it in writing. Before deletion, you may ask for a copy of the files you gave us and the reports delivered to you.',
      ],
    },
    { type: 'heading', text: '8. Galton and AI output' },
    {
      type: 'paragraph',
      text: 'Our engine computes the figures. Galton reads the question and explains the result, using a model run by Anthropic. AI output can be wrong, incomplete or differ between runs. We check that the figures in an answer match the engine, but that check has limits. Use is subject to fair daily limits, stated in your signed agreement where they matter. You must not try to get around Galton\'s limits or safeguards.',
    },
    { type: 'heading', text: '9. Acceptable use' },
    { type: 'paragraph', text: 'Do not:' },
    {
      type: 'list',
      items: [
        'use the System to break the law or mislead lenders, investors, tax authorities or anyone else;',
        'let anyone other than your named users in, or resell, rebrand or offer the System to others;',
        'reverse engineer, copy or extract the engine, its models or its methods, or use the System or its outputs to build a competing product;',
        'test, probe or overload the System\'s security or limits without our written consent.',
      ],
    },
    {
      type: 'paragraph',
      text: 'We may suspend access if you do, with notice where practical.',
    },
    { type: 'heading', text: '10. Ownership' },
    {
      type: 'list',
      items: [
        'GaltonKS owns the software, engine, models, templates, methods and know-how, including improvements made while building your System, and the GaltonKS name and marks. [Counsel: confirm the IP assignment from founders and contractors to GaltonKS LLC is signed.]',
        'You get a non-exclusive, non-transferable right to use your System for your own business while your agreement is active.',
        'You own Client Data and may keep and use the reports and read-outs we deliver, including after the agreement ends.',
        'We may use feedback you give us without owing anything for it.',
        'We will not name you publicly or use you as a case study without your written permission.',
      ],
    },
    { type: 'heading', text: '11. Confidentiality' },
    {
      type: 'paragraph',
      text: 'Each side keeps the other\'s non-public business information confidential and uses it only for the agreement. This does not cover information that is public, already known, received lawfully from someone else, or developed independently, or that the law requires a party to disclose (with notice to the other where allowed). This lasts 2 years after the agreement ends, and for as long as we hold Client Data.',
    },
    { type: 'heading', text: '12. Warranties' },
    {
      type: 'paragraph',
      text: 'We will build and run the System with reasonable care and skill. Otherwise, and especially during a pilot, it is provided "as is" and "as available." To the extent the law allows, we disclaim all other warranties, including merchantability, fitness for a particular purpose and accuracy. We do not promise that the System will be uninterrupted or error-free, or that any forecast will come true.',
    },
    { type: 'heading', text: '13. Limitation of liability' },
    { type: 'paragraph', text: 'To the extent the law allows:' },
    {
      type: 'list',
      items: [
        'Neither side is liable for indirect, incidental, special or consequential damages, or for lost profits or revenue.',
        'Each side\'s total liability is limited to the fees the Client paid in the 12 months before the claim, or $500 if it paid nothing (for example during a pilot).',
        'These limits do not apply to breach of Sections 7 or 11, to a party\'s indemnity under Section 14, to fees owed, or to fraud or willful misconduct. [Counsel and insurer to set a separate, higher cap for data breaches rather than none at all.]',
      ],
    },
    { type: 'heading', text: '14. Indemnities' },
    {
      type: 'list',
      items: [
        'You defend GaltonKS against third-party claims arising from Client Data you had no right to share, or from your decisions or statements to others based on the System.',
        'We defend you against third-party claims that the System, as we provide it, infringes their intellectual property.',
        'The side being defended gives prompt notice, lets the other control the defense, and gives reasonable help. Neither settles in a way that admits fault for the other without consent.',
      ],
    },
    { type: 'heading', text: '15. Ending the agreement' },
    {
      type: 'list',
      items: [
        'A pilot ends as Section 3 says. A full build ends as Section 4 or the Services Agreement says.',
        'Either side may end it at once by written notice if the other materially breaches it and does not fix the breach within 15 days of notice.',
        'If we stop offering System II, we give at least 60 days\' notice and refund any fees paid for time after it ends.',
        'Sections 7 (return and deletion), 10, 11, 12, 13, 14, 16 and 17 survive.',
      ],
    },
    { type: 'heading', text: '16. Disputes' },
    {
      type: 'list',
      items: [
        'Governing law. Minnesota law governs these Terms.',
        'Talk first. Before starting arbitration, each side will try in good faith to settle the dispute for 30 days after written notice.',
        'Binding arbitration. Any dispute that is not settled is resolved by binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules, before one arbitrator, in Minneapolis, Minnesota (or by video if both sides agree). The arbitrator\'s award is final and may be entered in any court with jurisdiction.',
        'Individual claims only. Each side brings claims only for itself, not as part of a class or group action, and the arbitrator may not combine claims of different clients.',
        'Exceptions. Either side may bring an individual claim in small-claims court, and either side may ask a court for an urgent order to protect its intellectual property or confidential information.',
        'Fees. Each side pays its own lawyers. AAA filing and arbitrator fees are split equally unless the arbitrator decides otherwise.',
        'Confidential. The arbitration and its result are confidential, except as needed to enforce the award or as the law requires.',
      ],
    },
    {
      type: 'note',
      text: '[Counsel to confirm the clause, and whether AAA\'s fees suit disputes this size; the alternative is a smaller provider or JAMS streamlined rules.]',
    },
    { type: 'heading', text: '17. General' },
    {
      type: 'list',
      items: [
        'Entire agreement. These Terms, the signed Pilot or Services Agreement, and the documents they refer to are the whole agreement. Changes to a signed agreement must be in writing and confirmed by both sides (email is enough).',
        'Changes to these Terms. We may update these Terms with at least 30 days\' email notice. Changes do not apply to a fixed term already agreed unless you accept them.',
        'Assignment. Neither side may assign without the other\'s consent, except to a successor in a merger, acquisition or sale of its business, which then takes on these Terms.',
        'Notices go by email to the addresses in the signed agreement.',
        'Electronic signature is valid.',
        'Independent parties. Neither side is the other\'s agent, partner or fiduciary.',
        'No third-party rights. Your customers, staff and others cannot enforce these Terms.',
        'Events beyond control. Neither side is liable for delays caused by events beyond its reasonable control, other than a failure to pay.',
        'Severability and waiver. An unenforceable part does not affect the rest. Not enforcing a right is not giving it up.',
      ],
    },
    { type: 'heading', text: '18. Contact' },
    {
      type: 'paragraph',
      text: 'GaltonKS LLC, 11424 Kensington Dr, Eden Prairie, MN 55347. Legal notices and support: admin@galtonks.com. Privacy: privacy@galtonks.com.',
    },
  ],
};
