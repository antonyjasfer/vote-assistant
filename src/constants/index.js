/**
 * @fileoverview Central constants for the VOTE Election Process Education Assistant.
 * Contains all magic numbers, configuration values, election data, quiz questions,
 * checklist items, and supported languages. No hardcoded values should exist
 * outside this file.
 *
 * @module constants
 * @author VOTE Team
 * @version 1.0.0
 */

// =============================================================================
// APPLICATION CONFIGURATION
// =============================================================================

/** @constant {number} Maximum characters allowed in AI Guide input */
export const MAX_INPUT_LENGTH = 500;

/** @constant {number} Minimum delay between AI requests in milliseconds */
export const RATE_LIMIT_MS = 2000;

/** @constant {number} Maximum number of chat messages to retain in history */
export const MAX_CHAT_HISTORY = 50;

/** @constant {number} Seconds allowed per quiz question */
export const QUIZ_TIMER_SECONDS = 15;

/** @constant {number} Total number of election phases */
export const TOTAL_PHASES = 7;

/** @constant {number} Animation duration for UI transitions in milliseconds */
export const ANIMATION_DURATION_MS = 300;

/** @constant {number} Debounce delay for search inputs in milliseconds */
export const DEBOUNCE_MS = 300;

/** @constant {number} Minimum voting age in India */
export const MIN_VOTING_AGE = 18;

/** @constant {string} Default locale for the application */
export const DEFAULT_LOCALE = 'en';

/** @constant {number} Minimum color contrast ratio (WCAG AA) */
export const MIN_CONTRAST_RATIO = 4.5;

// =============================================================================
// ELECTION TYPES
// =============================================================================

/**
 * @typedef {'LOK_SABHA'|'VIDHAN_SABHA'|'PANCHAYAT'|'MUNICIPAL'} ElectionType
 */

/** @constant {Object<string, string>} Supported election types */
export const ELECTION_TYPES = {
  LOK_SABHA: 'LOK_SABHA',
  VIDHAN_SABHA: 'VIDHAN_SABHA',
  PANCHAYAT: 'PANCHAYAT',
  MUNICIPAL: 'MUNICIPAL',
};

/** @constant {Object<string, string>} Human-readable election type labels */
export const ELECTION_TYPE_LABELS = {
  [ELECTION_TYPES.LOK_SABHA]: 'Lok Sabha (General Election)',
  [ELECTION_TYPES.VIDHAN_SABHA]: 'Vidhan Sabha (State Assembly)',
  [ELECTION_TYPES.PANCHAYAT]: 'Panchayat (Local Body)',
  [ELECTION_TYPES.MUNICIPAL]: 'Municipal Corporation',
};

// =============================================================================
// ELECTION PHASES
// =============================================================================

/**
 * @typedef {'PRE_ELECTION'|'VOTER_REGISTRATION'|'CAMPAIGN_PERIOD'|'POLLING_DAY'|'COUNTING'|'RESULTS'|'POST_ELECTION'} PhaseId
 */

/**
 * @typedef {Object} ElectionPhase
 * @property {string} id - Unique phase identifier
 * @property {number} index - Zero-based phase order
 * @property {string} name - Display name
 * @property {string} shortName - Abbreviated name for timeline
 * @property {string} icon - Emoji icon
 * @property {string} description - Detailed phase description
 * @property {string} duration - Typical duration string
 * @property {string[]} keyActivities - List of key activities in this phase
 * @property {string[]} documents - Required documents
 * @property {string[]} requirements - Steps/requirements for voters
 * @property {string} eciRole - What ECI does during this phase
 * @property {Object} timeline - Start/end timing details
 */

/** @constant {ElectionPhase[]} Complete election phase definitions */
export const PHASES = [
  {
    id: 'PRE_ELECTION',
    index: 0,
    name: 'Pre-Election Preparation',
    shortName: 'Preparation',
    icon: '📋',
    description: 'The Election Commission of India (ECI) announces the election schedule, defines constituency boundaries through delimitation, and sets the stage for democratic participation. Political parties begin internal preparations.',
    duration: '30–60 days before polling',
    keyActivities: [
      'Election schedule announcement by ECI',
      'Delimitation of constituencies',
      'Appointment of Returning Officers',
      'Setting up polling infrastructure',
      'Training of election officials',
      'Distribution of voter information slips',
    ],
    documents: [],
    requirements: [
      'Stay informed about election announcements',
      'Check if your constituency boundaries have changed',
      'Verify your name on the electoral roll',
    ],
    eciRole: 'ECI announces election dates, appoints officials, and begins logistical preparations across all constituencies.',
    timeline: { weeksBeforePolling: 8, typicalDays: 45 },
  },
  {
    id: 'VOTER_REGISTRATION',
    index: 1,
    name: 'Voter Registration',
    shortName: 'Registration',
    icon: '📝',
    description: 'Citizens ensure they are enrolled in the electoral roll. New voters can register using Form 6, while existing voters can update details using Form 8. This is your foundation for participating in democracy.',
    duration: '45–90 days before polling',
    keyActivities: [
      'Electoral roll revision and publication',
      'New voter registration (Form 6)',
      'Corrections to existing entries (Form 8)',
      'Objections to inclusions (Form 7)',
      'EPIC (Voter ID) card issuance',
      'Special revision drives for new voters',
      'Online registration via voters.eci.gov.in',
    ],
    documents: [
      'Aadhaar Card',
      'Proof of age (birth certificate, 10th marksheet)',
      'Proof of address (utility bill, rent agreement, bank passbook)',
      'Two recent passport-size photographs',
      'Filled Form 6 (for new registration)',
    ],
    requirements: [
      'Must be an Indian citizen',
      'Must be 18 years or older on qualifying date (January 1)',
      'Must be a resident of the constituency',
      'Must not be disqualified under any law',
      'Visit voters.eci.gov.in or nearest Electoral Registration Office',
    ],
    eciRole: 'ECI conducts door-to-door surveys, processes registration applications, publishes draft and final electoral rolls.',
    timeline: { weeksBeforePolling: 12, typicalDays: 60 },
  },
  {
    id: 'CAMPAIGN_PERIOD',
    index: 2,
    name: 'Campaign Period',
    shortName: 'Campaign',
    icon: '📢',
    description: 'Political parties and candidates campaign for votes. The Model Code of Conduct (MCC) comes into effect from the date of announcement, ensuring fair and ethical campaigning.',
    duration: '14–30 days',
    keyActivities: [
      'Filing of nominations by candidates',
      'Scrutiny of nomination papers',
      'Withdrawal of candidature (last date)',
      'Model Code of Conduct enforcement',
      'Election rallies and public meetings',
      'Door-to-door canvassing',
      'TV debates and media campaigns',
      'Distribution of manifestos',
      'Campaign expenditure monitoring',
      'Campaign silence period (48 hours before polling)',
    ],
    documents: [
      'Candidate nomination papers',
      'Affidavit of assets and criminal cases',
      'Security deposit receipt',
    ],
    requirements: [
      'Research candidates and their manifestos',
      'Attend public meetings if possible',
      'Verify claims through fact-checking sources',
      'Understand the Model Code of Conduct',
      'Report any MCC violations to ECI',
    ],
    eciRole: 'ECI enforces MCC, monitors campaign expenditure, ensures level playing field, deploys flying squads and surveillance teams.',
    timeline: { weeksBeforePolling: 4, typicalDays: 21 },
  },
  {
    id: 'POLLING_DAY',
    index: 3,
    name: 'Polling Day',
    shortName: 'Polling',
    icon: '🗳️',
    description: 'The day citizens exercise their fundamental right to vote. Polling typically runs from 7:00 AM to 6:00 PM. Every voter uses an Electronic Voting Machine (EVM) and verifies their vote on the VVPAT slip.',
    duration: '1 day (may be multi-phase)',
    keyActivities: [
      'Polling stations open at 7:00 AM',
      'Voter identity verification at entry',
      'Indelible ink mark on left index finger',
      'Voting on Electronic Voting Machine (EVM)',
      'Vote verification on VVPAT slip (7 seconds)',
      'Polling ends at 6:00 PM',
      'Sealing of EVMs and VVPAT units',
      'Transportation to strong rooms under security',
      'Voter turnout recording and reporting',
    ],
    documents: [
      'Voter ID (EPIC) card',
      'OR any of 12 alternative photo IDs accepted by ECI',
      'Aadhaar Card',
      'Passport',
      'Driving License',
      'PAN Card',
      'Service ID (government employees)',
      'Student ID with photo (issued by university)',
    ],
    requirements: [
      'Locate your polling station (check voters.eci.gov.in)',
      'Carry valid photo ID proof',
      'Reach polling station before 6:00 PM',
      'Stand in queue — you cannot be denied if in queue by 6 PM',
      'Follow instructions of the Presiding Officer',
      'Press the button next to your candidate on the EVM',
      'Verify your vote on the VVPAT slip',
      'Get indelible ink mark on your finger',
    ],
    eciRole: 'ECI deploys 10M+ officials, security forces, micro-observers. Manages EVM logistics, webcasting of polling, and ensures free & fair elections.',
    timeline: { weeksBeforePolling: 0, typicalDays: 1 },
  },
  {
    id: 'COUNTING',
    index: 4,
    name: 'Vote Counting',
    shortName: 'Counting',
    icon: '🔢',
    description: 'Votes are counted under strict security and transparency protocols. Postal ballots are counted first, followed by EVM votes round by round. VVPAT verification of randomly selected booths ensures accuracy.',
    duration: '1–2 days',
    keyActivities: [
      'Strong rooms opened under observer supervision',
      'Postal ballot counting begins first',
      'EVM counting begins at 8:00 AM',
      'Round-by-round counting with trend updates',
      'VVPAT verification of 5 randomly selected booths per constituency',
      'Counting agents from each party observe the process',
      'Results declared constituency by constituency',
      'Any candidate can demand recount if margin is narrow',
    ],
    documents: [],
    requirements: [
      'Follow live results on ECI website (results.eci.gov.in)',
      'Understand the counting process and why it takes time',
      'Watch accredited media for authentic updates',
      'Be aware of exit poll restrictions until counting begins',
    ],
    eciRole: 'ECI supervises counting at 1000+ counting centers, ensures VVPAT audit, and declares official results.',
    timeline: { weeksAfterPolling: 0, typicalDays: 2 },
  },
  {
    id: 'RESULTS',
    index: 5,
    name: 'Results Declaration',
    shortName: 'Results',
    icon: '🏆',
    description: 'The Election Commission officially declares results constituency by constituency. The party or alliance with majority seats (272+ in Lok Sabha) is invited to form the government.',
    duration: '1–3 days after counting',
    keyActivities: [
      'Official result declaration by Returning Officers',
      'Winning candidates receive certificate of election',
      'Party-wise seat tally compiled',
      'Government formation process begins',
      'President invites majority party/alliance to form government',
      'Election petitions can be filed (within 45 days)',
    ],
    documents: [],
    requirements: [
      'Check official results on results.eci.gov.in',
      'Understand the difference between leads and final results',
      'Know that 272 seats = majority in Lok Sabha (out of 543)',
      'Accept the democratic mandate with grace',
    ],
    eciRole: 'ECI publishes official gazette notifications, issues certificates of election, and completes legal formalities.',
    timeline: { weeksAfterPolling: 1, typicalDays: 3 },
  },
  {
    id: 'POST_ELECTION',
    index: 6,
    name: 'Post-Election Process',
    shortName: 'Post-Election',
    icon: '🏛️',
    description: 'The newly elected government takes office. The Prime Minister and Council of Ministers are sworn in. The new Lok Sabha convenes for its first session. Democracy continues through governance.',
    duration: 'Ongoing (5-year term)',
    keyActivities: [
      'Oath-taking ceremony of PM and Council of Ministers',
      'First session of new Lok Sabha',
      'Speaker election',
      'President\'s address to joint session',
      'Government policy presentation',
      'Opposition leader designation',
      'Constituency development work begins',
      'Citizens hold representatives accountable',
    ],
    documents: [],
    requirements: [
      'Know your elected representative',
      'Participate in constituency development meetings',
      'Use RTI (Right to Information) to track government work',
      'Engage with local governance structures',
      'Stay informed about policy decisions',
      'Prepare for the next election cycle',
    ],
    eciRole: 'ECI preserves election records, analyzes turnout data, implements reforms, and prepares for by-elections if needed.',
    timeline: { weeksAfterPolling: 2, typicalDays: 1825 },
  },
];

// =============================================================================
// VOTER READINESS CHECKLIST
// =============================================================================

/**
 * @typedef {Object} ChecklistItem
 * @property {string} id - Unique identifier
 * @property {string} label - Display text
 * @property {string} description - Detailed explanation
 * @property {string} category - Grouping category
 * @property {string} link - Helpful URL
 * @property {boolean} completed - Completion status
 */

/** @constant {ChecklistItem[]} Complete voter readiness checklist */
export const CHECKLIST_ITEMS = [
  {
    id: 'check_enrollment',
    label: 'Check voter enrollment status',
    description: 'Verify your name appears on the electoral roll for your constituency.',
    category: 'Registration',
    link: 'https://voters.eci.gov.in',
    completed: false,
  },
  {
    id: 'apply_epic',
    label: 'Apply for Voter ID (EPIC) card',
    description: 'If not registered, fill Form 6 online or at your nearest Electoral Registration Office.',
    category: 'Registration',
    link: 'https://voters.eci.gov.in',
    completed: false,
  },
  {
    id: 'update_details',
    label: 'Update personal details if changed',
    description: 'Use Form 8 to correct name, address, photo, or other details on your voter ID.',
    category: 'Registration',
    link: 'https://voters.eci.gov.in',
    completed: false,
  },
  {
    id: 'aadhaar_ready',
    label: 'Keep Aadhaar card ready',
    description: 'Aadhaar is accepted as valid photo ID at polling stations. Keep it handy.',
    category: 'Documents',
    link: 'https://uidai.gov.in',
    completed: false,
  },
  {
    id: 'voter_id_received',
    label: 'Receive Voter ID (EPIC) card',
    description: 'Ensure you have received your physical or digital EPIC card with correct details.',
    category: 'Documents',
    link: 'https://voters.eci.gov.in',
    completed: false,
  },
  {
    id: 'address_proof',
    label: 'Arrange address proof',
    description: 'Keep a utility bill, rent agreement, or bank passbook as backup address proof.',
    category: 'Documents',
    link: '',
    completed: false,
  },
  {
    id: 'know_constituency',
    label: 'Know your constituency',
    description: 'Find out which Lok Sabha and Vidhan Sabha constituency you belong to.',
    category: 'Research',
    link: 'https://eci.gov.in',
    completed: false,
  },
  {
    id: 'read_manifesto',
    label: 'Read candidate/party manifestos',
    description: 'Compare policies and promises of different parties contesting in your constituency.',
    category: 'Research',
    link: '',
    completed: false,
  },
  {
    id: 'find_polling_station',
    label: 'Find your polling station',
    description: 'Locate your assigned polling booth using the ECI search tool or Google Maps.',
    category: 'Research',
    link: 'https://voters.eci.gov.in',
    completed: false,
  },
  {
    id: 'know_polling_hours',
    label: 'Know polling hours (7 AM – 6 PM)',
    description: 'Polling typically runs from 7:00 AM to 6:00 PM. Arrive early to avoid long queues.',
    category: 'Polling Day',
    link: '',
    completed: false,
  },
  {
    id: 'plan_route',
    label: 'Plan your route to the polling station',
    description: 'Use Google Maps to plan your travel. Account for traffic and parking.',
    category: 'Polling Day',
    link: '',
    completed: false,
  },
  {
    id: 'know_evm_process',
    label: 'Understand EVM/VVPAT voting process',
    description: 'Learn how to use the Electronic Voting Machine and verify your vote on VVPAT.',
    category: 'Polling Day',
    link: 'https://eci.gov.in/evm',
    completed: false,
  },
];

/** @constant {string[]} Unique checklist categories in display order */
export const CHECKLIST_CATEGORIES = ['Registration', 'Documents', 'Research', 'Polling Day'];

// =============================================================================
// QUIZ QUESTIONS
// =============================================================================

/**
 * @typedef {Object} QuizQuestion
 * @property {string} id - Unique question identifier
 * @property {string} question - The question text
 * @property {string[]} options - Four answer choices
 * @property {number} correctAnswer - Zero-based index of correct option
 * @property {string} explanation - Explanation shown after answering
 * @property {string} phase - Related election phase
 * @property {string} difficulty - 'easy' | 'medium' | 'hard'
 */

/** @constant {QuizQuestion[]} Complete quiz question bank */
export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: 'What is the minimum age to vote in Indian elections?',
    options: ['16 years', '18 years', '21 years', '25 years'],
    correctAnswer: 1,
    explanation: 'Article 326 of the Indian Constitution sets the minimum voting age at 18 years. This was reduced from 21 years by the 61st Amendment Act, 1988.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'easy',
  },
  {
    id: 'q2',
    question: 'What does EVM stand for?',
    options: ['Electronic Vote Manager', 'Electronic Voting Machine', 'Election Verification Module', 'Electoral Vote Mechanism'],
    correctAnswer: 1,
    explanation: 'EVM stands for Electronic Voting Machine. India pioneered the use of EVMs for all elections, starting fully from 2004.',
    phase: 'POLLING_DAY',
    difficulty: 'easy',
  },
  {
    id: 'q3',
    question: 'What does VVPAT stand for?',
    options: ['Voter Verified Paper Audit Trail', 'Vote Validation and Processing Terminal', 'Voter Verification and Print Tracker', 'Visual Vote Audit Protocol'],
    correctAnswer: 0,
    explanation: 'VVPAT (Voter Verified Paper Audit Trail) prints a slip showing the candidate\'s name and symbol, visible for 7 seconds, allowing voters to verify their vote.',
    phase: 'POLLING_DAY',
    difficulty: 'easy',
  },
  {
    id: 'q4',
    question: 'How many seats are in the Lok Sabha?',
    options: ['435', '500', '543', '552'],
    correctAnswer: 2,
    explanation: 'The Lok Sabha has 543 elected seats. 272 seats constitute a simple majority needed to form the government.',
    phase: 'RESULTS',
    difficulty: 'easy',
  },
  {
    id: 'q5',
    question: 'What is the Model Code of Conduct (MCC)?',
    options: [
      'A law passed by Parliament for elections',
      'Guidelines for parties and candidates during elections',
      'The procedure for counting votes',
      'Rules for voter registration',
    ],
    correctAnswer: 1,
    explanation: 'The MCC is a set of guidelines issued by ECI for political parties and candidates. It comes into effect from the date of election announcement and remains until results are declared.',
    phase: 'CAMPAIGN_PERIOD',
    difficulty: 'medium',
  },
  {
    id: 'q6',
    question: 'Which form is used for new voter registration?',
    options: ['Form 1', 'Form 6', 'Form 8', 'Form 10'],
    correctAnswer: 1,
    explanation: 'Form 6 is the application form for inclusion of name in the electoral roll. Form 8 is for corrections, and Form 7 is for objections.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'medium',
  },
  {
    id: 'q7',
    question: 'What is EPIC?',
    options: [
      'Election Process Information Card',
      'Electoral Photo Identity Card',
      'Electronic Polling Identity Certificate',
      'Election Participation and Identity Card',
    ],
    correctAnswer: 1,
    explanation: 'EPIC (Electoral Photo Identity Card) is the official voter ID card issued by ECI. It contains the voter\'s photo, name, and constituency details.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'medium',
  },
  {
    id: 'q8',
    question: 'Which body conducts elections in India?',
    options: [
      'Supreme Court of India',
      'Ministry of Home Affairs',
      'Election Commission of India',
      'National Election Board',
    ],
    correctAnswer: 2,
    explanation: 'The Election Commission of India (ECI), established under Article 324 of the Constitution, is an autonomous constitutional authority responsible for conducting all elections.',
    phase: 'PRE_ELECTION',
    difficulty: 'easy',
  },
  {
    id: 'q9',
    question: 'How many phases can a Lok Sabha election have?',
    options: ['1 phase only', 'Up to 3 phases', 'Up to 7 phases', 'Up to 10 phases'],
    correctAnswer: 2,
    explanation: 'Lok Sabha elections can be conducted in up to 7 phases across different states, as decided by ECI based on security and logistical requirements. The 2024 election had 7 phases.',
    phase: 'POLLING_DAY',
    difficulty: 'medium',
  },
  {
    id: 'q10',
    question: 'What is the NOTA option on the EVM?',
    options: [
      'Not On The Agenda',
      'None Of The Above',
      'No Objection To Announcement',
      'National Option for Tally Audit',
    ],
    correctAnswer: 1,
    explanation: 'NOTA (None Of The Above) allows voters to reject all candidates. It was introduced by the Supreme Court in 2013. However, even if NOTA gets the most votes, the candidate with the most valid votes wins.',
    phase: 'POLLING_DAY',
    difficulty: 'medium',
  },
  {
    id: 'q11',
    question: 'What happens during the "campaign silence" period?',
    options: [
      'All TV channels stop broadcasting',
      'No campaigning allowed 48 hours before polling',
      'Candidates must fast for 24 hours',
      'Voters must stay at home',
    ],
    correctAnswer: 1,
    explanation: 'Campaign silence prohibits all election campaigning 48 hours before polling day ends. This gives voters time for undisturbed reflection before casting their vote.',
    phase: 'CAMPAIGN_PERIOD',
    difficulty: 'medium',
  },
  {
    id: 'q12',
    question: 'How many VVPAT machines are randomly verified per constituency?',
    options: ['1', '3', '5', '10'],
    correctAnswer: 2,
    explanation: 'The Supreme Court mandated verification of VVPAT slips from 5 randomly selected polling booths per constituency to ensure the integrity of the electronic voting process.',
    phase: 'COUNTING',
    difficulty: 'hard',
  },
  {
    id: 'q13',
    question: 'What is delimitation in the context of elections?',
    options: [
      'Setting election dates',
      'Drawing constituency boundaries based on population',
      'Counting of votes',
      'Selecting candidates',
    ],
    correctAnswer: 1,
    explanation: 'Delimitation is the process of redrawing constituency boundaries to ensure roughly equal population in each constituency, done by the Delimitation Commission after each Census.',
    phase: 'PRE_ELECTION',
    difficulty: 'hard',
  },
  {
    id: 'q14',
    question: 'What is the qualifying date for voter age eligibility?',
    options: ['Date of election', 'January 1 of the revision year', 'April 1 of any year', 'Date of application'],
    correctAnswer: 1,
    explanation: 'A person must be 18 years of age as on January 1 of the year in which the electoral roll is being revised. This means if you turn 18 on January 2, you must wait for the next revision.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'hard',
  },
  {
    id: 'q15',
    question: 'How many seats are needed for a majority in Lok Sabha?',
    options: ['250', '272', '300', '364'],
    correctAnswer: 1,
    explanation: '272 seats (out of 543) constitute a simple majority in the Lok Sabha. The party or alliance reaching this number is invited by the President to form the government.',
    phase: 'RESULTS',
    difficulty: 'easy',
  },
  {
    id: 'q16',
    question: 'Who appoints the Chief Election Commissioner of India?',
    options: ['Parliament', 'Prime Minister', 'President of India', 'Supreme Court'],
    correctAnswer: 2,
    explanation: 'The Chief Election Commissioner and other Election Commissioners are appointed by the President of India, as per Article 324 of the Constitution.',
    phase: 'PRE_ELECTION',
    difficulty: 'hard',
  },
  {
    id: 'q17',
    question: 'What is the security deposit for a Lok Sabha candidate (General)?',
    options: ['₹10,000', '₹25,000', '₹50,000', '₹1,00,000'],
    correctAnswer: 1,
    explanation: 'General category candidates must deposit ₹25,000. SC/ST candidates deposit ₹12,500. The deposit is forfeited if the candidate fails to secure 1/6th of valid votes.',
    phase: 'CAMPAIGN_PERIOD',
    difficulty: 'hard',
  },
  {
    id: 'q18',
    question: 'Which ink is used to mark the voter\'s finger?',
    options: ['Blue ink', 'Red ink', 'Indelible ink (silver nitrate)', 'Black ink'],
    correctAnswer: 2,
    explanation: 'Indelible ink containing silver nitrate is applied to the voter\'s left index finger. It is manufactured exclusively by Mysore Paints and Varnish Ltd. and takes about 4 weeks to fade completely.',
    phase: 'POLLING_DAY',
    difficulty: 'medium',
  },
  {
    id: 'q19',
    question: 'Can a voter be turned away if they are in the queue at 6:00 PM?',
    options: [
      'Yes, polling closes strictly at 6 PM',
      'No, all voters in queue by 6 PM must be allowed to vote',
      'Only if the queue has more than 100 people',
      'It depends on the Returning Officer\'s decision',
    ],
    correctAnswer: 1,
    explanation: 'Under election law, every voter who is in the queue at the official closing time (usually 6:00 PM) has the right to vote. Polling cannot be closed until the last person in queue has voted.',
    phase: 'POLLING_DAY',
    difficulty: 'medium',
  },
  {
    id: 'q20',
    question: 'What happens to EVM results if there is a discrepancy with VVPAT slips?',
    options: [
      'EVM result is always final',
      'VVPAT count is taken as final',
      'A recount is ordered',
      'The election is cancelled in that booth',
    ],
    correctAnswer: 1,
    explanation: 'If there is a discrepancy between EVM tabulation and VVPAT paper count, the VVPAT paper count is considered the final and authoritative result, as it represents the voter-verified record.',
    phase: 'COUNTING',
    difficulty: 'hard',
  },
  {
    id: 'q21',
    question: 'In which year was the voting age reduced from 21 to 18 in India?',
    options: ['1980', '1984', '1988', '1991'],
    correctAnswer: 2,
    explanation: 'The 61st Amendment Act of 1988 reduced the voting age from 21 to 18 years, significantly expanding the electorate and empowering youth participation in democracy.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'hard',
  },
  {
    id: 'q22',
    question: 'What is Form 7 used for in elections?',
    options: [
      'New voter registration',
      'Objection to inclusion of a name in electoral roll',
      'Correction of voter details',
      'Nomination of a candidate',
    ],
    correctAnswer: 1,
    explanation: 'Form 7 is used to file an objection against the inclusion of a name in the electoral roll, typically when the person is deceased, shifted, or duplicate entry.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'hard',
  },
  {
    id: 'q23',
    question: 'What is the role of a Presiding Officer at a polling station?',
    options: [
      'Campaign for a candidate',
      'Manage and supervise the polling process',
      'Count the votes',
      'Announce the results',
    ],
    correctAnswer: 1,
    explanation: 'The Presiding Officer is in charge of a polling station. They manage the polling process, ensure voter identity verification, maintain order, and seal the EVMs after polling ends.',
    phase: 'POLLING_DAY',
    difficulty: 'medium',
  },
  {
    id: 'q24',
    question: 'How long is the term of the Lok Sabha?',
    options: ['3 years', '4 years', '5 years', '6 years'],
    correctAnswer: 2,
    explanation: 'The Lok Sabha has a term of 5 years from the date of its first sitting. However, it can be dissolved earlier by the President on the advice of the Prime Minister.',
    phase: 'POST_ELECTION',
    difficulty: 'easy',
  },
  {
    id: 'q25',
    question: 'Can NRIs (Non-Resident Indians) vote in Indian elections?',
    options: [
      'No, only residents can vote',
      'Yes, they can vote at Indian embassies',
      'Yes, they can vote in person at their registered constituency',
      'Yes, through postal ballot',
    ],
    correctAnswer: 2,
    explanation: 'Since 2011, NRIs can register as overseas voters and vote in person at their registered constituency in India. Postal ballot facility for NRIs has been approved but is pending implementation.',
    phase: 'VOTER_REGISTRATION',
    difficulty: 'hard',
  },
  {
    id: 'q26',
    question: 'Which article of the Indian Constitution establishes the Election Commission?',
    options: ['Article 280', 'Article 312', 'Article 324', 'Article 356'],
    correctAnswer: 2,
    explanation: 'Article 324 of the Indian Constitution vests the superintendence, direction, and control of all elections in the Election Commission of India.',
    phase: 'PRE_ELECTION',
    difficulty: 'hard',
  },
  {
    id: 'q27',
    question: 'What is the purpose of the indelible ink mark?',
    options: [
      'To decorate the voter\'s finger',
      'To prevent a person from voting more than once',
      'To identify political party supporters',
      'For medical purposes',
    ],
    correctAnswer: 1,
    explanation: 'Indelible ink is applied to prevent double voting. It stains the skin for about 4 weeks and cannot be easily removed, ensuring each voter casts only one vote.',
    phase: 'POLLING_DAY',
    difficulty: 'easy',
  },
  {
    id: 'q28',
    question: 'Who can file an election petition challenging results?',
    options: [
      'Only the losing candidate',
      'Any voter or candidate from the constituency',
      'Only registered political parties',
      'Only the Election Commission',
    ],
    correctAnswer: 1,
    explanation: 'Any candidate or elector (voter) from the constituency can file an election petition in the High Court within 45 days of the result declaration, challenging it on grounds of corrupt practices or illegality.',
    phase: 'RESULTS',
    difficulty: 'hard',
  },
  {
    id: 'q29',
    question: 'What is a by-election?',
    options: [
      'An election held every 2 years',
      'Election to fill a vacancy caused during the term',
      'An election for the upper house only',
      'A preliminary election before the main election',
    ],
    correctAnswer: 1,
    explanation: 'A by-election is held to fill a seat that becomes vacant mid-term due to death, resignation, or disqualification of the sitting member. It follows the same process as a general election.',
    phase: 'POST_ELECTION',
    difficulty: 'medium',
  },
  {
    id: 'q30',
    question: 'What is RTI and how does it relate to elections?',
    options: [
      'Real Time Information — live vote tracking',
      'Right To Information — citizens can ask government for information',
      'Return To India — NRI voting program',
      'Rapid Tabulation Initiative — fast counting method',
    ],
    correctAnswer: 1,
    explanation: 'RTI (Right to Information Act, 2005) empowers citizens to seek information from public authorities. Post-election, RTI can be used to track the elected representative\'s work, expenditure, and constituency development.',
    phase: 'POST_ELECTION',
    difficulty: 'medium',
  },
  {
    id: 'q31',
    question: 'What should you do if someone has already cast your vote (impersonation)?',
    options: [
      'Go home — you cannot vote now',
      'Request a Tender Ballot under Section 49A',
      'Cast your vote on a second EVM',
      'File a complaint and come back next day',
    ],
    correctAnswer: 1,
    explanation: 'Under Section 49A (Conduct of Elections Rules), if your vote was already cast by an impersonator, you can request a Tender Ballot Paper by filling Form 49AA. The Presiding Officer verifies your identity and issues a special paper ballot. You should also file an FIR for voter impersonation.',
    phase: 'POLLING_DAY',
    difficulty: 'hard',
  },
  {
    id: 'q32',
    question: 'What is cVIGIL?',
    options: [
      'A voting machine brand',
      'ECI\'s mobile app for reporting election violations',
      'A voter registration portal',
      'A counting software used by ECI',
    ],
    correctAnswer: 1,
    explanation: 'cVIGIL (Citizen Vigilance) is ECI\'s mobile app that allows citizens to report Model Code of Conduct violations, voter bribery, intimidation, or booth irregularities with photos/videos. Reports are geotagged and actioned within 100 minutes.',
    phase: 'CAMPAIGN_PERIOD',
    difficulty: 'medium',
  },
  {
    id: 'q33',
    question: 'What is the purpose of Form 49AA in elections?',
    options: [
      'Application for voter ID card',
      'Nomination form for candidates',
      'Declaration by elector whose vote was already cast (impersonation)',
      'Application for postal ballot',
    ],
    correctAnswer: 2,
    explanation: 'Form 49AA is a declaration signed by an elector whose vote has already been cast by someone else (impersonation). After filling this form and identity verification, the Presiding Officer issues a Tender Ballot Paper to the genuine voter.',
    phase: 'POLLING_DAY',
    difficulty: 'hard',
  },
];

// =============================================================================
// SUPPORTED LANGUAGES
// =============================================================================

/**
 * @typedef {Object} LanguageOption
 * @property {string} code - ISO language code
 * @property {string} name - Language name in English
 * @property {string} nativeName - Language name in native script
 * @property {string} dir - Text direction ('ltr' or 'rtl')
 */

/** @constant {LanguageOption[]} Supported application languages */
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
];

// =============================================================================
// ELECTION STATISTICS (SIMULATED)
// =============================================================================

/** @constant {Object} Simulated election statistics for display */
export const ELECTION_STATS = {
  totalRegisteredVoters: 968000000,
  totalConstituencies: 543,
  totalPollingStations: 1035918,
  totalEVMs: 5500000,
  averageTurnout2024: 65.79,
  totalStates: 28,
  totalUTs: 8,
  electionStaff: 15000000,
  securityPersonnel: 3500000,
};

// =============================================================================
// GEMINI AI CONFIGURATION
// =============================================================================

/** @constant {string} System prompt template for Gemini AI */
export const GEMINI_SYSTEM_PROMPT = `You are VOTE AI Guide, an expert on the Indian democratic election process.
You are helpful, neutral, non-partisan, and educational.

CURRENT CONTEXT:
- Election Type: {electionType}
- Current Phase: {currentPhase} ({phaseIndex}/{totalPhases})
- Current Step: {currentStepName}
- Voter Readiness: {voterReadiness}%
- Checklist Items Pending: {pendingItems}

RULES:
1. Answer in simple, easy-to-understand language
2. NEVER endorse any political party, candidate, or ideology
3. Always cite ECI (Election Commission of India) as the authority
4. If the question is about the current phase, provide specific, actionable steps
5. For voter registration, guide to voters.eci.gov.in
6. Keep answers under 200 words unless the user asks for detail
7. Use bullet points for steps and requirements
8. If unsure, recommend visiting the nearest ECI office or calling 1950
9. Be encouraging about democratic participation
10. Use respectful, inclusive language
11. If asked about impersonation or proxied votes, explain Section 49A procedure and Tender Ballot process in detail
12. If asked about violations, guide to cVIGIL app and ECI helpline 1950
13. If asked about legal provisions, cite relevant sections of Representation of People Act 1951 and Conduct of Elections Rules 1961`;

/** @constant {Object<string, string[]>} Mock response keywords for offline mode */
export const MOCK_RESPONSE_KEYWORDS = {
  proxiedVote: ['proxy', 'proxied', 'impersonat', 'section 49', '49a', '49aa', 'someone voted', 'already cast', 'already voted', 'stolen vote', 'bogus', 'tender ballot', 'tender vote'],
  registration: ['register', 'enroll', 'form 6', 'epic', 'voter id', 'voter card', 'sign up', 'enrollment'],
  documents: ['document', 'aadhaar', 'id proof', 'identity', 'papers', 'passport', 'pan card'],
  polling: ['polling', 'vote', 'evm', 'vvpat', 'booth', 'station', 'cast', 'ballot'],
  counting: ['counting', 'count', 'result', 'tally', 'winner', 'majority'],
  general: ['election', 'eci', 'commission', 'democracy', 'candidate', 'party'],
  rights: ['right', 'nota', 'complaint', 'grievance', 'violation'],
};

/** @constant {Object<string, string>} Mock responses for offline mode */
export const MOCK_RESPONSES = {
  proxiedVote: '⚠️ **Your Vote Was Already Cast? Here\'s What To Do (Section 49A):**\n\nIf you arrive at the polling booth and discover someone has **impersonated you** and already cast your vote, **do NOT panic**. Indian election law protects you.\n\n**Step-by-Step under Section 49A (Conduct of Elections Rules, 1961):**\n\n1. **Inform the Presiding Officer** immediately that your vote was already cast by someone else\n2. The Presiding Officer will **verify your identity** using your Voter ID / approved photo ID\n3. You will be asked to fill **Form 49AA** (Declaration by Elector)\n4. You will then be issued a **Tender Ballot Paper** (a special paper ballot)\n5. Mark your vote on the Tender Ballot in a **separate sealed envelope**\n6. The Presiding Officer records this in the **Tendered Votes List**\n\n**Important Notes:**\n- Your Tender Ballot is preserved separately and **counted only if challenged** during recount\n- The impersonator\'s EVM vote remains in the machine\n- **File an FIR** at the nearest police station for voter impersonation (criminal offense under Section 171D IPC)\n- Report on the **cVIGIL App** or call **1950**\n\n📞 *ECI Helpline: 1950 | Complaint App: cVIGIL*',
  registration: '📝 **Voter Registration Guide:**\n\n1. Visit **voters.eci.gov.in**\n2. Click "New Voter Registration"\n3. Fill **Form 6** with your details\n4. Upload passport-size photo & documents\n5. Submit and note your reference number\n\n**Requirements:**\n- Must be 18+ (as of Jan 1 of the revision year)\n- Indian citizen\n- Resident of the constituency\n\n**Documents needed:** Aadhaar, age proof, address proof, photo\n\n💡 *You can also visit your nearest Electoral Registration Office for in-person registration.*',
  documents: '📄 **Valid ID Proofs for Voting:**\n\n1. Voter ID (EPIC) Card\n2. Aadhaar Card\n3. Passport\n4. Driving License\n5. PAN Card\n6. Service ID (Govt employees)\n7. Student ID (university-issued with photo)\n8. Bank/Post Office passbook with photo\n\n**For Registration (Form 6):**\n- Proof of age (birth certificate / 10th marksheet)\n- Proof of address (utility bill / rent agreement)\n- Two passport-size photographs\n\n💡 *Any one of the 12 ECI-approved photo IDs is sufficient for voting.*',
  polling: '🗳️ **Polling Day Steps:**\n\n1. **Arrive** at your assigned polling station (7 AM - 6 PM)\n2. **Queue** in the designated line\n3. **Show** your voter ID / approved photo ID\n4. **Receive** indelible ink mark on your left index finger\n5. **Enter** the voting compartment\n6. **Press** the button next to your chosen candidate on the EVM\n7. **Verify** your vote on the VVPAT slip (visible for 7 seconds)\n8. **Exit** the polling booth\n\n⚠️ *If you\'re in the queue at 6:00 PM, you WILL be allowed to vote. You cannot be turned away.*\n\n📞 *For issues, call ECI helpline: 1950*',
  counting: '🔢 **Vote Counting Process:**\n\n1. Strong rooms opened under observer supervision\n2. **Postal ballots** counted first\n3. **EVM counting** starts at 8:00 AM\n4. Counting happens **round by round**\n5. **VVPAT verification** of 5 random booths per constituency\n6. Results declared **constituency by constituency**\n\n📊 *Majority in Lok Sabha = 272 seats (out of 543)*\n\n🏆 *The party/alliance with majority is invited to form the government.*\n\n💡 *Follow live results at results.eci.gov.in*',
  general: '🇮🇳 **Indian Election Process Overview:**\n\nThe Election Commission of India (ECI) conducts elections through 7 phases:\n\n1. 📋 **Pre-Election** — Schedule announcement\n2. 📝 **Registration** — Voter enrollment\n3. 📢 **Campaign** — Model Code of Conduct\n4. 🗳️ **Polling Day** — Vote using EVM + VVPAT\n5. 🔢 **Counting** — Round-by-round tallying\n6. 🏆 **Results** — Winner declaration\n7. 🏛️ **Post-Election** — Government formation\n\n💡 *Navigate through each phase using the timeline above to learn more!*\n\n📞 *ECI Helpline: 1950 | Website: eci.gov.in*',
  rights: '⚖️ **Your Electoral Rights:**\n\n1. **Right to vote** — Every citizen 18+ has the right to vote\n2. **Right to secrecy** — Your vote is secret; no one can ask\n3. **NOTA** — You can reject all candidates\n4. **Right to queue** — If in queue at closing, you must be allowed to vote\n5. **Right to complain** — Report violations to ECI\n6. **Right to information** — Use RTI to track your representative\n\n**Report violations:**\n- cVIGIL App (ECI\'s complaint app)\n- Call 1950\n- Visit eci.gov.in\n\n⚠️ *Voter bribery, intimidation, and booth-capturing are criminal offenses.*',
  default: '🗳️ **Welcome to VOTE AI Guide!**\n\nI can help you with:\n- 📝 How to register as a voter\n- 📄 What documents you need\n- 🗳️ How voting works on polling day\n- 🔢 How votes are counted\n- ⚖️ Your rights as a voter\n\n*Ask me any question about the Indian election process!*\n\n💡 *Tip: Navigate the timeline above to explore each phase step by step.*',
};

// =============================================================================
// ANALYTICS EVENT NAMES
// =============================================================================

/** @constant {Object<string, string>} Firebase/GA4 analytics event names */
export const ANALYTICS_EVENTS = {
  PAGE_VIEW: 'page_view',
  PHASE_VIEWED: 'phase_viewed',
  PHASE_ADVANCED: 'phase_advanced',
  CHECKLIST_TOGGLED: 'checklist_item_toggled',
  QUIZ_STARTED: 'quiz_started',
  QUIZ_ANSWERED: 'quiz_answered',
  QUIZ_COMPLETED: 'quiz_completed',
  AI_QUESTION_ASKED: 'ai_question_asked',
  AI_RESPONSE_RECEIVED: 'ai_response_received',
  LANGUAGE_CHANGED: 'language_changed',
  CALENDAR_REMINDER_ADDED: 'calendar_reminder_added',
  MAP_VIEWED: 'map_viewed',
  TIMELINE_NAVIGATED: 'timeline_navigated',
  ERROR_OCCURRED: 'error_occurred',
  APP_LOADED: 'app_loaded',
};

// =============================================================================
// FIREBASE REMOTE CONFIG DEFAULTS
// =============================================================================

/** @constant {Object<string, *>} Default values for Firebase Remote Config */
export const REMOTE_CONFIG_DEFAULTS = {
  enable_quiz: true,
  enable_ai_guide: true,
  enable_calendar: true,
  enable_maps: true,
  ai_temperature: 0.7,
  ai_max_tokens: 512,
  max_chat_history: 50,
  default_language: 'en',
  show_celebration_animation: true,
  quiz_timer_enabled: true,
  quiz_timer_seconds: 15,
};

// =============================================================================
// UI CONSTANTS
// =============================================================================

/** @constant {Object} UI sizing and breakpoint constants */
export const UI = {
  MOBILE_BREAKPOINT: 768,
  TABLET_BREAKPOINT: 1024,
  MAX_CONTENT_WIDTH: 1200,
  SIDEBAR_WIDTH: 380,
  HEADER_HEIGHT: 64,
  FOOTER_HEIGHT: 80,
  TOUCH_TARGET_SIZE: 44,
};
