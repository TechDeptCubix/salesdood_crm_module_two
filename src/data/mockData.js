export const INITIAL_LEADS = [
  {
    id: 'UAE-LD-1001',
    customerName: 'Al Hamra Logistics LLC',
    contactPerson: 'Sultan Al Qasimi',
    phone: '+971 50 123 4567',
    email: 'sultan@alhamralogistics.ae',
    emirate: 'Dubai',
    vehicleCategory: 'Automotive Windshield & Glass',
    vehicleInterest: '2025 Front Windshield Replacement & Tinting Fleet',
    make: 'Toyota',
    model: 'Hilux Commercial Fleet',
    year: '2025',
    source: 'Website',
    assignedAgent: 'Omar Al Hashemi',
    budgetAed: 650000,
    status: 'active',
    createdAt: '2026-07-20',
    updatedAt: '2026-07-28',
    notes: 'Urgent commercial glass inquiry for fleet expansion across JAFZA.',
    followUps: [
      {
        id: 'FL-101',
        leadId: 'UAE-LD-1001',
        date: '2026-07-29',
        type: 'Phone',
        notes: 'Finalize glass tinting and bulk pricing terms.',
        status: 'pending',
        createdAt: '2026-07-28T10:00:00Z'
      },
      {
        id: 'FL-100',
        leadId: 'UAE-LD-1001',
        date: '2026-07-22',
        type: 'Visit',
        notes: 'Initial requirement gathering at Business Bay headquarters.',
        status: 'completed',
        createdAt: '2026-07-20T12:00:00Z'
      }
    ]
  },
  {
    id: 'UAE-LD-1002',
    customerName: 'Sheikh Mansoor Private Office',
    contactPerson: 'Zayed Al Mansoori',
    phone: '+971 52 987 6543',
    email: 'zayed@privateoffice.ae',
    emirate: 'Abu Dhabi',
    vehicleCategory: 'Luxury SUV',
    vehicleInterest: '2026 Lexus LX 600 Armored Double Glazed Glass',
    make: 'Lexus',
    model: 'LX 600 VIP Armor',
    year: '2026',
    source: 'Referral',
    assignedAgent: 'Fatima Al Zaabi',
    budgetAed: 780000,
    status: 'won',
    createdAt: '2026-07-15',
    updatedAt: '2026-07-25',
    notes: 'VVIP custom request with bulletproof double glazing.',
    followUps: [
      {
        id: 'FL-102',
        leadId: 'UAE-LD-1002',
        date: '2026-07-24',
        type: 'Visit',
        notes: 'VIP glass installation complete at Abu Dhabi workshop.',
        status: 'completed',
        createdAt: '2026-07-22T09:00:00Z'
      }
    ],
    postServiceFeedback: {
      id: 'FB-501',
      leadId: 'UAE-LD-1002',
      satisfactionRating: 5,
      deliverySpeedRating: 5,
      vehicleConditionRating: 5,
      comments: 'Impeccable service and white-glove VIP handover. Highly recommended.',
      wouldRecommend: true,
      submittedAt: '2026-07-26'
    }
  },
  {
    id: 'UAE-LD-1003',
    customerName: 'Emaar Construction Contracting',
    contactPerson: 'Ravi Kumar',
    phone: '+971 55 444 3322',
    email: 'rkumar@emaarcontracting.com',
    emirate: 'Sharjah',
    vehicleCategory: 'Architectural & Commercial Glass',
    vehicleInterest: 'Heavy Duty Tempered Safety Glass Cab Enclosure',
    make: 'Caterpillar',
    model: '336 Hydraulic Excavator',
    year: '2024',
    source: 'Exhibition / Tradeshow',
    assignedAgent: 'Tariq Al Mansoori',
    budgetAed: 1100000,
    status: 'active',
    createdAt: '2026-07-26',
    updatedAt: '2026-07-28',
    notes: 'Requires site demonstration in Sajaa Industrial Area.',
    followUps: [
      {
        id: 'FL-103',
        leadId: 'UAE-LD-1003',
        date: '2026-07-30',
        type: 'Offline Meeting',
        notes: 'Technical team site assessment for excavator cab glass replacement.',
        status: 'pending',
        createdAt: '2026-07-28T08:30:00Z'
      }
    ]
  },
  {
    id: 'UAE-LD-1004',
    customerName: 'Desert Dune Safari Tours',
    contactPerson: 'Hamdan Al Mazrouei',
    phone: '+971 50 888 1122',
    email: 'hamdan@desertdunetours.ae',
    emirate: 'Ras Al Khaimah',
    vehicleCategory: 'Luxury SUV',
    vehicleInterest: 'Toyota Land Cruiser 300 Offroad Reinforced Windshield',
    make: 'Toyota',
    model: 'Land Cruiser 300 GR Sport',
    year: '2025',
    source: 'WhatsApp',
    assignedAgent: 'Rashid Sharma',
    budgetAed: 720000,
    status: 'lost',
    lostReason: 'Out of Stock / Long Lead Time',
    lostNotes: 'Customer required immediate 48-hour delivery for holiday season.',
    createdAt: '2026-07-10',
    updatedAt: '2026-07-18',
    notes: 'Tour operator expanding safari fleet glass replacement.',
    followUps: []
  },
  {
    id: 'UAE-LD-1005',
    customerName: 'Dr. Tariq Al Nuaimi',
    contactPerson: 'Dr. Tariq',
    phone: '+971 56 333 9900',
    email: 'dr.tariq@hospitals.ae',
    emirate: 'Ajman',
    vehicleCategory: 'Side & Rear Window Glass',
    vehicleInterest: '2026 Porsche Panamera Heat Rejection UV Glass',
    make: 'Porsche',
    model: 'Panamera GTS',
    year: '2026',
    source: 'Social Media (Instagram/LinkedIn)',
    assignedAgent: 'Sarah Khan',
    budgetAed: 580000,
    status: 'active',
    createdAt: '2026-07-27',
    updatedAt: '2026-07-28',
    notes: 'Interested in bespoke ceramic UV protection glass.',
    followUps: [
      {
        id: 'FL-104',
        leadId: 'UAE-LD-1005',
        date: '2026-07-29',
        type: 'Online Meeting',
        notes: 'Scheduled consultation for custom glass installation.',
        status: 'pending',
        createdAt: '2026-07-28T14:15:00Z'
      }
    ]
  }
];

