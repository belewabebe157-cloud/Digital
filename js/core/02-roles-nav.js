// ══════════════════════════════════════════════════════ ROLE CONFIG (Source of Truth §5)
const ROLES = {
  SUPER_ADMIN:       {label:'Super Administrator',avatar:'SA',user:'Dawit Bekele',emoji:'👑',color:'#1B3A6B',branch:null},
  SYSTEM_ADMIN:      {label:'System Administrator',avatar:'SY',user:'System Admin',emoji:'⚙️',color:'#374151',branch:null},
  BRANCH_ADMIN:      {label:'Branch Administrator',avatar:'BA',user:'Hanna Bekele',emoji:'🏢',color:'#0369A1',branch:'Bishoftu'},
  EQUB_MANAGER:      {label:'Equb Manager',avatar:'EM',user:'Lemlem Tadesse',emoji:'⚡',color:'#0D7377',branch:'Bishoftu',assignedEqubIds:['e1','e3','e4']},
  ACCOUNTANT:        {label:'Finance Officer',avatar:'FO',user:'Mulugeta Haile',emoji:'💰',color:'#059669',branch:null},
  COMPLIANCE_OFFICER:{label:'Compliance Officer',avatar:'CO',user:'Sara Mekonnen',emoji:'🔍',color:'#7C3AED',branch:null},
  AUDITOR:           {label:'Auditor',avatar:'AU',user:'Tesfaye Alemu',emoji:'📋',color:'#B45309',branch:null},
  CSO:               {label:'Customer Service',avatar:'CS',user:'Rahel Girma',emoji:'🎧',color:'#0369A1',branch:null},
  MEMBER:            {label:'Member',avatar:'AB',user:'Abebe Girma',emoji:'🙋',color:'#DC2626',branch:'Bishoftu',memberId:'m1'},
  GUEST:             {label:'Guest',avatar:'GU',user:'Visitor',emoji:'👋',color:'#64748B',branch:null},
};

const NAV_CONFIG = {
  SUPER_ADMIN: [
    {section:'Overview', items:[{id:'dashboard',label:'System Dashboard',icon:'grid'}]},
    {section:'Platform Management', items:[
      {id:'equbs',label:'Equb Groups',icon:'layers'},
      {id:'members',label:'Members',icon:'users'},
      {id:'kyc',label:'KYC Review',icon:'shield'},
      {id:'referrals',label:'Referrals',icon:'trending'},
    ]},
    {section:'Financial', items:[
      {id:'finance',label:'Finance & Ledger',icon:'dollar'},
      {id:'transactions',label:'Transactions',icon:'activity'},
      {id:'reconciliation',label:'Reconciliation',icon:'refresh'},
      {id:'penalties',label:'Penalties',icon:'file-text'},
      {id:'disbursements',label:'Disbursements',icon:'dollar'},
    ]},
    {section:'Operations', items:[
      {id:'draws',label:'Draw Events',icon:'target'},
      {id:'video',label:'Video Sessions',icon:'video'},
      {id:'bidding',label:'Bidding (Seleme)',icon:'trending'},
    ]},
    {section:'Payments', items:[
      {id:'payment_gateways',label:'Payment Gateway Config',icon:'dollar'},
      {id:'integrations',label:'Integrations',icon:'settings'},
    ]},
    {section:'Identity & Access', items:[
      {id:'access_control',label:'Roles & Permissions',icon:'shield'},
      {id:'users_roles',label:'User Assignment',icon:'users'},
      {id:'active_sessions',label:'Active Sessions',icon:'activity'},
      {id:'mfa_policy',label:'MFA Policy',icon:'shield'},
    ]},
    {section:'Governance', items:[
      {id:'reports',label:'Operational Reports',icon:'bar-chart'},
      {id:'executive_analytics',label:'Executive Analytics',icon:'trending'},
      {id:'audit',label:'Audit Logs',icon:'file-text'},
      {id:'aml_monitoring',label:'AML Monitoring',icon:'shield'},
      {id:'notifications',label:'Notifications',icon:'bell',badge:3},
    ]},
    {section:'Admin & Operations', items:[
      {id:'branches',label:'Branch Management',icon:'layers'},
      {id:'announcements',label:'Announcements',icon:'bell'},
      {id:'bulk_operations',label:'Bulk Operations',icon:'file-text'},
      {id:'credit_score',label:'Credit Score',icon:'trending'},
    ]},
    {section:'Account', items:[
      {id:'profile',label:'My Profile',icon:'user'},
      {id:'settings',label:'System Settings',icon:'settings'},
      {id:'platform_config',label:'System Configuration',icon:'settings'},
    ]},
  ],
  SYSTEM_ADMIN: [
    {section:'Overview', items:[{id:'dashboard',label:'System Dashboard',icon:'grid'}]},
    {section:'Infrastructure', items:[
      {id:'platform_config',label:'System Configuration',icon:'settings'},
      {id:'integrations',label:'Integrations',icon:'settings'},
      {id:'infra_health',label:'Infrastructure Health',icon:'activity'},
      {id:'database_backup',label:'Database & Backup',icon:'file-text'},
      {id:'security_settings',label:'Security Settings',icon:'shield'},
    ]},
    {section:'Payments', items:[
      {id:'payment_gateways',label:'Payment Gateway Config',icon:'dollar'},
    ]},
    {section:'Identity & Access', items:[
      {id:'access_control',label:'Roles & Permissions',icon:'shield'},
      {id:'users_roles',label:'User Assignment',icon:'users'},
      {id:'active_sessions',label:'Active Sessions',icon:'activity'},
      {id:'mfa_policy',label:'MFA Policy',icon:'shield'},
    ]},
    {section:'Operations', items:[
      {id:'equbs',label:'Equb Groups',icon:'layers'},
      {id:'members',label:'User Management',icon:'users'},
      {id:'audit',label:'Audit Logs',icon:'file-text'},
      {id:'reports',label:'System Reports',icon:'bar-chart'},
      {id:'notifications',label:'Alerts',icon:'bell',badge:2},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  BRANCH_ADMIN: [
    {section:'Overview', items:[{id:'dashboard',label:'Branch Dashboard',icon:'grid'}]},
    {section:'Branch Operations', items:[
      {id:'members',label:'Members',icon:'users'},
      {id:'equbs',label:'Equb Groups',icon:'layers'},
      {id:'kyc',label:'KYC Review',icon:'shield'},
      {id:'referrals',label:'Referrals',icon:'trending'},
    ]},
    {section:'Financial', items:[
      {id:'finance',label:'Finance & Ledger',icon:'dollar'},
      {id:'transactions',label:'Transactions',icon:'activity'},
      {id:'penalties',label:'Penalties',icon:'file-text'},
      {id:'reports',label:'Branch Reports',icon:'bar-chart'},
    ]},
    {section:'Admin', items:[
      {id:'active_sessions',label:'Active Sessions',icon:'activity'},
      {id:'announcements',label:'Announcements',icon:'bell'},
      {id:'bulk_operations',label:'Bulk Operations',icon:'file-text'},
      {id:'credit_score',label:'Credit Score',icon:'trending'},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  EQUB_MANAGER: [
    {section:'Overview', items:[{id:'dashboard',label:'Dashboard',icon:'grid'}]},
    {section:'My Groups', items:[
      {id:'equbs',label:'Equb Groups',icon:'layers'},
      {id:'members',label:'Members',icon:'users'},
    ]},
    {section:'Operations', items:[
      {id:'transactions',label:'Contributions',icon:'activity'},
      {id:'draws',label:'Draw Events',icon:'target'},
      {id:'video',label:'Video Sessions',icon:'video'},
      {id:'bidding',label:'Bidding (Seleme)',icon:'trending'},
    ]},
    {section:'Communications', items:[
      {id:'notifications',label:'Notifications',icon:'bell',badge:2},
      {id:'announcements',label:'Announcements',icon:'bell'},
      {id:'reports',label:'Reports',icon:'bar-chart'},
      {id:'credit_score',label:'Credit Score',icon:'trending'},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  ACCOUNTANT: [
    {section:'Overview', items:[{id:'dashboard',label:'Finance Dashboard',icon:'grid'}]},
    {section:'Financial', items:[
      {id:'finance',label:'Finance & Ledger',icon:'dollar'},
      {id:'transactions',label:'Transactions',icon:'activity'},
      {id:'reconciliation',label:'Reconciliation',icon:'refresh'},
      {id:'penalties',label:'Penalties',icon:'file-text'},
      {id:'disbursements',label:'Disbursements',icon:'dollar'},
    ]},
    {section:'Payments', items:[{id:'integrations',label:'Integrations',icon:'settings'}]},
    {section:'Governance', items:[
      {id:'reports',label:'Financial Reports',icon:'bar-chart'},
      {id:'notifications',label:'Notifications',icon:'bell',badge:1},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  COMPLIANCE_OFFICER: [
    {section:'Overview', items:[{id:'dashboard',label:'Compliance Dashboard',icon:'grid'}]},
    {section:'Compliance', items:[
      {id:'kyc',label:'KYC Review Queue',icon:'shield'},
      {id:'members',label:'Members',icon:'users'},
      {id:'draws',label:'Draw History',icon:'target'},
      {id:'audit',label:'Audit Logs',icon:'file-text'},
      {id:'aml_monitoring',label:'AML Monitoring',icon:'shield'},
    ]},
    {section:'Monitoring', items:[
      {id:'transactions',label:'Transaction Monitor',icon:'activity'},
      {id:'reports',label:'Compliance Reports',icon:'bar-chart'},
      {id:'notifications',label:'Alerts',icon:'bell',badge:3},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  AUDITOR: [
    {section:'Read-Only Access', items:[
      {id:'dashboard',label:'Overview',icon:'grid'},
      {id:'audit',label:'Audit Logs',icon:'file-text'},
      {id:'finance',label:'Financial Records',icon:'dollar'},
      {id:'transactions',label:'Transactions',icon:'activity'},
      {id:'draws',label:'Draw Records',icon:'target'},
      {id:'kyc',label:'KYC Records',icon:'shield'},
      {id:'reports',label:'Reports',icon:'bar-chart'},
      {id:'credit_score',label:'Credit Score',icon:'trending'},
      {id:'infra_health',label:'Infrastructure Health',icon:'activity'},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  CSO: [
    {section:'Overview', items:[{id:'dashboard',label:'Support Dashboard',icon:'grid'}]},
    {section:'Member Services', items:[
      {id:'members',label:'Members',icon:'users'},
      {id:'support',label:'Support Tickets',icon:'file-text',badge:4},
    ]},
    {section:'Communications', items:[
      {id:'notifications',label:'Notifications',icon:'bell',badge:2},
      {id:'announcements',label:'Announcements',icon:'bell'},
    ]},
    {section:'Account', items:[{id:'profile',label:'My Profile',icon:'user'}]},
  ],
  MEMBER: [
    {section:'My Account', items:[
      {id:'dashboard',label:'My Dashboard',icon:'grid'},
      {id:'my_equbs',label:'My Equb Groups',icon:'layers'},
      {id:'my_contributions',label:'Contributions',icon:'activity'},
      {id:'my_credit',label:'Credit Score',icon:'trending'},
    ]},
    {section:'Participation', items:[
      {id:'draws',label:'Draw Schedule',icon:'target'},
      {id:'video',label:'Draw Sessions',icon:'video'},
      {id:'bidding',label:'Submit Bid (Seleme)',icon:'target'},
      {id:'payment_gateways',label:'Make Payment',icon:'dollar'},
    ]},
    {section:'Account', items:[
      {id:'notifications',label:'Notifications',icon:'bell',badge:2},
      {id:'mfa_policy',label:'Security (MFA)',icon:'shield'},
      {id:'profile',label:'My Profile',icon:'user'},
    ]},
  ],
  GUEST: [
    {section:'Public', items:[{id:'guest_home',label:'Home',icon:'grid'}]},
    {section:'Account', items:[{id:'profile',label:'About',icon:'user'}]},
  ],
};
