export const PII_CATEGORIES = [
  {
    id: 'full_name',
    label: 'Full Name',
    placeholder: '[NAME REDACTED]',
    severity: 'Medium',
    color: '#38BDF8',
    bgClass: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
    darkBgClass: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
    description: 'Personal names of employees, clients, or account holders.',
  },
  {
    id: 'email',
    label: 'Email Address',
    placeholder: '[EMAIL REDACTED]',
    severity: 'Medium',
    color: '#22D3EE',
    bgClass: 'bg-cyan-400/15 text-cyan-200 border-cyan-400/30',
    darkBgClass: 'bg-cyan-400/15 text-cyan-200 border-cyan-400/30',
    description: 'Personal or corporate electronic mail identifiers.',
  },
  {
    id: 'phone',
    label: 'Phone Number',
    placeholder: '[PHONE REDACTED]',
    severity: 'Medium',
    color: '#7DD3FC',
    bgClass: 'bg-sky-300/15 text-sky-100 border-sky-300/30',
    darkBgClass: 'bg-sky-300/15 text-sky-100 border-sky-300/30',
    description: 'Mobile, landline, or international telephone numbers.',
  },
  {
    id: 'address',
    label: 'Residential Address',
    placeholder: '[ADDRESS REDACTED]',
    severity: 'High',
    color: '#F43F5E',
    bgClass: 'bg-rose-400/15 text-rose-200 border-rose-400/30',
    darkBgClass: 'bg-rose-400/15 text-rose-200 border-rose-400/30',
    description: 'Street address, apartment number, city, and postal code.',
  },
  {
    id: 'aadhaar',
    label: 'Aadhaar Number',
    placeholder: '[AADHAAR REDACTED]',
    severity: 'High',
    color: '#FB7185',
    bgClass: 'bg-rose-400/20 text-rose-200 border-rose-400/35',
    darkBgClass: 'bg-rose-400/20 text-rose-200 border-rose-400/35',
    description: '12-digit national identity number (UIDAI).',
  },
  {
    id: 'pan',
    label: 'PAN Number',
    placeholder: '[PAN REDACTED]',
    severity: 'High',
    color: '#F59E0B',
    bgClass: 'bg-amber-400/20 text-amber-200 border-amber-400/35',
    darkBgClass: 'bg-amber-400/20 text-amber-200 border-amber-400/35',
    description: '10-character Permanent Account Number tax identifier.',
  },
  {
    id: 'bank_account',
    label: 'Bank Account Details',
    placeholder: '[BANK ACCOUNT REDACTED]',
    severity: 'High',
    color: '#A78BFA',
    bgClass: 'bg-violet-400/20 text-violet-200 border-violet-400/35',
    darkBgClass: 'bg-violet-400/20 text-violet-200 border-violet-400/35',
    description: 'Account numbers, IFSC codes, IBAN, or routing references.',
  },
  {
    id: 'dob',
    label: 'Date of Birth',
    placeholder: '[DOB REDACTED]',
    severity: 'Low',
    color: '#34D399',
    bgClass: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30',
    darkBgClass: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30',
    description: 'Birth dates that enable identity correlation.',
  },
];

export const SAMPLE_SCAN_PRESETS = [
  {
    id: 'preset-kyc',
    label: 'KYC Onboarding Dossier',
    fileName: 'Q4_Customer_KYC_Onboarding.pdf',
    fileType: 'PDF',
    fileSize: '1.84 MB',
    text: `CONFIDENTIAL KYC VERIFICATION DOSSIER — INTERNAL REVIEW

Applicant Full Name: Aarav Mehta
Date of Birth: 14/08/1993
Primary Email: aarav.mehta93@horizonmail.in
Contact Phone: +91 98204 55192
Residential Address: Flat 402, Palm Crest Residency, Bandra West, Mumbai 400050

National & Tax Identifiers:
Aadhaar Number: 4829 7104 9382
PAN Number: ABCDE1234F

Settlement Banking Reference:
Bank Account Details: HDFC Bank A/C 50100492817439 (IFSC: HDFC0000421)

Notes: Secondary correspondence may also be sent to priya.sharma@horizonmail.in or verified by Aarav Mehta via +91 98204 55192 prior to disbursement.`,
  },
  {
    id: 'preset-hr',
    label: 'HR Payroll Export',
    fileName: 'Payroll_Disbursement_Nov.csv',
    fileType: 'CSV',
    fileSize: '420 KB',
    text: `Employee Payroll Record — November Cycle
Employee Name: Ananya Kulkarni
Email: ananya.kulkarni@auroracorp.io
Phone: +91 97651 88210
DOB: 22-03-1990
PAN: BNZPK7841L
Bank Account: ICICI A/C 004201559832 (IFSC: ICIC0000042)
Home Address: 18 Maple Avenue, Koregaon Park, Pune 411001`,
  },
  {
    id: 'preset-support',
    label: 'Customer Support Transcript',
    fileName: 'Support_Escalation_Ticket_884.txt',
    fileType: 'TXT',
    fileSize: '28 KB',
    text: `Ticket #88412 — Identity Recovery Request
Customer: Rohan Deshmukh
Email Address: rohan.d@fastpost.net
Phone Number: +91 99102 33418
Date of Birth: 05/11/1988
Address: 74 Lotus Enclave, Sector 15, Gurugram 122001
Verification Ref: Aadhaar 7391 2048 6615 submitted during video KYC.`,
  },
];

export const INITIAL_SCAN_HISTORY = [
  {
    id: 'scan-101',
    documentName: 'Q4_Customer_KYC_Onboarding.pdf',
    fileType: 'PDF',
    fileSize: '1.84 MB',
    scanDate: '2026-11-27 09:42',
    piiCount: 9,
    riskScore: 86,
    riskLevel: 'High',
    status: 'Action Required',
    isDemoSample: true,
    sourceText: SAMPLE_SCAN_PRESETS[0].text,
    detections: [
      { id: 'd-101-1', categoryId: 'full_name', value: 'Aarav Mehta', confidence: 99, selected: true },
      { id: 'd-101-2', categoryId: 'dob', value: '14/08/1993', confidence: 97, selected: true },
      { id: 'd-101-3', categoryId: 'email', value: 'aarav.mehta93@horizonmail.in', confidence: 99, selected: true },
      { id: 'd-101-4', categoryId: 'phone', value: '+91 98204 55192', confidence: 98, selected: true },
      { id: 'd-101-5', categoryId: 'address', value: 'Flat 402, Palm Crest Residency, Bandra West, Mumbai 400050', confidence: 95, selected: true },
      { id: 'd-101-6', categoryId: 'aadhaar', value: '4829 7104 9382', confidence: 99, selected: true },
      { id: 'd-101-7', categoryId: 'pan', value: 'ABCDE1234F', confidence: 99, selected: true },
      { id: 'd-101-8', categoryId: 'bank_account', value: 'HDFC Bank A/C 50100492817439 (IFSC: HDFC0000421)', confidence: 98, selected: true },
      { id: 'd-101-9', categoryId: 'email', value: 'priya.sharma@horizonmail.in', confidence: 99, selected: true },
    ],
  },
  {
    id: 'scan-102',
    documentName: 'Vendor_NDA_Signed_2026.docx',
    fileType: 'DOCX',
    fileSize: '612 KB',
    scanDate: '2026-11-26 17:15',
    piiCount: 4,
    riskScore: 44,
    riskLevel: 'Medium',
    status: 'Redacted',
    isDemoSample: true,
    sourceText: `MUTUAL NON-DISCLOSURE AGREEMENT\nSignatory: Vikramaditya Rao\nEmail: v.rao@atelierpartners.com\nTelephone: +91 98111 72045\nRegistered Office: 12 Heritage Lane, Indiranagar, Bengaluru 560038`,
    detections: [
      { id: 'd-102-1', categoryId: 'full_name', value: 'Vikramaditya Rao', confidence: 98, selected: true },
      { id: 'd-102-2', categoryId: 'email', value: 'v.rao@atelierpartners.com', confidence: 99, selected: true },
      { id: 'd-102-3', categoryId: 'phone', value: '+91 98111 72045', confidence: 96, selected: true },
      { id: 'd-102-4', categoryId: 'address', value: '12 Heritage Lane, Indiranagar, Bengaluru 560038', confidence: 93, selected: true },
    ],
  },
  {
    id: 'scan-103',
    documentName: 'Payroll_Disbursement_Nov.csv',
    fileType: 'CSV',
    fileSize: '420 KB',
    scanDate: '2026-11-26 14:08',
    piiCount: 7,
    riskScore: 81,
    riskLevel: 'High',
    status: 'Reviewed',
    isDemoSample: true,
    sourceText: SAMPLE_SCAN_PRESETS[1].text,
    detections: [
      { id: 'd-103-1', categoryId: 'full_name', value: 'Ananya Kulkarni', confidence: 98, selected: true },
      { id: 'd-103-2', categoryId: 'email', value: 'ananya.kulkarni@auroracorp.io', confidence: 99, selected: true },
      { id: 'd-103-3', categoryId: 'phone', value: '+91 97651 88210', confidence: 97, selected: true },
      { id: 'd-103-4', categoryId: 'dob', value: '22-03-1990', confidence: 96, selected: true },
      { id: 'd-103-5', categoryId: 'pan', value: 'BNZPK7841L', confidence: 99, selected: true },
      { id: 'd-103-6', categoryId: 'bank_account', value: 'ICICI A/C 004201559832 (IFSC: ICIC0000042)', confidence: 98, selected: true },
      { id: 'd-103-7', categoryId: 'address', value: '18 Maple Avenue, Koregaon Park, Pune 411001', confidence: 94, selected: true },
    ],
  },
  {
    id: 'scan-104',
    documentName: 'Product_Release_Changelog.txt',
    fileType: 'TXT',
    fileSize: '14 KB',
    scanDate: '2026-11-25 19:20',
    piiCount: 1,
    riskScore: 18,
    riskLevel: 'Low',
    status: 'Protected',
    isDemoSample: true,
    sourceText: `Release v4.2 Notes\nMaintainer Contact: security-ops@privacyshield.demo\nSummary: Updated telemetry scrubbing rules and export audit logs.`,
    detections: [
      { id: 'd-104-1', categoryId: 'email', value: 'security-ops@privacyshield.demo', confidence: 97, selected: true },
    ],
  },
  {
    id: 'scan-105',
    documentName: 'Insurance_Claim_Batch_19.pdf',
    fileType: 'PDF',
    fileSize: '2.40 MB',
    scanDate: '2026-11-25 11:05',
    piiCount: 7,
    riskScore: 79,
    riskLevel: 'High',
    status: 'Redacted',
    isDemoSample: true,
    sourceText: `CLAIM SUMMARY #IC-9942\nClaimant: Meera Krishnan\nDOB: 19/06/1985\nAadhaar: 6104 3928 7741\nPAN: CKMPR4512Q\nEmail: meera.k@healthvault.in\nPhone: +91 98401 66230\nBank: SBI A/C 30918274615 (IFSC: SBIN0001824)`,
    detections: [
      { id: 'd-105-1', categoryId: 'full_name', value: 'Meera Krishnan', confidence: 98, selected: true },
      { id: 'd-105-2', categoryId: 'dob', value: '19/06/1985', confidence: 96, selected: true },
      { id: 'd-105-3', categoryId: 'aadhaar', value: '6104 3928 7741', confidence: 99, selected: true },
      { id: 'd-105-4', categoryId: 'pan', value: 'CKMPR4512Q', confidence: 99, selected: true },
      { id: 'd-105-5', categoryId: 'email', value: 'meera.k@healthvault.in', confidence: 99, selected: true },
      { id: 'd-105-6', categoryId: 'phone', value: '+91 98401 66230', confidence: 97, selected: true },
      { id: 'd-105-7', categoryId: 'bank_account', value: 'SBI A/C 30918274615 (IFSC: SBIN0001824)', confidence: 98, selected: true },
    ],
  },
  {
    id: 'scan-106',
    documentName: 'Support_Escalation_Ticket_884.txt',
    fileType: 'TXT',
    fileSize: '28 KB',
    scanDate: '2026-11-24 16:33',
    piiCount: 6,
    riskScore: 62,
    riskLevel: 'Medium',
    status: 'Reviewed',
    isDemoSample: true,
    sourceText: SAMPLE_SCAN_PRESETS[2].text,
    detections: [
      { id: 'd-106-1', categoryId: 'full_name', value: 'Rohan Deshmukh', confidence: 97, selected: true },
      { id: 'd-106-2', categoryId: 'email', value: 'rohan.d@fastpost.net', confidence: 99, selected: true },
      { id: 'd-106-3', categoryId: 'phone', value: '+91 99102 33418', confidence: 98, selected: true },
      { id: 'd-106-4', categoryId: 'dob', value: '05/11/1988', confidence: 96, selected: true },
      { id: 'd-106-5', categoryId: 'address', value: '74 Lotus Enclave, Sector 15, Gurugram 122001', confidence: 94, selected: true },
      { id: 'd-106-6', categoryId: 'aadhaar', value: '7391 2048 6615', confidence: 99, selected: true },
    ],
  },
  {
    id: 'scan-107',
    documentName: 'Compliance_Training_Roster.csv',
    fileType: 'CSV',
    fileSize: '195 KB',
    scanDate: '2026-11-23 13:50',
    piiCount: 3,
    riskScore: 29,
    riskLevel: 'Low',
    status: 'Protected',
    isDemoSample: true,
    sourceText: `Compliance Completion Roster\nLead Auditor: Kavita Nair\nContact: kavita.nair@shieldaudit.org\nDesk Phone: +91 80 4120 8890`,
    detections: [
      { id: 'd-107-1', categoryId: 'full_name', value: 'Kavita Nair', confidence: 97, selected: true },
      { id: 'd-107-2', categoryId: 'email', value: 'kavita.nair@shieldaudit.org', confidence: 99, selected: true },
      { id: 'd-107-3', categoryId: 'phone', value: '+91 80 4120 8890', confidence: 94, selected: true },
    ],
  },
  {
    id: 'scan-108',
    documentName: 'Loan_Underwriting_Pack.docx',
    fileType: 'DOCX',
    fileSize: '980 KB',
    scanDate: '2026-11-22 10:12',
    piiCount: 5,
    riskScore: 74,
    riskLevel: 'High',
    status: 'Action Required',
    isDemoSample: true,
    sourceText: `Underwriting File #UW-331\nApplicant: Siddharth Joshi\nPAN: DFRPJ9182K\nAadhaar: 5518 9203 1147\nEmail: siddharth.joshi@capitalgrid.in\nAccount: Axis Bank A/C 919010048271652`,
    detections: [
      { id: 'd-108-1', categoryId: 'full_name', value: 'Siddharth Joshi', confidence: 98, selected: true },
      { id: 'd-108-2', categoryId: 'pan', value: 'DFRPJ9182K', confidence: 99, selected: true },
      { id: 'd-108-3', categoryId: 'aadhaar', value: '5518 9203 1147', confidence: 99, selected: true },
      { id: 'd-108-4', categoryId: 'email', value: 'siddharth.joshi@capitalgrid.in', confidence: 99, selected: true },
      { id: 'd-108-5', categoryId: 'bank_account', value: 'Axis Bank A/C 919010048271652', confidence: 97, selected: true },
    ],
  },
];

export const RISK_TREND_SERIES = [
  { day: 'Nov 21', riskIndex: 42, scans: 18, piiFound: 64 },
  { day: 'Nov 22', riskIndex: 58, scans: 24, piiFound: 92 },
  { day: 'Nov 23', riskIndex: 37, scans: 21, piiFound: 51 },
  { day: 'Nov 24', riskIndex: 49, scans: 29, piiFound: 84 },
  { day: 'Nov 25', riskIndex: 63, scans: 34, piiFound: 118 },
  { day: 'Nov 26', riskIndex: 54, scans: 38, piiFound: 109 },
  { day: 'Nov 27', riskIndex: 46, scans: 41, piiFound: 96 },
];

export const WEEKLY_ACTIVITY_SERIES = [
  { day: 'Mon', documents: 24, redacted: 21, flagged: 3 },
  { day: 'Tue', documents: 31, redacted: 27, flagged: 4 },
  { day: 'Wed', documents: 28, redacted: 25, flagged: 3 },
  { day: 'Thu', documents: 39, redacted: 34, flagged: 5 },
  { day: 'Fri', documents: 44, redacted: 39, flagged: 5 },
  { day: 'Sat', documents: 19, redacted: 18, flagged: 1 },
  { day: 'Sun', documents: 20, redacted: 19, flagged: 1 },
];

export const SECURITY_ACTIVITY_TIMELINE = [
  {
    id: 'act-1',
    title: 'High-risk Aadhaar & PAN cluster flagged',
    detail: 'Q4_Customer_KYC_Onboarding.pdf scored 86/100 risk in demo queue.',
    time: '18 mins ago',
    risk: 'High',
  },
  {
    id: 'act-2',
    title: 'Redacted bundle exported as TXT',
    detail: 'Vendor_NDA_Signed_2026.docx masked 4 PII segments.',
    time: '2 hours ago',
    risk: 'Low',
  },
  {
    id: 'act-3',
    title: 'Payroll CSV batch reviewed',
    detail: '7 sensitive financial & identity attributes isolated.',
    time: 'Yesterday, 14:12',
    risk: 'Medium',
  },
  {
    id: 'act-4',
    title: 'Policy baseline refreshed',
    detail: 'Default redaction placeholders verified for all 8 PII classes.',
    time: 'Nov 25, 09:30',
    risk: 'Low',
  },
];

export const DEFAULT_SETTINGS = {
  theme: 'graphite', // 'graphite' | 'ice'
  profile: {
    name: 'Elena Vance',
    role: 'Lead Privacy Architect (Demo)',
    organization: 'Aegis Trust & Compliance',
    email: 'elena.vance@privacyshield.demo',
  },
  redactionStyle: 'bracketed', // 'bracketed' | 'masked' | 'hashed'
  autoSelectHighRisk: true,
  includeConfidenceBadges: true,
  enabledCategories: PII_CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = true;
    return acc;
  }, {}),
  notifications: {
    highRiskAlerts: true,
    exportConfirmations: true,
    weeklyDigest: false,
  },
};
