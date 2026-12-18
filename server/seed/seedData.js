require('dotenv').config();

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const { Resource } = require('../models/Resource');

/**
 * Verified initial dataset sourced from official Government of India
 * ministries, statutory commissions, and official helpline portals.
 */
const INITIAL_RESOURCES = [
  // --- Women's Rights ---
  {
    title: 'Protection of Women from Domestic Violence Act, 2005 (PWDVA)',
    category: "Women's Rights",
    description:
      'A civil law protecting women from physical, emotional, verbal, sexual, and economic abuse within shared domestic relationships. Aggrieved women can seek protection orders, residence rights, monetary relief, and child custody, with support from Protection Officers, Sakhi One Stop Centres, and the 181 Women Helpline.',
    contactNumber: '181',
    websiteLink: 'https://wcd.gov.in/',
    dateAdded: new Date('2026-11-18T09:30:00.000Z'),
  },
  {
    title: 'Sexual Harassment of Women at Workplace (POSH Act, 2013) & SHe-Box',
    category: "Women's Rights",
    description:
      'Mandates employers to constitute Internal Committees (ICs) and requires District Officers to establish Local Committees (LCs) to address workplace sexual harassment complaints. Women across organized and unorganized sectors can register and track complaints online via the Ministry of Women and Child Development SHe-Box portal.',
    contactNumber: '',
    websiteLink: 'https://shebox.wcd.gov.in/',
    dateAdded: new Date('2026-11-22T11:15:00.000Z'),
  },
  {
    title: 'Free Legal Aid for Women (Legal Services Authorities Act, 1987)',
    category: "Women's Rights",
    description:
      'Under Section 12(c) of the Legal Services Authorities Act, 1987, all women are entitled to free legal aid regardless of income or financial status. Assistance includes legal advice, panel advocates, and court representation through District Legal Services Authorities (DLSA) and the toll-free 15100 helpline.',
    contactNumber: '15100',
    websiteLink: 'https://nalsa.gov.in/',
    dateAdded: new Date('2026-12-05T14:20:00.000Z'),
  },

  // --- Government Schemes ---
  {
    title: 'Sakhi One Stop Centre (OSC) Scheme — Mission Shakti',
    category: 'Government Schemes',
    description:
      'Implemented under the Sambal sub-scheme of Mission Shakti by the Ministry of Women and Child Development, Sakhi One Stop Centres provide integrated medical aid, police assistance, legal counseling, psychological support, and temporary shelter under one roof for women affected by violence.',
    contactNumber: '181',
    websiteLink: 'https://missionshakti.wcd.gov.in/',
    dateAdded: new Date('2026-11-25T08:45:00.000Z'),
  },
  {
    title: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    category: 'Government Schemes',
    description:
      'Centrally sponsored maternity benefit scheme under Mission Shakti implemented by the Ministry of Women and Child Development. Provides Direct Benefit Transfer cash incentives (Rs. 5,000 for the first child, and Rs. 6,000 for the second child if a girl child under PMMVY 2.0) to eligible pregnant women and lactating mothers from socially and economically disadvantaged sections.',
    contactNumber: '',
    websiteLink: 'https://pmmvy.wcd.gov.in/',
    dateAdded: new Date('2026-12-02T12:10:00.000Z'),
  },
  {
    title: 'Shakti Sadan — Integrated Relief & Rehabilitation Homes',
    category: 'Government Schemes',
    description:
      'An initiative housed under the Ministry of Women and Child Development Mission Shakti umbrella offering safe residential shelter, relief, and rehabilitation support for women in distress or difficult circumstances.',
    contactNumber: '181',
    websiteLink: 'https://missionshakti.wcd.gov.in/',
    dateAdded: new Date('2026-12-08T09:15:00.000Z'),
  },

  // --- Helplines ---
  {
    title: 'Women Helpline (181) — 24x7 Toll-Free Emergency Support',
    category: 'Helplines',
    description:
      '24-hour toll-free helpline under Mission Shakti connecting women facing distress or violence directly with emergency police assistance, hospitals, and district Sakhi One Stop Centres.',
    contactNumber: '181',
    websiteLink: 'https://wcd.gov.in/',
    dateAdded: new Date('2026-12-10T07:00:00.000Z'),
  },
  {
    title: 'National Commission for Women (NCW) 24x7 Helpline',
    category: 'Helplines',
    description:
      'Dedicated 24x7 helpline operated by the National Commission for Women (also linked with short code 14490) to provide urgent support and complaint escalation for women in distress.',
    contactNumber: '7827170170',
    websiteLink: 'https://www.ncwwomenhelpline.in/',
    dateAdded: new Date('2026-12-11T10:30:00.000Z'),
  },
  {
    title: 'Emergency Response Support System (112) & Women Helpline (1091)',
    category: 'Helplines',
    description:
      'Unified pan-India emergency number (112) coordinated by the Ministry of Home Affairs for immediate police, health, and fire response, alongside police Women Helpline 1091 operational across state and city jurisdictions.',
    contactNumber: '112',
    websiteLink: 'https://112.gov.in/',
    dateAdded: new Date('2026-12-12T16:00:00.000Z'),
  },

  // --- Support Organizations ---
  {
    title: 'National Commission for Women (NCW)',
    category: 'Support Organizations',
    description:
      'Statutory apex body mandated to safeguard women’s constitutional and legal rights in India, receive complaints regarding rights violations or violence, and coordinate intervention with state authorities and police.',
    contactNumber: '7827170170',
    websiteLink: 'https://ncw.nic.in/',
    dateAdded: new Date('2026-12-03T13:20:00.000Z'),
  },
  {
    title: 'National Legal Services Authority (NALSA)',
    category: 'Support Organizations',
    description:
      'Statutory authority constituted under the Legal Services Authorities Act, 1987 providing free legal representation, multilingual IVRS legal guidance via 15100, and support through State and District Legal Services Authorities.',
    contactNumber: '15100',
    websiteLink: 'https://nalsa.gov.in/',
    dateAdded: new Date('2026-12-13T11:45:00.000Z'),
  },
];

async function seedDatabase() {
  const adminName = (process.env.ADMIN_NAME || '').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminName || !adminEmail || !adminPassword) {
    throw new Error(
      'ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in server/.env before running the seed script.'
    );
  }

  if (adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD in server/.env must be at least 8 characters long.');
  }

  await connectDB();

  // 1. Prevent duplicate admin accounts (checks by email; Admin schema also enforces unique email)
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (existingAdmin) {
    console.log(`Admin account already exists for ${adminEmail}. Skipping duplicate creation.`);
  } else {
    await Admin.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword, // Hashed via bcrypt in Admin schema pre-save hook
      role: 'admin',
    });
    console.log(`Initial admin account created (${adminEmail}) with bcrypt-hashed password.`);
  }

  // 2. Insert verified resources only if the resources collection is empty
  const existingResourceCount = await Resource.countDocuments();
  if (existingResourceCount > 0) {
    console.log(
      `Resources collection already contains ${existingResourceCount} documents. Skipping sample resource seed.`
    );
  } else {
    await Resource.insertMany(INITIAL_RESOURCES);
    console.log(`Inserted ${INITIAL_RESOURCES.length} verified resources into MongoDB.`);
  }
}

seedDatabase()
  .then(async () => {
    await mongoose.connection.close();
    console.log('Database seeding complete. Connection closed.');
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Seed script failed:', err.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  });
