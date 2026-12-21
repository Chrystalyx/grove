/**
 * Authoritative 8-phase full-SDLC starter blueprint.
 * Consumed ONLY when an admin explicitly clicks "Initialize Full SDLC" on a workspace
 * (never via hidden model lifecycle hooks).
 */
const SDLC_PHASE_TEMPLATE = [
  {
    phaseNumber: 1,
    slug: "deal-legal-kickoff",
    title: "Deal, Legal & Kickoff",
    description:
      "Confirm WhatsApp estimate agreement, legal documents, 50% down payment (DP), and client onboarding assets before work starts.",
    documents: [
      {
        track: "non-it",
        docType: "checklist",
        title: "50% Down Payment (DP) & Proposal Confirmation",
        content: "- [ ] Written proposal approved\n- [ ] Proposal validity (14 days) checked\n- [ ] 50% DP invoice issued\n- [ ] 50% DP payment received & reconciled in Finance ledger",
      },
      {
        track: "non-it",
        docType: "document",
        title: "Contract / SPK, NDA & PDP Compliance",
        content: "Record agreement reference, NDA status, UU PDP No. 27/2022 data handling terms, and client legal contact details.",
      },
      {
        track: "non-technical",
        docType: "checklist",
        title: "Client Assets & Kickoff Materials",
        content: "- [ ] Logo (SVG/PNG)\n- [ ] Product/company photos\n- [ ] Copy & service/product list\n- [ ] Official WhatsApp number & social links\n- [ ] Google Maps location (if applicable)",
      },
    ],
  },
  {
    phaseNumber: 2,
    slug: "discovery-requirements",
    title: "Discovery & Requirements",
    description:
      "Align business objectives, user journeys, functional/non-functional scope, and explicit exclusions.",
    documents: [
      {
        track: "non-technical",
        docType: "document",
        title: "BRD / PRD & Business Goals",
        content: "Summarize target audience, key business KPIs, primary conversion goals, and stakeholder expectations.",
      },
      {
        track: "non-technical",
        docType: "document",
        title: "Scope Lock & Exclusions",
        content: "List confirmed deliverables, out-of-scope features, revision limits (max 2 minor revisions per stage), and change-request rules.",
      },
    ],
  },
  {
    phaseNumber: 3,
    slug: "planning-system-design",
    title: "Planning & System Design",
    description:
      "Design UX flows, UI prototypes, database schema, API contracts, and sprint schedule.",
    documents: [
      {
        track: "non-technical",
        docType: "link",
        title: "Sitemap, Wireframes & Figma Design Link",
        content: "Link the approved Figma file, sitemap structure, and brand palette notes.",
      },
      {
        track: "technical",
        docType: "document",
        title: "System Architecture, DB Schema & API Spec",
        content: "Document stack choices, hosting model (static vs cloud), database tables/ERD notes, third-party integrations, and API endpoint list.",
      },
      {
        track: "non-it",
        docType: "document",
        title: "Project Timeline & Milestone Plan",
        content: "Record target kickoff, design review, staging preview, UAT window (5 business days), and go-live dates.",
      },
    ],
  },
  {
    phaseNumber: 4,
    slug: "development-implementation",
    title: "Development / Implementation",
    description:
      "Build frontend, backend, CMS, and third-party integrations following engineering standards.",
    documents: [
      {
        track: "technical",
        docType: "link",
        title: "Source Repository & Environment Notes",
        content: "Link Git repository, branch conventions, build commands, and required environment variable keys (never paste secret values here).",
      },
      {
        track: "technical",
        docType: "checklist",
        title: "Core Build & Integration Checklist",
        content: "- [ ] Responsive UI (mobile & desktop)\n- [ ] CMS / database CRUD wired\n- [ ] Payment gateway / WhatsApp integration verified\n- [ ] Basic on-page SEO & meta tags added\n- [ ] Code review completed",
      },
    ],
  },
  {
    phaseNumber: 5,
    slug: "qa-testing-security",
    title: "QA, Testing & Security",
    description:
      "Verify functional behavior, cross-browser responsiveness, performance, validation, and security posture.",
    documents: [
      {
        track: "technical",
        docType: "checklist",
        title: "QA Test Plan & Security Audit",
        content: "- [ ] Functional E2E scenarios passed\n- [ ] Mobile / tablet / desktop checked\n- [ ] Form validation & error states verified\n- [ ] SSL/HTTPS & auth guards verified\n- [ ] No console/build errors",
      },
      {
        track: "non-technical",
        docType: "document",
        title: "Bug Resolution Summary",
        content: "Record key defects found during QA, ticket references (#REQ-XXXX), and verified resolution status.",
      },
    ],
  },
  {
    phaseNumber: 6,
    slug: "client-uat-revisions",
    title: "Client UAT & Revisions",
    description:
      "Share live staging preview link for client testing, track minor revisions within quota, and collect UAT approval.",
    documents: [
      {
        track: "non-technical",
        docType: "link",
        title: "Staging Preview URL & Client Feedback Log",
        content: "Provide live staging URL and summarize client feedback items collected during the 5-business-day review window.",
      },
      {
        track: "non-it",
        docType: "checklist",
        title: "Revision Quota Tracker (Max 2 Minor / Stage)",
        content: "- [ ] Revision Round 1 logged & completed\n- [ ] Revision Round 2 logged & completed\n- [ ] Any out-of-scope requests quoted separately",
      },
      {
        track: "non-technical",
        docType: "signoff",
        title: "Client UAT Approval Sign-Off",
        content: "Record client approver name, approval date, and confirmation that acceptance criteria are met.",
      },
    ],
  },
  {
    phaseNumber: 7,
    slug: "deployment-final-handover",
    title: "Deployment, Final Payment & Handover",
    description:
      "Go live on production domain, verify 50% final payment settlement, and hand over all ownership & documentation.",
    documents: [
      {
        track: "non-it",
        docType: "checklist",
        title: "50% Final Payment Settlement",
        content: "- [ ] 50% final invoice issued\n- [ ] Final payment received & reconciled in Finance ledger\n- [ ] Official receipt sent to client",
      },
      {
        track: "technical",
        docType: "document",
        title: "Deployment Runbook, Domain & DNS Notes",
        content: "Document production URL, hosting provider, domain registrar, DNS records summary, SSL status, and rollback notes.",
      },
      {
        track: "non-it",
        docType: "checklist",
        title: "Ownership & Access Handover Checklist",
        content: "- [ ] Domain access transferred\n- [ ] Hosting / cloud account transferred\n- [ ] Source code repository handed over\n- [ ] Admin CMS access & brief user guide delivered",
      },
    ],
  },
  {
    phaseNumber: 8,
    slug: "warranty-maintenance-renewal",
    title: "Warranty, Maintenance & Renewal",
    description:
      "Track post-launch 3-month bug warranty, free minor update quota, Year 2+ renewal date, and project retrospective.",
    documents: [
      {
        track: "non-it",
        docType: "document",
        title: "Warranty, Free Update Quota & Renewal Dates",
        content: "Track:\n- Launch date\n- 3-month bug warranty expiry date\n- Year 1 free minor updates used (0 / 3)\n- Year 2+ domain/hosting renewal date & rate",
      },
      {
        track: "technical",
        docType: "document",
        title: "Post-Launch Support & Monitoring Notes",
        content: "Record uptime/analytics monitoring links, recurring maintenance package (if subscribed), and linked support tickets.",
      },
      {
        track: "non-technical",
        docType: "document",
        title: "Project Retrospective & Portfolio Permission",
        content: "Capture lessons learned, delivery highlights, client testimonial, and whether the project may be featured in Grove's portfolio.",
      },
    ],
  },
];

module.exports = { SDLC_PHASE_TEMPLATE };
