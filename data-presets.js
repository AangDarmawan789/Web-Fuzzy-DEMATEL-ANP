/**
 * data-presets.js - Pre-loaded industrial case studies
 * Provides realistic data to showcase the Fuzzy DEMATEL-ANP app.
 */

const DataPresets = [
  {
    id: 'enterprise_architecture',
    name: 'Enterprise Architecture (EA) Activity Prioritization',
    description: 'Based on Afshani (2022) - A Fuzzy DEMATEL-ANP-Based Approach to Prioritize Activities in Enterprise Architecture. This model evaluates core architectural layers and their interdependencies.',
    criteria: [
      { id: 'C1', name: 'Business Architecture Alignment', desc: 'Aligning business strategies, organizational structures, and business processes with corporate goals.' },
      { id: 'C2', name: 'Data Architecture Consistency', desc: 'Standardizing data assets, databases, data flows, and analytical models across business units.' },
      { id: 'C3', name: 'Application Integration Quality', desc: 'Interoperability, API interfaces, and seamless integration between software systems.' },
      { id: 'C4', name: 'Technology & Infrastructure Scalability', desc: 'Cloud capabilities, hardware flexibility, network capability, and system performance.' },
      { id: 'C5', name: 'Security & Governance Compliance', desc: 'Regulatory compliance, firewalls, threat management, access controls, and audits.' }
    ],
    experts: [
      {
        name: 'Chief Enterprise Architect',
        matrix: [
          ['NO', 'VH', 'H',  'L',  'VL'], // C1 influences
          ['H',  'NO', 'VH', 'M',  'L'],  // C2 influences
          ['M',  'H',  'NO', 'VH', 'M'],  // C3 influences
          ['VL', 'M',  'H',  'NO', 'VH'], // C4 influences
          ['VL', 'L',  'M',  'H',  'NO']  // C5 influences
        ]
      },
      {
        name: 'Director of IT Operations',
        matrix: [
          ['NO', 'H',  'H',  'M',  'L'],
          ['M',  'NO', 'H',  'VH', 'M'],
          ['L',  'VH', 'NO', 'H',  'M'],
          ['VL', 'M',  'M',  'NO', 'VH'],
          ['L',  'VL', 'H',  'H',  'NO']
        ]
      }
    ],
    anpPairwisePreset: [
      [1.0, 3.0, 2.0, 4.0, 5.0],
      [0.33, 1.0, 2.0, 3.0, 4.0],
      [0.5, 0.5, 1.0, 2.0, 3.0],
      [0.25, 0.33, 0.5, 1.0, 2.0],
      [0.2, 0.25, 0.33, 0.5, 1.0]
    ]
  },
  {
    id: 'crowd_requirements',
    name: 'Crowd-Based Requirements Engineering (CRE) Critical Factors',
    description: 'Based on modern research investigating key success criteria for crowd-sourced user requirements extraction, filtering, and platform engagement.',
    criteria: [
      { id: 'C1', name: 'Crowd Motivation & Incentives', desc: 'Gamification, financial rewards, reputation points, and user engagement programs.' },
      { id: 'C2', name: 'Feedback Filtering & ML Analysis', desc: 'Natural Language Processing algorithms to clean spam, group duplicates, and rank features.' },
      { id: 'C3', name: 'Platform Usability & UI Accessibility', desc: 'Mobile responsiveness, clean input wizards, accessibility standards, and ease of use.' },
      { id: 'C4', name: 'Requirement Quality Validation', desc: 'Peer rating mechanisms, expert review workflows, and automatic completeness checks.' },
      { id: 'C5', name: 'User Privacy & Trust Assurance', desc: 'GDPR compliance, anonymity options, secure authentication, and transparent terms of service.' }
    ],
    experts: [
      {
        name: 'Product Manager (Crowd platforms)',
        matrix: [
          ['NO', 'H',  'VH', 'M',  'VL'],
          ['VL', 'NO', 'M',  'VH', 'L'],
          ['VH', 'H',  'NO', 'M',  'L'],
          ['M',  'VH', 'M',  'NO', 'H'],
          ['L',  'L',  'VL', 'H',  'NO']
        ]
      },
      {
        name: 'Senior Machine Learning Scientist',
        matrix: [
          ['NO', 'M',  'H',  'L',  'VL'],
          ['VL', 'NO', 'L',  'VH', 'M'],
          ['H',  'M',  'NO', 'M',  'VL'],
          ['L',  'VH', 'M',  'NO', 'H'],
          ['M',  'H',  'L',  'H',  'NO']
        ]
      }
    ],
    anpPairwisePreset: [
      [1.0, 2.0, 4.0, 3.0, 5.0],
      [0.5, 1.0, 3.0, 2.0, 4.0],
      [0.25, 0.33, 1.0, 0.5, 2.0],
      [0.33, 0.5, 2.0, 1.0, 3.0],
      [0.2, 0.25, 0.5, 0.33, 1.0]
    ]
  }
];

// Expose to browser global scope
if (typeof window !== 'undefined') {
  window.DataPresets = DataPresets;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataPresets;
}
