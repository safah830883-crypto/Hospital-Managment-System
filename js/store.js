/* ==========================================================================
   MedCare HMS — LocalStorage Data Store & Seed Data
   ========================================================================== */

window.Store = (function () {
  const STORAGE_KEY = 'medcare_hms_v1';

  function isoOffset(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function createSeedData() {
    const departments = [
      {
        id: 'DEPT-CAR',
        name: 'Cardiology',
        code: 'CAR',
        floor: '3rd Floor, East Wing',
        phone: '+1 (555) 201-3100',
        totalBeds: 30,
        occupiedBeds: 18,
        headDoctorId: 'DOC-1001',
        icon: 'heart',
        gradient: 'linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%)',
        description: 'Comprehensive heart and vascular care including ECG diagnostics, interventional cardiology, and cardiac rehabilitation.'
      },
      {
        id: 'DEPT-PED',
        name: 'Pediatrics',
        code: 'PED',
        floor: '2nd Floor, North Wing',
        phone: '+1 (555) 201-2200',
        totalBeds: 25,
        occupiedBeds: 12,
        headDoctorId: 'DOC-1002',
        icon: 'baby',
        gradient: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)',
        description: 'Dedicated medical care for infants, children, and adolescents covering immunizations, growth monitoring, and acute illness.'
      },
      {
        id: 'DEPT-NEU',
        name: 'Neurology',
        code: 'NEU',
        floor: '4th Floor, East Wing',
        phone: '+1 (555) 201-4100',
        totalBeds: 22,
        occupiedBeds: 13,
        headDoctorId: 'DOC-1003',
        icon: 'brain',
        gradient: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
        description: 'Specialized diagnosis and treatment of brain, spine, and nervous system disorders including stroke care and epilepsy.'
      },
      {
        id: 'DEPT-EMR',
        name: 'Emergency',
        code: 'EMR',
        floor: 'Ground Floor, Main Entrance',
        phone: '+1 (555) 201-9110',
        totalBeds: 28,
        occupiedBeds: 19,
        headDoctorId: 'DOC-1004',
        icon: 'ambulance',
        gradient: 'linear-gradient(135deg, #0369A1 0%, #0284C7 100%)',
        description: '24/7 rapid-response trauma center and urgent care unit equipped with resuscitation bays and emergency imaging.'
      },
      {
        id: 'DEPT-GEN',
        name: 'General Medicine',
        code: 'GEN',
        floor: '1st Floor, West Wing',
        phone: '+1 (555) 201-1100',
        totalBeds: 35,
        occupiedBeds: 17,
        headDoctorId: 'DOC-1005',
        icon: 'stethoscope',
        gradient: 'linear-gradient(135deg, #0EA5E9 0%, #38BDF8 100%)',
        description: 'Primary adult internal medicine focusing on preventive care, chronic disease management, and diagnostic consultations.'
      }
    ];

    const doctors = [
      {
        id: 'DOC-1001',
        name: 'Dr. Omar Hassan',
        specialization: 'Interventional Cardiology',
        department: 'Cardiology',
        phone: '+1 (555) 310-4412',
        email: 'o.hassan@medcare.hms',
        experience: 14,
        fee: 220,
        status: 'Available',
        schedule: 'Mon - Fri, 08:30 - 16:30',
        room: 'Suite 304',
        license: 'MD-CAR-88412',
        bio: 'Senior cardiologist specializing in coronary diagnostics, preventive cardiology, and hypertension management.'
      },
      {
        id: 'DOC-1002',
        name: 'Dr. Amina Yusuf',
        specialization: 'Pediatric Medicine',
        department: 'Pediatrics',
        phone: '+1 (555) 310-4425',
        email: 'a.yusuf@medcare.hms',
        experience: 11,
        fee: 150,
        status: 'Available',
        schedule: 'Mon - Sat, 09:00 - 15:30',
        room: 'Suite 210',
        license: 'MD-PED-74219',
        bio: 'Board-certified pediatrician passionate about early childhood nutrition, respiratory care, and immunizations.'
      },
      {
        id: 'DOC-1003',
        name: 'Dr. Daniel Carter',
        specialization: 'Clinical Neurology',
        department: 'Neurology',
        phone: '+1 (555) 310-4438',
        email: 'd.carter@medcare.hms',
        experience: 16,
        fee: 260,
        status: 'In Consultation',
        schedule: 'Tue - Sat, 08:00 - 16:00',
        room: 'Suite 412',
        license: 'MD-NEU-63091',
        bio: 'Lead neurologist focusing on migraine therapeutics, stroke recovery protocols, and neuroimaging diagnostics.'
      },
      {
        id: 'DOC-1004',
        name: 'Dr. Sofia Martinez',
        specialization: 'Emergency & Trauma',
        department: 'Emergency',
        phone: '+1 (555) 310-4450',
        email: 's.martinez@medcare.hms',
        experience: 9,
        fee: 200,
        status: 'Available',
        schedule: '24/7 Rotating Shift A',
        room: 'ER Bay 1',
        license: 'MD-EMR-91204',
        bio: 'Emergency medicine physician trained in acute trauma stabilization, critical care triage, and cardiac life support.'
      },
      {
        id: 'DOC-1005',
        name: 'Dr. Michael Chen',
        specialization: 'Internal Medicine',
        department: 'General Medicine',
        phone: '+1 (555) 310-4461',
        email: 'm.chen@medcare.hms',
        experience: 12,
        fee: 130,
        status: 'Available',
        schedule: 'Mon - Fri, 09:00 - 17:00',
        room: 'Suite 108',
        license: 'MD-GEN-55182',
        bio: 'Primary care specialist focusing on diabetes management, annual health screenings, and multidisciplinary care.'
      },
      {
        id: 'DOC-1006',
        name: 'Dr. Layla Ibrahim',
        specialization: 'Pediatric Cardiology',
        department: 'Cardiology',
        phone: '+1 (555) 310-4473',
        email: 'l.ibrahim@medcare.hms',
        experience: 8,
        fee: 210,
        status: 'On Leave',
        schedule: 'Mon - Thu, 10:00 - 18:00',
        room: 'Suite 309',
        license: 'MD-CAR-99415',
        bio: 'Specialist in congenital cardiac evaluation, echocardiography, and non-invasive heart rhythm monitoring.'
      },
      {
        id: 'DOC-1007',
        name: 'Dr. Robert Patel',
        specialization: 'Neuro-Critical Care',
        department: 'Neurology',
        phone: '+1 (555) 310-4484',
        email: 'r.patel@medcare.hms',
        experience: 10,
        fee: 245,
        status: 'Available',
        schedule: 'Mon - Fri, 08:00 - 15:00',
        room: 'Suite 406',
        license: 'MD-NEU-81327',
        bio: 'Focused on acute neurological emergencies, neuromuscular diagnostics, and post-operative neuro monitoring.'
      },
      {
        id: 'DOC-1008',
        name: 'Dr. Grace Kim',
        specialization: 'Family & General Medicine',
        department: 'General Medicine',
        phone: '+1 (555) 310-4496',
        email: 'g.kim@medcare.hms',
        experience: 7,
        fee: 120,
        status: 'Available',
        schedule: 'Wed - Sun, 09:00 - 17:00',
        room: 'Suite 114',
        license: 'MD-GEN-77643',
        bio: 'Dedicated general physician emphasizing holistic wellness, preventive medicine, and patient education.'
      }
    ];

    const patients = [
      {
        id: 'PAT-1001',
        name: 'Fatima Ali',
        age: 34,
        gender: 'Female',
        bloodGroup: 'O+',
        phone: '+1 (555) 482-1101',
        email: 'fatima.ali@email.com',
        address: '412 Harborview Ave, Apt 4B',
        department: 'Cardiology',
        doctorId: 'DOC-1001',
        status: 'Admitted',
        room: 'CAR-302',
        admittedDate: isoOffset(-3),
        emergencyContact: 'Ahmed Ali (+1 555-482-1199)',
        allergies: 'Penicillin',
        notes: 'Monitoring blood pressure and recovering comfortably following stress echocardiogram.'
      },
      {
        id: 'PAT-1002',
        name: 'James Wilson',
        age: 52,
        gender: 'Male',
        bloodGroup: 'A+',
        phone: '+1 (555) 482-1102',
        email: 'j.wilson@email.com',
        address: '89 Oakridge Terrace',
        department: 'Neurology',
        doctorId: 'DOC-1003',
        status: 'Admitted',
        room: 'NEU-408',
        admittedDate: isoOffset(-5),
        emergencyContact: 'Linda Wilson (+1 555-482-1188)',
        allergies: 'None known',
        notes: 'Scheduled for follow-up MRI scan and migraine prophylaxis review.'
      },
      {
        id: 'PAT-1003',
        name: 'Noah Mohamed',
        age: 7,
        gender: 'Male',
        bloodGroup: 'B+',
        phone: '+1 (555) 482-1103',
        email: 'parent.mohamed@email.com',
        address: '214 Maple Grove St',
        department: 'Pediatrics',
        doctorId: 'DOC-1002',
        status: 'Outpatient',
        room: '',
        admittedDate: isoOffset(-12),
        emergencyContact: 'Hana Mohamed (+1 555-482-1177)',
        allergies: 'Peanuts',
        notes: 'Routine pediatric checkup and seasonal asthma inhaler refill.'
      },
      {
        id: 'PAT-1004',
        name: 'Emily Davis',
        age: 29,
        gender: 'Female',
        bloodGroup: 'AB+',
        phone: '+1 (555) 482-1104',
        email: 'emily.davis@email.com',
        address: '1503 Pinecrest Rd',
        department: 'Emergency',
        doctorId: 'DOC-1004',
        status: 'Emergency',
        room: 'ER-04',
        admittedDate: isoOffset(0),
        emergencyContact: 'Mark Davis (+1 555-482-1166)',
        allergies: 'Latex',
        notes: 'Presented with acute ankle sprain and mild dehydration; under observation.'
      },
      {
        id: 'PAT-1005',
        name: 'Khalid Omar',
        age: 46,
        gender: 'Male',
        bloodGroup: 'O-',
        phone: '+1 (555) 482-1105',
        email: 'khalid.omar@email.com',
        address: '78 Cedar Park Blvd',
        department: 'General Medicine',
        doctorId: 'DOC-1005',
        status: 'Outpatient',
        room: '',
        admittedDate: isoOffset(-20),
        emergencyContact: 'Yasmin Omar (+1 555-482-1155)',
        allergies: 'Sulfa drugs',
        notes: 'Quarterly Type 2 diabetes screening and HbA1c review.'
      },
      {
        id: 'PAT-1006',
        name: 'Sophia Nguyen',
        age: 63,
        gender: 'Female',
        bloodGroup: 'A-',
        phone: '+1 (555) 482-1106',
        email: 's.nguyen@email.com',
        address: '305 Meadow Lane',
        department: 'Cardiology',
        doctorId: 'DOC-1001',
        status: 'Admitted',
        room: 'CAR-315',
        admittedDate: isoOffset(-2),
        emergencyContact: 'David Nguyen (+1 555-482-1144)',
        allergies: 'Aspirin (high dose)',
        notes: 'Post-observation for mild arrhythmia; ECG rhythms stabilized.'
      },
      {
        id: 'PAT-1007',
        name: 'Liam Brooks',
        age: 11,
        gender: 'Male',
        bloodGroup: 'O+',
        phone: '+1 (555) 482-1107',
        email: 'brooks.family@email.com',
        address: '622 Lakeview Drive',
        department: 'Pediatrics',
        doctorId: 'DOC-1002',
        status: 'Discharged',
        room: '',
        admittedDate: isoOffset(-18),
        emergencyContact: 'Sarah Brooks (+1 555-482-1133)',
        allergies: 'None known',
        notes: 'Recovered fully from viral gastroenteritis; discharged with hydration plan.'
      },
      {
        id: 'PAT-1008',
        name: 'Zainab Warsame',
        age: 41,
        gender: 'Female',
        bloodGroup: 'B-',
        phone: '+1 (555) 482-1108',
        email: 'z.warsame@email.com',
        address: '991 Sunrise Court',
        department: 'Neurology',
        doctorId: 'DOC-1007',
        status: 'Outpatient',
        room: '',
        admittedDate: isoOffset(-8),
        emergencyContact: 'Abdi Warsame (+1 555-482-1122)',
        allergies: 'None known',
        notes: 'Nerve conduction study completed; physiotherapy recommended.'
      },
      {
        id: 'PAT-1009',
        name: 'David Thompson',
        age: 58,
        gender: 'Male',
        bloodGroup: 'A+',
        phone: '+1 (555) 482-1109',
        email: 'd.thompson@email.com',
        address: '45 Westfield St',
        department: 'General Medicine',
        doctorId: 'DOC-1008',
        status: 'Discharged',
        room: '',
        admittedDate: isoOffset(-25),
        emergencyContact: 'Claire Thompson (+1 555-482-1111)',
        allergies: 'Ibuprofen',
        notes: 'Annual executive health checkup completed with normal lipid profile.'
      },
      {
        id: 'PAT-1010',
        name: 'Maya Hassan',
        age: 24,
        gender: 'Female',
        bloodGroup: 'O+',
        phone: '+1 (555) 482-1110',
        email: 'maya.hassan@email.com',
        address: '178 Elmwood Place',
        department: 'Emergency',
        doctorId: 'DOC-1004',
        status: 'Admitted',
        room: 'ER-09',
        admittedDate: isoOffset(-1),
        emergencyContact: 'Nadia Hassan (+1 555-482-1100)',
        allergies: 'Shellfish',
        notes: 'Mild allergic reaction stabilized with antihistamines; monitoring overnight.'
      }
    ];

    const appointments = [
      {
        id: 'APT-2001',
        patientId: 'PAT-1001',
        doctorId: 'DOC-1001',
        department: 'Cardiology',
        date: isoOffset(0),
        time: '09:30',
        type: 'Follow-up',
        status: 'Confirmed',
        reason: 'Review blood pressure logs and echocardiogram results'
      },
      {
        id: 'APT-2002',
        patientId: 'PAT-1003',
        doctorId: 'DOC-1002',
        department: 'Pediatrics',
        date: isoOffset(0),
        time: '10:30',
        type: 'Checkup',
        status: 'Completed',
        reason: 'Routine pediatric checkup and asthma plan'
      },
      {
        id: 'APT-2003',
        patientId: 'PAT-1002',
        doctorId: 'DOC-1003',
        department: 'Neurology',
        date: isoOffset(0),
        time: '11:45',
        type: 'Consultation',
        status: 'Scheduled',
        reason: 'Follow-up MRI assessment for persistent migraines'
      },
      {
        id: 'APT-2004',
        patientId: 'PAT-1004',
        doctorId: 'DOC-1004',
        department: 'Emergency',
        date: isoOffset(0),
        time: '13:15',
        type: 'Emergency',
        status: 'Confirmed',
        reason: 'Acute ankle injury and hydration monitoring'
      },
      {
        id: 'APT-2005',
        patientId: 'PAT-1005',
        doctorId: 'DOC-1005',
        department: 'General Medicine',
        date: isoOffset(0),
        time: '15:00',
        type: 'Lab Review',
        status: 'Scheduled',
        reason: 'Quarterly HbA1c and glucose management review'
      },
      {
        id: 'APT-2006',
        patientId: 'PAT-1006',
        doctorId: 'DOC-1001',
        department: 'Cardiology',
        date: isoOffset(1),
        time: '10:00',
        type: 'Follow-up',
        status: 'Confirmed',
        reason: 'Post-observation ECG check and medication adjustment'
      },
      {
        id: 'APT-2007',
        patientId: 'PAT-1008',
        doctorId: 'DOC-1007',
        department: 'Neurology',
        date: isoOffset(2),
        time: '14:00',
        type: 'Consultation',
        status: 'Scheduled',
        reason: 'Discuss nerve conduction results and therapy plan'
      },
      {
        id: 'APT-2008',
        patientId: 'PAT-1007',
        doctorId: 'DOC-1002',
        department: 'Pediatrics',
        date: isoOffset(-3),
        time: '11:00',
        type: 'Checkup',
        status: 'Completed',
        reason: 'Post-discharge hydration and recovery check'
      },
      {
        id: 'APT-2009',
        patientId: 'PAT-1009',
        doctorId: 'DOC-1008',
        department: 'General Medicine',
        date: isoOffset(-6),
        time: '09:00',
        type: 'Annual Exam',
        status: 'Completed',
        reason: 'Comprehensive annual physical and blood panel'
      },
      {
        id: 'APT-2010',
        patientId: 'PAT-1010',
        doctorId: 'DOC-1004',
        department: 'Emergency',
        date: isoOffset(-1),
        time: '16:30',
        type: 'Emergency',
        status: 'Completed',
        reason: 'Allergic reaction triage and stabilization'
      },
      {
        id: 'APT-2011',
        patientId: 'PAT-1005',
        doctorId: 'DOC-1008',
        department: 'General Medicine',
        date: isoOffset(-10),
        time: '13:30',
        type: 'Consultation',
        status: 'Cancelled',
        reason: 'Rescheduled per patient request'
      },
      {
        id: 'APT-2012',
        patientId: 'PAT-1001',
        doctorId: 'DOC-1006',
        department: 'Cardiology',
        date: isoOffset(-14),
        time: '10:15',
        type: 'Consultation',
        status: 'Completed',
        reason: 'Initial cardiac screening and EKG'
      }
    ];

    const bills = [
      {
        id: 'INV-3001',
        patientId: 'PAT-1001',
        department: 'Cardiology',
        date: isoOffset(-2),
        dueDate: isoOffset(12),
        items: [
          { desc: 'Cardiology Specialist Consultation', qty: 1, rate: 220 },
          { desc: 'Stress Echocardiogram', qty: 1, rate: 480 },
          { desc: 'Private Ward Stay (per day)', qty: 3, rate: 310 }
        ],
        discount: 50,
        taxRate: 5,
        amountPaid: 1659,
        paymentMethod: 'Insurance',
        status: 'Paid',
        notes: 'Covered under BlueCare Plus policy.'
      },
      {
        id: 'INV-3002',
        patientId: 'PAT-1002',
        department: 'Neurology',
        date: isoOffset(-4),
        dueDate: isoOffset(10),
        items: [
          { desc: 'Neurology Consultation', qty: 1, rate: 260 },
          { desc: 'Brain MRI Diagnostic Scan', qty: 1, rate: 950 },
          { desc: 'Medication & IV Therapy', qty: 1, rate: 190 }
        ],
        discount: 0,
        taxRate: 5,
        amountPaid: 700,
        paymentMethod: 'Card',
        status: 'Partial',
        notes: 'Remaining balance scheduled on discharge.'
      },
      {
        id: 'INV-3003',
        patientId: 'PAT-1003',
        department: 'Pediatrics',
        date: isoOffset(-1),
        dueDate: isoOffset(14),
        items: [
          { desc: 'Pediatric Checkup Visit', qty: 1, rate: 150 },
          { desc: 'Asthma Inhaler & Spacer Kit', qty: 1, rate: 85 }
        ],
        discount: 0,
        taxRate: 0,
        amountPaid: 235,
        paymentMethod: 'Card',
        status: 'Paid',
        notes: 'Paid in full at reception.'
      },
      {
        id: 'INV-3004',
        patientId: 'PAT-1004',
        department: 'Emergency',
        date: isoOffset(0),
        dueDate: isoOffset(7),
        items: [
          { desc: 'Emergency Room Triage Fee', qty: 1, rate: 350 },
          { desc: 'Ankle X-Ray Imaging', qty: 1, rate: 180 },
          { desc: 'IV Hydration & Brace', qty: 1, rate: 160 }
        ],
        discount: 0,
        taxRate: 5,
        amountPaid: 0,
        paymentMethod: 'Insurance',
        status: 'Pending',
        notes: 'Awaiting insurance pre-authorization.'
      },
      {
        id: 'INV-3005',
        patientId: 'PAT-1006',
        department: 'Cardiology',
        date: isoOffset(-18),
        dueDate: isoOffset(-4),
        items: [
          { desc: 'Cardiac Monitoring (24h Holter)', qty: 1, rate: 420 },
          { desc: 'Lab Panel (Troponin & Lipids)', qty: 1, rate: 210 }
        ],
        discount: 0,
        taxRate: 5,
        amountPaid: 0,
        paymentMethod: 'Bank Transfer',
        status: 'Overdue',
        notes: 'Reminder sent to patient billing contact.'
      },
      {
        id: 'INV-3006',
        patientId: 'PAT-1007',
        department: 'Pediatrics',
        date: isoOffset(-16),
        dueDate: isoOffset(-2),
        items: [
          { desc: 'Pediatric Observation Stay', qty: 2, rate: 240 },
          { desc: 'IV Electrolyte Treatment', qty: 1, rate: 140 }
        ],
        discount: 20,
        taxRate: 0,
        amountPaid: 600,
        paymentMethod: 'Cash',
        status: 'Paid',
        notes: 'Settled upon discharge.'
      },
      {
        id: 'INV-3007',
        patientId: 'PAT-1009',
        department: 'General Medicine',
        date: isoOffset(-24),
        dueDate: isoOffset(-10),
        items: [
          { desc: 'Annual Executive Physical Exam', qty: 1, rate: 240 },
          { desc: 'Complete Blood Count & Panel', qty: 1, rate: 135 }
        ],
        discount: 25,
        taxRate: 5,
        amountPaid: 367.5,
        paymentMethod: 'Card',
        status: 'Paid',
        notes: 'Receipt emailed to patient.'
      },
      {
        id: 'INV-3008',
        patientId: 'PAT-1010',
        department: 'Emergency',
        date: isoOffset(-1),
        dueDate: isoOffset(13),
        items: [
          { desc: 'Emergency Allergy Stabilization', qty: 1, rate: 390 },
          { desc: 'Overnight Observation Bed', qty: 1, rate: 280 }
        ],
        discount: 0,
        taxRate: 5,
        amountPaid: 0,
        paymentMethod: 'Pending',
        status: 'Pending',
        notes: 'Will be finalized after morning rounds.'
      }
    ];

    const activities = [
      { id: 'ACT-1', type: 'appointment', message: 'Confirmed appointment for <strong>Emily Davis</strong> in Emergency', time: isoOffset(0) + 'T08:45:00.000Z' },
      { id: 'ACT-2', type: 'patient', message: 'Admitted <strong>Maya Hassan</strong> to Emergency (ER-09)', time: isoOffset(-1) + 'T17:10:00.000Z' },
      { id: 'ACT-3', type: 'billing', message: 'Payment of <strong>$1,659.00</strong> received for invoice <strong>INV-3001</strong>', time: isoOffset(-1) + 'T14:30:00.000Z' },
      { id: 'ACT-4', type: 'doctor', message: 'Updated shift availability for <strong>Dr. Daniel Carter</strong>', time: isoOffset(-2) + 'T11:20:00.000Z' },
      { id: 'ACT-5', type: 'billing', message: 'Payment of <strong>$235.00</strong> received for invoice <strong>INV-3003</strong>', time: isoOffset(-1) + 'T10:05:00.000Z' }
    ];

    return {
      meta: { version: 1, createdAt: nowIso(), notificationsRead: false },
      departments,
      doctors,
      patients,
      appointments,
      bills,
      activities
    };
  }

  let data = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.doctors)) {
          data = parsed;
          return data;
        }
      }
    } catch (e) {
      console.warn('Could not read localStorage, falling back to seed data:', e);
    }
    data = createSeedData();
    save();
    return data;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
    window.dispatchEvent(new CustomEvent('hms:data-changed'));
  }

  function ensureLoaded() {
    if (!data) load();
    return data;
  }

  function nextId(collection, prefix, startNum) {
    const list = ensureLoaded()[collection] || [];
    let max = startNum - 1;
    list.forEach(item => {
      const m = String(item.id || '').match(/(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > max) max = n;
      }
    });
    return `${prefix}-${max + 1}`;
  }

  function logActivity(type, message) {
    const d = ensureLoaded();
    d.activities.unshift({
      id: 'ACT-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type,
      message,
      time: nowIso()
    });
    if (d.activities.length > 25) d.activities = d.activities.slice(0, 25);
    d.meta.notificationsRead = false;
  }

  function calcBillTotals(bill) {
    const items = Array.isArray(bill.items) ? bill.items : [];
    const subtotal = items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
    const discount = Math.max(0, Number(bill.discount) || 0);
    const taxable = Math.max(0, subtotal - discount);
    const taxRate = Math.max(0, Number(bill.taxRate) || 0);
    const tax = taxable * (taxRate / 100);
    const total = Math.round((taxable + tax) * 100) / 100;
    const paid = Math.min(total, Math.max(0, Number(bill.amountPaid) || 0));
    const balance = Math.max(0, Math.round((total - paid) * 100) / 100);
    return { subtotal, discount, taxRate, tax, total, paid, balance };
  }

  function syncDeptBedDelta(deptName, delta) {
    if (!deptName || !delta) return;
    const dept = ensureLoaded().departments.find(x => x.name === deptName);
    if (dept) {
      dept.occupiedBeds = Math.max(0, Math.min(dept.totalBeds, dept.occupiedBeds + delta));
    }
  }

  return {
    isoOffset,
    load,
    save,
    calcBillTotals,

    resetDemoData() {
      data = createSeedData();
      save();
      return data;
    },

    getState() {
      return ensureLoaded();
    },

    // Collections
    getPatients() { return ensureLoaded().patients; },
    getDoctors() { return ensureLoaded().doctors; },
    getAppointments() { return ensureLoaded().appointments; },
    getDepartments() { return ensureLoaded().departments; },
    getBills() { return ensureLoaded().bills; },
    getActivities() { return ensureLoaded().activities; },

    getPatientById(id) { return this.getPatients().find(p => p.id === id) || null; },
    getDoctorById(id) { return this.getDoctors().find(d => d.id === id) || null; },
    getAppointmentById(id) { return this.getAppointments().find(a => a.id === id) || null; },
    getDepartmentById(id) { return this.getDepartments().find(d => d.id === id) || null; },
    getBillById(id) { return this.getBills().find(b => b.id === id) || null; },

    markNotificationsRead() {
      ensureLoaded().meta.notificationsRead = true;
      save();
    },

    areNotificationsRead() {
      return !!ensureLoaded().meta.notificationsRead;
    },

    // Stats helper
    getSummaryStats() {
      const s = ensureLoaded();
      const totalBeds = s.departments.reduce((sum, d) => sum + (Number(d.totalBeds) || 0), 0);
      const occupiedBeds = s.departments.reduce((sum, d) => sum + (Number(d.occupiedBeds) || 0), 0);
      const availableBeds = Math.max(0, totalBeds - occupiedBeds);
      const today = isoOffset(0);
      const todayAppointments = s.appointments.filter(a => a.date === today && a.status !== 'Cancelled').length;
      const activeDoctors = s.doctors.filter(d => d.status !== 'On Leave').length;
      const admittedPatients = s.patients.filter(p => p.status === 'Admitted' || p.status === 'Emergency').length;

      let totalBilled = 0;
      let totalCollected = 0;
      let totalPending = 0;
      let unpaidCount = 0;
      s.bills.forEach(b => {
        const t = calcBillTotals(b);
        totalBilled += t.total;
        totalCollected += t.paid;
        totalPending += t.balance;
        if (b.status !== 'Paid') unpaidCount++;
      });

      return {
        totalPatients: s.patients.length,
        admittedPatients,
        totalDoctors: s.doctors.length,
        activeDoctors,
        totalAppointments: s.appointments.length,
        todayAppointments,
        totalBeds,
        occupiedBeds,
        availableBeds,
        occupancyRate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
        totalBilled,
        totalCollected,
        totalPending,
        unpaidCount
      };
    },

    // ---- Patients CRUD ----
    addPatient(payload) {
      const d = ensureLoaded();
      const patient = {
        id: nextId('patients', 'PAT', 1001),
        ...payload,
        admittedDate: payload.admittedDate || isoOffset(0)
      };
      d.patients.unshift(patient);
      if (patient.status === 'Admitted' || patient.status === 'Emergency') {
        syncDeptBedDelta(patient.department, 1);
      }
      logActivity('patient', `Added new patient <strong>${escapeForLog(patient.name)}</strong> (${patient.department})`);
      save();
      return patient;
    },

    updatePatient(id, updates) {
      const d = ensureLoaded();
      const idx = d.patients.findIndex(p => p.id === id);
      if (idx === -1) return null;
      const prev = d.patients[idx];
      const wasInBed = prev.status === 'Admitted' || prev.status === 'Emergency';
      const next = { ...prev, ...updates, id };
      const nowInBed = next.status === 'Admitted' || next.status === 'Emergency';

      if (wasInBed && !nowInBed) syncDeptBedDelta(prev.department, -1);
      else if (!wasInBed && nowInBed) syncDeptBedDelta(next.department, 1);
      else if (wasInBed && nowInBed && prev.department !== next.department) {
        syncDeptBedDelta(prev.department, -1);
        syncDeptBedDelta(next.department, 1);
      }

      d.patients[idx] = next;
      logActivity('patient', `Updated record for <strong>${escapeForLog(next.name)}</strong>`);
      save();
      return next;
    },

    deletePatient(id) {
      const d = ensureLoaded();
      const idx = d.patients.findIndex(p => p.id === id);
      if (idx === -1) return false;
      const [removed] = d.patients.splice(idx, 1);
      if (removed.status === 'Admitted' || removed.status === 'Emergency') {
        syncDeptBedDelta(removed.department, -1);
      }
      // Remove linked appointments and bills? Better to keep bills only if desired, or cleanly remove linked appointments
      d.appointments = d.appointments.filter(a => a.patientId !== id);
      d.bills = d.bills.filter(b => b.patientId !== id);
      logActivity('patient', `Removed patient record <strong>${escapeForLog(removed.name)}</strong>`);
      save();
      return true;
    },

    // ---- Doctors CRUD ----
    addDoctor(payload) {
      const d = ensureLoaded();
      const doctor = {
        id: nextId('doctors', 'DOC', 1001),
        ...payload
      };
      d.doctors.unshift(doctor);
      logActivity('doctor', `Added <strong>${escapeForLog(doctor.name)}</strong> (${doctor.specialization})`);
      save();
      return doctor;
    },

    updateDoctor(id, updates) {
      const d = ensureLoaded();
      const idx = d.doctors.findIndex(doc => doc.id === id);
      if (idx === -1) return null;
      d.doctors[idx] = { ...d.doctors[idx], ...updates, id };
      logActivity('doctor', `Updated profile for <strong>${escapeForLog(d.doctors[idx].name)}</strong>`);
      save();
      return d.doctors[idx];
    },

    deleteDoctor(id) {
      const d = ensureLoaded();
      const idx = d.doctors.findIndex(doc => doc.id === id);
      if (idx === -1) return false;
      const [removed] = d.doctors.splice(idx, 1);
      d.departments.forEach(dep => {
        if (dep.headDoctorId === id) dep.headDoctorId = '';
      });
      d.patients.forEach(p => {
        if (p.doctorId === id) p.doctorId = '';
      });
      logActivity('doctor', `Removed doctor profile <strong>${escapeForLog(removed.name)}</strong>`);
      save();
      return true;
    },

    // ---- Appointments CRUD ----
    addAppointment(payload) {
      const d = ensureLoaded();
      const apt = {
        id: nextId('appointments', 'APT', 2001),
        ...payload,
        status: payload.status || 'Scheduled'
      };
      d.appointments.unshift(apt);
      const patient = this.getPatientById(apt.patientId);
      logActivity('appointment', `Booked appointment for <strong>${escapeForLog(patient ? patient.name : 'Patient')}</strong> on ${apt.date}`);
      save();
      return apt;
    },

    updateAppointment(id, updates) {
      const d = ensureLoaded();
      const idx = d.appointments.findIndex(a => a.id === id);
      if (idx === -1) return null;
      d.appointments[idx] = { ...d.appointments[idx], ...updates, id };
      const patient = this.getPatientById(d.appointments[idx].patientId);
      logActivity('appointment', `Updated appointment <strong>${id}</strong> (${escapeForLog(patient ? patient.name : 'Patient')}) — ${d.appointments[idx].status}`);
      save();
      return d.appointments[idx];
    },

    deleteAppointment(id) {
      const d = ensureLoaded();
      const idx = d.appointments.findIndex(a => a.id === id);
      if (idx === -1) return false;
      d.appointments.splice(idx, 1);
      logActivity('appointment', `Deleted appointment <strong>${id}</strong>`);
      save();
      return true;
    },

    // ---- Departments Update ----
    updateDepartment(id, updates) {
      const d = ensureLoaded();
      const idx = d.departments.findIndex(dep => dep.id === id);
      if (idx === -1) return null;
      const merged = { ...d.departments[idx], ...updates, id };
      merged.totalBeds = Math.max(1, Number(merged.totalBeds) || 1);
      merged.occupiedBeds = Math.max(0, Math.min(merged.totalBeds, Number(merged.occupiedBeds) || 0));
      d.departments[idx] = merged;
      logActivity('department', `Updated <strong>${escapeForLog(merged.name)}</strong> department details`);
      save();
      return merged;
    },

    // ---- Billing CRUD ----
    addBill(payload) {
      const d = ensureLoaded();
      const bill = {
        id: nextId('bills', 'INV', 3001),
        ...payload,
        date: payload.date || isoOffset(0)
      };
      const totals = calcBillTotals(bill);
      if (bill.status === 'Paid') {
        bill.amountPaid = totals.total;
      } else if (bill.status === 'Pending' || bill.status === 'Overdue') {
        bill.amountPaid = Math.min(totals.total, Number(bill.amountPaid) || 0);
        if (bill.amountPaid >= totals.total && totals.total > 0) bill.status = 'Paid';
        else if (bill.amountPaid > 0) bill.status = 'Partial';
      } else if (bill.status === 'Partial') {
        if (bill.amountPaid >= totals.total && totals.total > 0) bill.status = 'Paid';
        else if (bill.amountPaid <= 0) bill.status = 'Pending';
      }
      d.bills.unshift(bill);
      const patient = this.getPatientById(bill.patientId);
      logActivity('billing', `Created invoice <strong>${bill.id}</strong> for <strong>${escapeForLog(patient ? patient.name : 'Patient')}</strong>`);
      save();
      return bill;
    },

    updateBill(id, updates) {
      const d = ensureLoaded();
      const idx = d.bills.findIndex(b => b.id === id);
      if (idx === -1) return null;
      const merged = { ...d.bills[idx], ...updates, id };
      const totals = calcBillTotals(merged);
      if (merged.status === 'Paid') {
        merged.amountPaid = totals.total;
      } else if (merged.amountPaid >= totals.total && totals.total > 0) {
        merged.status = 'Paid';
        merged.amountPaid = totals.total;
      } else if (merged.amountPaid > 0 && merged.status === 'Pending') {
        merged.status = 'Partial';
      }
      d.bills[idx] = merged;
      logActivity('billing', `Updated invoice <strong>${id}</strong> — Status: ${merged.status}`);
      save();
      return merged;
    },

    deleteBill(id) {
      const d = ensureLoaded();
      const idx = d.bills.findIndex(b => b.id === id);
      if (idx === -1) return false;
      d.bills.splice(idx, 1);
      logActivity('billing', `Deleted invoice <strong>${id}</strong>`);
      save();
      return true;
    }
  };

  function escapeForLog(str) {
    return String(str || '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
})();
