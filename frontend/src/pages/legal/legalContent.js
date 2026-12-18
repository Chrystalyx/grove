/**
 * Grove Legal & Regulatory Compliance Content
 * Formulated in strict compliance with:
 * - Law of the Republic of Indonesia No. 27 of 2022 on Personal Data Protection (UU PDP)
 * - Law of the Republic of Indonesia No. 11 of 2008 as amended by Law No. 1 of 2024 (UU ITE)
 * - ISO/IEC 27001 Information Security Management Standard
 * 
 * Effective Date: October 2024 (Enforced per UU PDP Article 74)
 * Last Updated: October 2026
 */

export const PRIVACY_POLICY = {
  title: 'Personal Data Protection & Privacy Policy',
  subtitle: 'Governance, Processing Safeguards, and Data Subject Rights per Indonesian Law No. 27/2022 (UU PDP)',
  version: '2.4.0',
  effectiveDate: 'October 17, 2024',
  lastUpdated: 'October 22, 2026',
  legalBasis: 'Law of the Republic of Indonesia No. 27 of 2022 (UU PDP), Articles 16, 20, 21, 22, 35, 46, 57, and 74',
  overview: `This Personal Data Protection Policy ("Privacy Policy") governs how Grove Studio ("Grove", "we", "us", or "our"), as a designated Data Controller (Pengendali Data Pribadi), collects, records, processes, stores, protects, and discloses personal data submitted by users, workspace administrators, and enterprise clients ("Data Subjects" or "you"). In full adherence to the statutory enforcement mandate of UU No. 27 Tahun 2022 (UU PDP) effective as of October 2024, we are legally committed to maintaining rigorous technical and organizational safeguards across all digital workspace operations.`,
  
  complianceHighlights: [
    {
      article: 'Article 21 UU PDP',
      badge: 'Transparency',
      title: 'Explicit Processing Notice',
      description: 'Full disclosure of exact data collected, operational purposes, retention timelines, and legal basis before processing starts.'
    },
    {
      article: 'Article 20 & 22 UU PDP',
      badge: 'Consent',
      title: 'Affirmative & Revocable Consent',
      description: 'Clear, plain-language consent during onboarding with zero hidden terms and an unconditional right to revoke consent anytime.'
    },
    {
      article: 'Article 16 UU PDP',
      badge: 'Minimization',
      title: 'Strict Data Minimization',
      description: 'Collection is strictly limited and specific to service operations. No intrusive personal documents or unnecessary uploads.'
    },
    {
      article: 'Article 35 UU PDP',
      badge: 'Security',
      title: 'Technical & Organizational Security',
      description: 'Zero public credentials, bcrypt password salting, stateless JWT tokens, RBAC workspace tenant isolation, and encrypted transit.'
    },
    {
      article: 'Article 46 UU PDP',
      badge: 'Incident Response',
      title: '72-Hour Breach Notification (3×24h)',
      description: 'Mandatory statutory notification within at most 3×24 hours to affected users and supervisory authority upon any security breach.'
    },
    {
      article: 'Article 57 & 74 UU PDP',
      badge: 'Enforcement',
      title: 'Statutory Compliance & Accountability',
      description: 'Fully active since October 2024 with zero tolerance for administrative non-compliance or arbitrary fallback processing.'
    }
  ],

  sections: [
    {
      id: 'data-controller',
      number: '1',
      title: 'Identity of the Data Controller',
      summary: 'Identification and regulatory status of Grove as Data Controller under Article 21 Paragraph (1) UU PDP.',
      content: [
        'Grove Studio operates as a registered Data Controller (Pengendali Data Pribadi) pursuant to Article 1 Paragraph 4 of Law No. 27 of 2022 (UU PDP).',
        'Company Name: PT Grove Studio Indonesia (Grove Enterprise Workspace Studio)',
        'Registered DPO Email: dpo@grovelabs.id',
        'Regulatory Compliance Office: compliance@grovelabs.id',
        'Physical Headquarters: Sudirman Central Business District (SCBD), Jakarta Selatan 12190, Indonesia',
        'As a Data Controller, Grove determines the specific purposes and means of personal data processing in relation to workspace management, kanban sprint tracking, financial ledger reconciliation, and user access control.'
      ]
    },
    {
      id: 'data-collected',
      number: '2',
      title: 'Categories of Personal Data Collected (Data Minimization Principle)',
      summary: 'Pursuant to Article 16 of UU PDP, data collection is strictly limited, proportionate, and specific.',
      subsections: [
        {
          subtitle: 'A. Account Identification & Contact Data',
          details: 'User full name, corporate username, professional email address, mobile/telephone number (for multi-factor authentication or emergency system notifications), and profile avatar.'
        },
        {
          subtitle: 'B. Authentication & Security Telemetry',
          details: 'Salted cryptographic password hashes (bcrypt), active session tokens (JWT), IP addresses, access timestamps, user-agent metadata, and audit log trails.'
        },
        {
          subtitle: 'C. Workspace & Commercial Operational Data',
          details: 'Workspace membership affiliations, assigned tasks, kanban column movements, sprint comments, task attachments, calendar event schedules, and corporate inquiries.'
        },
        {
          subtitle: 'D. Billing & Invoicing Information',
          details: 'Corporate client name, official financial contact email, service descriptions, billing amounts denominated in Indonesian Rupiah (IDR), payment terms, due dates, and settlement status.'
        },
        {
          subtitle: 'E. Strict Non-Collection of Superfluous Sensitive Data',
          details: 'In adherence to the video tutorial and Article 16 of UU PDP (Data Seperlunya), Grove NEVER collects unnecessary sensitive documents—such as national identity card (KTP) photo uploads, biometric scans, political opinions, or religious affiliations—for standard workspace account provisioning.'
        }
      ]
    },
    {
      id: 'processing-purposes',
      number: '3',
      title: 'Purposes and Legal Basis for Processing',
      summary: 'Explicit articulation of operational purposes and lawful processing bases per Article 20 & 21 UU PDP.',
      content: [
        'Authentication & Access Provisioning: Authenticating valid users into their assigned role-based workspaces (Super Admin, Lead Developer, UI/UX Designer, etc.) with secure JWT sessions.',
        'Real-time Collaboration: Synchronizing kanban sprint boards, task assignments, due dates, and project comments across distributed team members.',
        'Financial & Invoicing Operations: Generating verifiable invoices in Indonesian Rupiah (IDR), computing payment terms (Net 7, Net 14, Net 30), and reconciling double-entry cash flow ledgers upon payment settlement.',
        'Platform Security & Threat Defense: Continuous monitoring of HTTP traffic, rate-limit defense against brute force attacks, and system audit logging.',
        'Compliance & Statutory Reporting: Satisfying Indonesian corporate accounting, taxation, and statutory audit obligations.'
      ]
    },
    {
      id: 'consent-revocation',
      number: '4',
      title: 'Affirmative Consent & Right of Revocation',
      summary: 'Clear consent mechanisms and unconditional withdrawal procedures per Article 22 UU PDP.',
      content: [
        'Affirmative Opt-in: Grove enforces explicit, affirmative consent during account registration and login via unambiguous checkboxes. Pre-ticked boxes and passive consents are strictly prohibited.',
        'Plain Language Standard: Consent requests are formulated in simple, transparent language stating exactly what data is processed and for what operational purpose.',
        'Unconditional Right to Revoke: Data Subjects retain the absolute legal right to withdraw their consent at any any time without penalty or prejudice ("bisa ditarik kapan saja").',
        'Revocation Procedure: You may withdraw consent through your Account Settings or by dispatching an authenticated notice to dpo@grovelabs.id. Upon receipt, processing will cease within 3 business days, except where retention is mandated by law (e.g., tax records).'
      ]
    },
    {
      id: 'technical-safeguards',
      number: '5',
      title: 'Technical & Organizational Security Safeguards',
      summary: 'Data protection safeguards implemented under Article 35 UU PDP and industry standards.',
      content: [
        'Zero Frontend Credential Exposure: Secret API keys, service role tokens, and backend credentials are never exposed in client-side code or public repositories.',
        'Cryptographic Password Salting: All user passwords are encrypted using multi-round bcrypt hashing prior to database persistence.',
        'Role-Based Access Control (RBAC): Strict authorization filters enforce data separation. Users can only access resources and workspaces explicitly granted to their role.',
        'Transport & Storage Encryption: 256-bit TLS/HTTPS encryption in transit and encrypted relational database backups at rest.',
        'Defensive Infrastructure: Helmet HTTP header protections, cross-origin resource sharing (CORS) whitelisting, parameterization against SQL injections, and API rate limiting.'
      ]
    },
    {
      id: 'data-retention',
      number: '6',
      title: 'Data Retention & Destruction Protocol',
      summary: 'Retention timeframes and secure erasure procedures under Article 16 & 44 UU PDP.',
      content: [
        'Active Account Lifespan: Personal data is retained only for the duration that your workspace account remains active and operational.',
        'Account Termination: Upon voluntary account deletion or workspace decommissioning, associated user records and task comments are soft-deleted immediately and permanently purged from active production stores within thirty (30) days.',
        'Financial & Tax Retention: Official tax invoices and transaction records denominated in IDR are retained for ten (10) years strictly to satisfy Indonesian taxation statutes (UU KUP) and statutory audit requirements.',
        'Permanent Destruction: Expired records undergo cryptographic data wiping in accordance with Article 44 Paragraph (2) of UU PDP.'
      ]
    },
    {
      id: 'breach-notification',
      number: '7',
      title: 'Incident Response & 72-Hour Data Breach Notification',
      summary: 'Mandatory breach reporting plan under Article 46 of UU PDP (Maksimal 3×24 Jam).',
      content: [
        'Statutory 3×24 Hour Notification Mandate: In the event of a verified or suspected personal data security breach, Grove enforces an automated incident response protocol requiring written notification to both affected Data Subjects and the Indonesian Data Protection Authority within at most seventy-two (72) hours (3×24 jam) from confirmation of the incident.',
        'Mandatory Statutory Notice Elements: Every formal incident notification shall explicitly include:',
        '  1. What personal data was disclosed, exposed, or compromised (Data apa yang terungkap).',
        '  2. When and how the data security breach occurred (Kapan & bagaimana terjadinya).',
        '  3. Concrete remediation, containment, and recovery measures initiated (Upaya penanganan & pemulihan).',
        '  4. Direct contact details of the designated Data Protection Officer (DPO) and emergency escalation hotline.',
        'Emergency Security Escalation Hotline: incident-response@grovelabs.id | +62-21-5099-GROVE.'
      ]
    },
    {
      id: 'data-subject-rights',
      number: '8',
      title: 'Data Subject Rights (Hak Subjek Data Pribadi)',
      summary: 'Full statutory rights granted to individuals under Articles 5 through 13 of UU PDP.',
      content: [
        'Right to Information (Article 5): Right to obtain clarity regarding identity, purpose, and processing legitimacy.',
        'Right to Access & Copy (Article 7): Right to inspect and obtain a verifiable copy of all personal records stored.',
        'Right to Correction (Article 6): Right to rectify and update inaccurate, outdated, or incomplete personal data.',
        'Right to Erasure & Destruction (Article 8): Right to request permanent deletion of data when purpose is completed or consent is revoked.',
        'Right to Data Portability (Article 13): Right to receive your data in a structured, commonly used, and machine-readable format.',
        'Right to Lodge Complaints: Right to file a formal dispute with the Indonesian Data Protection Supervisory Authority.'
      ]
    },
    {
      id: 'contact-dpo',
      number: '9',
      title: 'Data Protection Officer (DPO) Contact Channel',
      summary: 'Designated supervisory officer contact details pursuant to Article 53 UU PDP.',
      content: [
        'To exercise any of your statutory rights under UU PDP, report a data security concern, or inquire about our data governance framework, please contact our Data Protection Officer:',
        'Email: dpo@grovelabs.id',
        'Regulatory Desk: compliance@grovelabs.id',
        'Official Address: PT Grove Studio Indonesia, Level 28, Pacific Century Place, SCBD Lot 10, Jl. Jend. Sudirman Kav 52-53, Jakarta Selatan 12190, Indonesia.',
        'We acknowledge all verified data subject requests within forty-eight (48) hours.'
      ]
    }
  ]
}

export const TERMS_AND_CONDITIONS = {
  title: 'Terms and Conditions of Service',
  subtitle: 'Master Enterprise Digital Workspace & Engineering Studio Agreement',
  version: '2.4.0',
  effectiveDate: 'October 17, 2024',
  lastUpdated: 'October 22, 2026',
  governingLaw: 'Laws of the Republic of Indonesia (UU PDP No. 27/2022 & UU ITE No. 1/2024)',
  overview: `These Terms and Conditions ("Terms", "Agreement") constitute a legally binding agreement between PT Grove Studio Indonesia ("Grove", "Platform", "we", "us") and any individual or corporate entity ("Client", "User", "you") registering, accessing, or utilizing the Grove Enterprise Workspace Studio platform and its associated API services. By registering an account, logging in, or accessing any Grove workspace, you unconditionally agree to be bound by these Terms and our Personal Data Protection Policy.`,

  keyGuarantees: [
    {
      badge: '99.9% Uptime',
      title: 'Enterprise Availability',
      description: 'Continuous cloud operations, real-time kanban synchronization, and scheduled off-peak maintenance windows.'
    },
    {
      badge: 'Data Ownership',
      title: '100% Client IP Ownership',
      description: 'All workspace code, designs, tasks, project documentation, and corporate assets remain your exclusive intellectual property.'
    },
    {
      badge: 'IDR Invoicing',
      title: 'Net Terms & Double-Entry Ledger',
      description: 'Official invoices denominated in Indonesian Rupiah (IDR) with Net 7, 14, or 30 settlement and automated ledger reconciliation.'
    },
    {
      badge: 'Legal Defense',
      title: 'Full Indonesian Regulatory Parity',
      description: 'Formulated under Indonesian UU PDP No. 27/2022 and UU ITE No. 1/2024 with dispute resolution via BANI / Jakarta Courts.'
    }
  ],

  sections: [
    {
      id: 'definitions',
      number: '1',
      title: 'Definitions & Interpretation',
      summary: 'Core terminology governing this Master Agreement.',
      content: [
        '"Platform" means the Grove Enterprise Workspace Studio application, hosted at grovelabs.id, including its web user interface, API endpoints, and cloud database infrastructure.',
        '"Workspace" means a dedicated digital tenant environment created within the Platform to manage software development sprints, tasks, members, kanban workflows, and project assets.',
        '"Subscription Plan" means the tier of service selected by the Client (Starter, Pro, or Enterprise) defining resource quotas, active user limits, and invoicing schedules.',
        '"Client Data" means all proprietary source code, sprint boards, task descriptions, documents, comments, attachments, and files uploaded or managed within a Workspace by Client users.'
      ]
    },
    {
      id: 'account-eligibility',
      number: '2',
      title: 'User Eligibility & Credential Security',
      summary: 'Account creation, corporate authorization, and password safeguarding.',
      content: [
        'Authority: By creating an account or joining a Workspace on behalf of an enterprise or organization, you warrant that you possess full corporate authority to bind that entity to these Terms.',
        'Credential Confidentiality: Users are strictly responsible for maintaining the confidentiality of their login credentials, passwords, and multi-factor authentication tokens.',
        'No Account Sharing: User credentials are assigned to a single individual and must not be shared among multiple persons. Account sharing constitutes an immediate breach of this Agreement.',
        'Immediate Notification: Client must immediately notify security@grovelabs.id upon discovering any unauthorized access, compromised password, or account breach.'
      ]
    },
    {
      id: 'acceptable-use',
      number: '3',
      title: 'Acceptable Use Policy (AUP)',
      summary: 'Explicit restrictions against system tampering, probing, or abusive conduct.',
      content: [
        'Prohibited Vulnerability Probing: You shall not conduct unauthorized penetration testing, port scanning, denial-of-service stress tests, or reverse-engineering of the Grove application, APIs, or database without prior written authorization.',
        'Prohibition on Malicious Payload Injection: You shall not upload or transmit viruses, trojans, worms, malicious scripts, or any code intended to disrupt, damage, or compromise system telemetry.',
        'Zero Scraping or Automated Harvest: Automated scraping, botting, or mass extraction of platform data, user directories, or public analytics without express written consent is strictly prohibited.',
        'Compliance with Indonesian Cyber Law: Users must strictly comply with Law No. 11 of 2008 as amended by Law No. 1 of 2024 regarding Electronic Information and Transactions (UU ITE).'
      ]
    },
    {
      id: 'billing-invoicing',
      number: '4',
      title: 'Billing, Invoicing & Financial Reconciliation',
      summary: 'Commercial terms, IDR currency standard, Net payment terms, and ledger integrity.',
      content: [
        'Base Currency: In accordance with Grove Directive 5 and Indonesian Law No. 7 of 2011 on Currency (UU Mata Uang), all Workspace fees, subscription billings, and invoices are denominated in Indonesian Rupiah (IDR).',
        'Official Invoice Generation: Invoices are assigned unique alphanumeric serial codes (format: INV-MONTHYEAR-RANDOMID) detailing itemized services, quantity, unit rates, issue date, and net due date.',
        'Net Payment Terms: Standard payment terms are Net 7, Net 14, or Net 30 calendar days from the date of invoice issuance, unless otherwise agreed upon in a verified enterprise master agreement.',
        'Double-Entry Financial Reconciliation: Upon invoice transition to "paid" status, our automated financial engine reconciles the transaction into the settled cash flow ledger (category: Client Revenue), recalculating monthly cash flows in real time.',
        'Late Payments & Suspension: Accounts with invoices overdue by more than fourteen (14) days past the due date may be subject to Workspace access suspension until outstanding obligations are settled.'
      ]
    },
    {
      id: 'intellectual-property',
      number: '5',
      title: 'Intellectual Property & Proprietary Rights',
      summary: 'Ownership delineation between Grove Platform technology and Client proprietary data.',
      content: [
        'Grove Platform Property: Grove retains all right, title, and interest (including all patents, copyrights, trademarks, trade secrets, and software architecture) in and to the Platform, UI designs, algorithms, APIs, and associated documentation.',
        'Client Workspace Data Ownership: The Client retains 100% exclusive ownership of all Client Data, sprint tasks, attachments, source code repositories, and proprietary deliverables uploaded to or created within their Workspace.',
        'Limited Operational License: Client grants Grove only a revocable, non-exclusive, worldwide license to host, copy, process, and transmit Client Data solely to the extent necessary to deliver the Workspace services to the Client.',
        'Zero Derivative Exploitation: Grove will never sell, monetize, train public AI models on, or transfer Client Data to third parties.'
      ]
    },
    {
      id: 'service-availability',
      number: '6',
      title: 'Service Availability, SLA & Maintenance',
      summary: 'Uptime commitments, backup protocols, and scheduled maintenance windows.',
      content: [
        'Availability Target: Grove targets 99.9% service uptime for all active Workspaces during standard calendar months, excluding planned maintenance windows.',
        'Scheduled Maintenance: Planned infrastructure maintenance, database upgrades, and security patching are performed during off-peak hours (Sundays 01:00 to 04:00 UTC+7) with at least forty-eight (48) hours prior notice via platform dashboard banner.',
        'Automated Backups: Relational database backups are captured daily with multi-region redundancy to ensure business continuity and disaster recovery.'
      ]
    },
    {
      id: 'limitation-liability',
      number: '7',
      title: 'Limitation of Liability & Warranty Disclaimer',
      summary: 'Risk allocation and liability caps under Indonesian commercial law.',
      content: [
        'As-Is Provision: Except as explicitly warranted herein, the Platform is provided on an "as-is" and "as-available" basis without warranties of any kind, whether express, statutory, or implied.',
        'Consequential Damages Exclusion: To the maximum extent permitted by applicable law, neither party shall be liable for indirect, incidental, punitive, or consequential damages, including loss of profits, goodwill, or operational data.',
        'Liability Cap: Grove’s maximum aggregate liability arising out of or related to this Agreement shall not exceed the total fees actually paid by the Client to Grove in the three (3) months preceding the incident.'
      ]
    },
    {
      id: 'termination',
      number: '8',
      title: 'Term, Suspension & Account Termination',
      summary: 'Conditions under which service may be terminated or suspended.',
      content: [
        'Term: This Agreement takes effect upon your initial account registration or Workspace access and remains effective until terminated by either party.',
        'Termination for Convenience: The Client may terminate their Workspace subscription at any time via Account Settings or by dispatching written notice to support@grovelabs.id.',
        'Immediate Termination for Cause: Grove reserves the immediate right to suspend or terminate access without notice in the event of: (i) material breach of this Agreement, (ii) failure to cure payment default within 14 days, (iii) security threats to the platform infrastructure, or (iv) mandatory order issued by an authorized Indonesian law enforcement authority.',
        'Post-Termination Data Retrieval: Upon termination, the Client shall have a thirty (30) day grace period to request a full machine-readable export of all Workspace tasks and financial records before permanent cryptographic destruction.'
      ]
    },
    {
      id: 'governing-law',
      number: '9',
      title: 'Governing Law & Dispute Resolution',
      summary: 'Indonesian legal jurisdiction and formal arbitration procedures.',
      content: [
        'Governing Law: This Agreement and any disputes arising out of or related to it shall be governed by and construed in accordance with the substantive laws of the Republic of Indonesia.',
        'Amicable Settlement: In the event of any dispute, claim, or controversy, the parties agree to first engage in good-faith commercial negotiations for a minimum period of thirty (30) calendar days.',
        'Arbitration / Exclusive Court Jurisdiction: If amicable settlement fails, the dispute shall be definitively resolved by arbitration administered by the Indonesian National Board of Arbitration (Badan Arbitrase Nasional Indonesia - BANI) in Jakarta, conducted in the English language pursuant to BANI Arbitration Rules, or brought before the exclusive jurisdiction of the District Court of South Jakarta (Pengadilan Negeri Jakarta Selatan).'
      ]
    },
    {
      id: 'general-provisions',
      number: '10',
      title: 'General Legal Provisions',
      summary: 'Severability, amendments, notices, and force majeure.',
      content: [
        'Severability: If any provision of these Terms is deemed unlawful or unenforceable by a court of competent jurisdiction, the remaining provisions shall remain in full force and effect.',
        'Amendments: Grove reserves the right to amend these Terms from time to time. We will notify users of material modifications via topbar notification and email at least fourteen (14) days prior to the effective date.',
        'Force Majeure: Neither party shall be liable for failure to perform obligations caused by acts of God, natural catastrophes, war, terrorism, national cyber infrastructure disruption, or government directives.',
        'Official Legal Contact: Legal inquiries may be directed to legal@grovelabs.id | PT Grove Studio Indonesia.'
      ]
    }
  ]
}
