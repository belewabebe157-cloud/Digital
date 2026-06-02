// ══════════════════════════════════════════════════════ DATA STORE
const LS = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e) { return null; } },
  set: (k,v) => localStorage.setItem(k, JSON.stringify(v)),
  remove: k => localStorage.removeItem(k),
};

// ── SEED DATA
const SEED = {
  members: [
    {id:'m1',code:'LV-2024-00001',name_en:'Abebe Girma',name_am:'አበበ ጊርማ',phone:'+251911234567',email:'abebe@email.com',dob:'1988-03-15',gender:'MALE',occupation:'Merchant',status:'ACTIVE',credit_score:82.5,branch:'Bishoftu',kyc:'APPROVED',referral:'REF001',joined:'2024-01-10',contributions_paid:8,contributions_due:0},
    {id:'m2',code:'LV-2024-00002',name_en:'Tigist Haile',name_am:'ትጊስት ሃይሌ',phone:'+251922345678',email:'tigist@email.com',dob:'1992-07-22',gender:'FEMALE',occupation:'Civil Servant',status:'ACTIVE',credit_score:91.0,branch:'Bishoftu',kyc:'APPROVED',referral:'REF002',joined:'2024-01-12',contributions_paid:8,contributions_due:0},
    {id:'m3',code:'LV-2024-00003',name_en:'Bekele Tadesse',name_am:'በቀለ ታደሰ',phone:'+251933456789',email:'bekele@email.com',dob:'1985-11-08',gender:'MALE',occupation:'Teacher',status:'ACTIVE',credit_score:74.0,branch:'Dessie',kyc:'APPROVED',referral:'REF003',joined:'2024-01-14',contributions_paid:7,contributions_due:1},
    {id:'m4',code:'LV-2024-00004',name_en:'Selamawit Negash',name_am:'ሰላማዊት ነጋሽ',phone:'+251944567890',email:'selam@email.com',dob:'1995-04-30',gender:'FEMALE',occupation:'Nurse',status:'PENDING_KYC',credit_score:0,branch:'Bishoftu',kyc:'UNDER_REVIEW',referral:'REF004',joined:'2024-02-01',contributions_paid:0,contributions_due:0},
    {id:'m5',code:'LV-2024-00005',name_en:'Yonas Mekonnen',name_am:'ዮናስ መኮንን',phone:'+251955678901',email:'yonas@email.com',dob:'1990-09-17',gender:'MALE',occupation:'Engineer',status:'ACTIVE',credit_score:88.5,branch:'Bishoftu',kyc:'APPROVED',referral:'REF005',joined:'2024-01-20',contributions_paid:8,contributions_due:0},
    {id:'m6',code:'LV-2024-00006',name_en:'Meron Alemu',name_am:'ሜሮን አለሙ',phone:'+251966789012',email:'meron@email.com',dob:'1993-12-05',gender:'FEMALE',occupation:'Entrepreneur',status:'SUSPENDED',credit_score:55.0,branch:'Dessie',kyc:'APPROVED',referral:'REF006',joined:'2024-01-25',contributions_paid:5,contributions_due:2},
    {id:'m7',code:'LV-2024-00007',name_en:'Girma Wolde',name_am:'ጊርማ ወልደ',phone:'+251977890123',email:'girma@email.com',dob:'1987-06-12',gender:'MALE',occupation:'Doctor',status:'ACTIVE',credit_score:95.0,branch:'Bishoftu',kyc:'APPROVED',referral:'REF007',joined:'2024-01-08',contributions_paid:8,contributions_due:0},
    {id:'m8',code:'LV-2024-00008',name_en:'Hana Teklu',name_am:'ሃና ቴክሉ',phone:'+251988901234',email:'hana@email.com',dob:'1996-02-28',gender:'FEMALE',occupation:'Accountant',status:'PENDING_KYC',credit_score:0,branch:'Bishoftu',kyc:'KYC_REJECTED',referral:'REF008',joined:'2024-02-05',contributions_paid:0,contributions_due:0},
  ],
  equbs: [
    {id:'e1',code:'EQ-2024-001',name:'Bishoftu Premium Weekly',type:'WEEKLY',status:'ACTIVE',cycle_days:7,min_contribution:2000,max_members:20,total_cycles:20,current_cycle:8,start_date:'2024-01-15',members_enrolled:18,pool_balance:36000,next_draw:'2024-03-15',draw_method:'RANDOM_LOTTERY',bidding_enabled:false,branch:'Bishoftu',manager:'Equb Manager',collection_rate:96,penalty_rate:1.0,slot_number:12},
    {id:'e2',code:'EQ-2024-002',name:'Dessie Monthly Corporate',type:'MONTHLY',status:'ACTIVE',cycle_days:30,min_contribution:5000,max_members:15,total_cycles:15,current_cycle:3,start_date:'2024-01-01',members_enrolled:15,pool_balance:75000,next_draw:'2024-04-01',draw_method:'BIDDING',bidding_enabled:true,branch:'Dessie',manager:'Equb Manager',collection_rate:100,penalty_rate:1.0,slot_number:5},
    {id:'e3',code:'EQ-2024-003',name:'Executive Savings Circle',type:'MONTHLY',status:'OPEN_FOR_ENROLLMENT',cycle_days:30,min_contribution:10000,max_members:10,total_cycles:10,current_cycle:0,start_date:'2024-04-01',members_enrolled:7,pool_balance:0,next_draw:null,draw_method:'RANDOM_LOTTERY',bidding_enabled:false,branch:'Bishoftu',manager:'Equb Manager',collection_rate:0,penalty_rate:0.5,slot_number:3},
    {id:'e4',code:'EQ-2023-008',name:'Traders Weekly Group',type:'WEEKLY',status:'COMPLETED',cycle_days:7,min_contribution:1500,max_members:12,total_cycles:12,current_cycle:12,start_date:'2023-06-01',members_enrolled:12,pool_balance:0,next_draw:null,draw_method:'RANDOM_LOTTERY',bidding_enabled:false,branch:'Bishoftu',manager:'Equb Manager',collection_rate:99,penalty_rate:1.0,slot_number:8},
  ],
  transactions: [
    {id:'t1',member:'Abebe Girma',equb:'Bishoftu Premium Weekly',amount:2000,type:'CONTRIBUTION',status:'COMPLETED',date:'2024-03-08',channel:'Bank of Abyssinia',ref:'BOA-2024-38291',cycle:8},
    {id:'t2',member:'Tigist Haile',equb:'Bishoftu Premium Weekly',amount:2000,type:'CONTRIBUTION',status:'COMPLETED',date:'2024-03-08',channel:'Telebirr',ref:'TLB-2024-19283',cycle:8},
    {id:'t3',member:'Bekele Tadesse',equb:'Bishoftu Premium Weekly',amount:2000,type:'CONTRIBUTION',status:'PENDING',date:null,channel:null,ref:null,cycle:8},
    {id:'t4',member:'Yonas Mekonnen',equb:'Dessie Monthly Corporate',amount:5000,type:'CONTRIBUTION',status:'COMPLETED',date:'2024-03-01',channel:'Bank of Abyssinia',ref:'BOA-2024-37100',cycle:3},
    {id:'t5',member:'Girma Wolde',equb:'Bishoftu Premium Weekly',amount:36000,type:'PAYOUT',status:'COMPLETED',date:'2024-03-09',channel:'Bank Transfer',ref:'DSB-2024-00441',cycle:8},
    {id:'t6',member:'Meron Alemu',equb:'Bishops Weekly Premium',amount:200,type:'PENALTY',status:'COMPLETED',date:'2024-02-20',channel:'Auto-deducted',ref:'PNL-2024-00012',cycle:7},
    {id:'t7',member:'Tigist Haile',equb:'Dessie Monthly Corporate',amount:5000,type:'CONTRIBUTION',status:'COMPLETED',date:'2024-03-01',channel:'CBE Birr',ref:'CBE-2024-55129',cycle:3},
    {id:'t8',member:'Hana Teklu',equb:null,amount:500,type:'REGISTRATION_FEE',status:'PENDING',date:null,channel:null,ref:null,cycle:null},
  ],
  draws: [
    {id:'d1',equb:'Bishoftu Premium Weekly',cycle:8,status:'COMPLETED',date:'2024-03-09',winner:'Girma Wolde',amount:36000,method:'RANDOM_LOTTERY',witnesses:12,seed:'a7f3c8e1b2d9...'},
    {id:'d2',equb:'Dessie Monthly Corporate',cycle:3,status:'SCHEDULED',date:'2024-04-01',winner:null,amount:75000,method:'BIDDING',witnesses:0,seed:null},
    {id:'d3',equb:'Bishoftu Premium Weekly',cycle:7,status:'COMPLETED',date:'2024-03-02',winner:'Tigist Haile',amount:34000,method:'RANDOM_LOTTERY',witnesses:14,seed:'9b2a5d7c3f8e...'},
    {id:'d4',equb:'Bishoftu Premium Weekly',cycle:9,status:'UPCOMING',date:'2024-03-22',winner:null,amount:36000,method:'RANDOM_LOTTERY',witnesses:0,seed:null},
  ],
  bids: [
    {id:'b1',draw:'d2',member:'Yonas Mekonnen',discount_pct:8.5,amount:4572.5,status:'SUBMITTED',timestamp:'2024-03-28 10:22'},
    {id:'b2',draw:'d2',member:'Tigist Haile',discount_pct:12.0,amount:4400,status:'SUBMITTED',timestamp:'2024-03-28 11:05'},
    {id:'b3',draw:'d2',member:'Abebe Girma',discount_pct:6.0,amount:4700,status:'SUBMITTED',timestamp:'2024-03-28 12:30'},
    {id:'b4',draw:'d2',member:'Bekele Tadesse',discount_pct:15.5,amount:4225,status:'SUBMITTED',timestamp:'2024-03-28 14:00'},
  ],
  kyc_queue: [
    {id:'k1',member:'Selamawit Negash',submitted:'2024-02-01',status:'UNDER_REVIEW',doc_id:'Kebele ID',doc_address:'Utility Bill',doc_bank:'BoA Statement',risk:'LOW'},
    {id:'k2',member:'Hana Teklu',submitted:'2024-02-05',status:'REQUIRES_INFO',doc_id:'Passport',doc_address:'Bank Statement',doc_bank:'BoA Statement',risk:'MEDIUM'},
    {id:'k3',member:'Dawit Tsegay',submitted:'2024-02-08',status:'UNDER_REVIEW',doc_id:'Fayda ID',doc_address:'Utility Bill',doc_bank:'BoA Letter',risk:'LOW'},
  ],
  notifications: [
    {id:'n1',type:'payment',title:'Contribution Received',text:'Abebe Girma paid ETB 2,000 for Bishoftu Weekly Cycle 8',time:'5 min ago',read:false,icon:'💳'},
    {id:'n2',type:'draw',title:'Draw Scheduled',text:'Dessie Monthly Corporate Draw — Cycle 3 set for April 1, 2024',time:'2 hours ago',read:false,icon:'🎯'},
    {id:'n3',type:'kyc',title:'KYC Review Pending',text:'Selamawit Negash is awaiting KYC approval (2 days)',time:'2 days ago',read:false,icon:'🔍'},
    {id:'n4',type:'system',title:'Reconciliation Complete',text:'Daily reconciliation: 47 transactions matched, 0 exceptions',time:'Today 02:15',read:true,icon:'✅'},
    {id:'n5',type:'payment',title:'Late Payment Alert',text:'Bekele Tadesse — Cycle 8 contribution overdue by 2 days. Penalty applied.',time:'Yesterday',read:true,icon:'⚠️'},
    {id:'n6',type:'system',title:'Platform Uptime',text:'System uptime: 99.97% this month. All services operational.',time:'2 days ago',read:true,icon:'🟢'},
    {id:'n7',type:'announcement',title:'March Draw Schedule',text:'All active equbs: draws published for March 2026.',time:'1 day ago',read:false,icon:'📢'},
  ],
  audit_logs: [
    {id:'a1',actor:'Dawit Bekele',role:'SUPER_ADMIN',action:'EQUB_CREATED',entity:'Equb',detail:'Created Equb EQ-2024-003 Executive Savings Circle',type:'write',time:'2024-03-10 09:15'},
    {id:'a2',actor:'Compliance Officer',role:'COMPLIANCE_OFFICER',action:'KYC_APPROVED',entity:'Member',detail:'Approved KYC for member LV-2024-00005 Yonas Mekonnen',type:'exec',time:'2024-03-09 14:20'},
    {id:'a3',actor:'Finance Officer',role:'ACCOUNTANT',action:'DISBURSEMENT_APPROVED',entity:'Transaction',detail:'Approved payout ETB 36,000 to Girma Wolde — Draw d1',type:'write',time:'2024-03-09 16:45'},
    {id:'a4',actor:'System',role:'SYSTEM',action:'DRAW_EXECUTED',entity:'Draw',detail:'Cryptographic draw executed — Cycle 8, Winner: Girma Wolde',type:'exec',time:'2024-03-09 15:00'},
    {id:'a5',actor:'Equb Manager',role:'EQUB_MANAGER',action:'REMINDER_SENT',entity:'Notification',detail:'Payment reminders sent to 3 pending members for Cycle 8',type:'write',time:'2024-03-07 09:00'},
    {id:'a6',actor:'Finance Officer',role:'ACCOUNTANT',action:'RECONCILIATION_RUN',entity:'Report',detail:'Daily reconciliation completed: 47/47 matched, 0 exceptions',time:'2024-03-09 02:15',type:'exec'},
    {id:'a7',actor:'Dawit Bekele',role:'SUPER_ADMIN',action:'MEMBER_SUSPENDED',entity:'Member',detail:'Suspended member LV-2024-00006 Meron Alemu — 2 overdue cycles',time:'2024-03-08 11:30',type:'write'},
  ],
  support_tickets: [
    {id:'tkt1',member:'Bekele Tadesse',code:'LV-2024-00003',subject:'Payment not reflecting',priority:'HIGH',status:'OPEN',created:'2024-03-10',category:'PAYMENT'},
    {id:'tkt2',member:'Hana Teklu',code:'LV-2024-00008',subject:'KYC resubmission help',priority:'MEDIUM',status:'OPEN',created:'2024-03-09',category:'KYC'},
    {id:'tkt3',member:'Abebe Girma',code:'LV-2024-00001',subject:'Draw session access',priority:'LOW',status:'IN_PROGRESS',created:'2024-03-08',category:'DRAW'},
    {id:'tkt4',member:'Meron Alemu',code:'LV-2024-00006',subject:'Account suspension appeal',priority:'HIGH',status:'OPEN',created:'2024-03-07',category:'ACCOUNT'},
  ],
};
