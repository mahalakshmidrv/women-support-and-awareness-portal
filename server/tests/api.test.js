require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'qa_test_jwt_secret_key_only';
process.env.JWT_EXPIRES_IN = '1h';

const app = require('../app');
const Admin = require('../models/Admin');
const { Resource } = require('../models/Resource');

const TEST_ADMIN = {
  name: 'QA Test Admin',
  email: 'qa-admin@samataportal.org',
  password: 'QaStrongPassword123!',
  role: 'admin',
};

const SEEDED_RESOURCES = [
  {
    title: 'Protection of Women from Domestic Violence Act, 2005 (PWDVA)',
    category: "Women's Rights",
    description:
      'A civil law protecting women from physical, emotional, verbal, sexual, and economic abuse within shared domestic relationships.',
    contactNumber: '181',
    websiteLink: 'https://wcd.gov.in/',
  },
  {
    title: 'Sexual Harassment of Women at Workplace (POSH Act, 2013) & SHe-Box',
    category: "Women's Rights",
    description:
      'Mandates employers to constitute Internal Committees (ICs) and requires District Officers to establish Local Committees (LCs) for workplace complaints.',
    contactNumber: '',
    websiteLink: 'https://shebox.wcd.gov.in/',
  },
  {
    title: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    category: 'Government Schemes',
    description:
      'Centrally sponsored maternity benefit scheme under Mission Shakti implemented by the Ministry of Women and Child Development.',
    contactNumber: '',
    websiteLink: 'https://pmmvy.wcd.gov.in/',
  },
  {
    title: 'Women Helpline (181) — 24x7 Toll-Free Emergency Support',
    category: 'Helplines',
    description:
      '24-hour toll-free helpline under Mission Shakti connecting women facing distress or violence directly with emergency police and One Stop Centres.',
    contactNumber: '181',
    websiteLink: 'https://wcd.gov.in/',
  },
  {
    title: 'National Legal Services Authority (NALSA)',
    category: 'Support Organizations',
    description:
      'Statutory authority constituted under the Legal Services Authorities Act, 1987 providing free legal representation and 15100 helpline support.',
    contactNumber: '15100',
    websiteLink: 'https://nalsa.gov.in/',
  },
];

/**
 * Installs a test-only in-memory storage adapter for Mongoose model static methods
 * when MONGO_URI is not configured, while still running real Express routes,
 * middleware, bcrypt, JWT, and Mongoose schema validators.
 */
function installInMemoryAdapter() {
  const admins = [];
  const resources = [];

  Admin.create = async (data) => {
    const doc = new Admin(data);
    await doc.validate();
    const email = doc.email;
    if (admins.some((a) => a.email === email)) {
      const dupErr = new Error('Duplicate email');
      dupErr.code = 11000;
      throw dupErr;
    }
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(doc.password, salt);
    const stored = {
      _id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      password: hashedPassword,
      role: doc.role,
      createdAt: doc.createdAt,
      comparePassword(candidate) {
        return bcrypt.compare(candidate, this.password);
      },
    };
    admins.push(stored);
    return stored;
  };

  Admin.findOne = (query) => ({
    select: async (projection) => {
      const found = admins.find(
        (a) => !query.email || a.email === String(query.email).toLowerCase()
      );
      if (!found) return null;
      if (projection === '+password') return found;
      const { password, ...safe } = found;
      return safe;
    },
  });

  Admin.findById = (id) => ({
    select: async () => {
      const found = admins.find((a) => a._id === String(id));
      if (!found) return null;
      const { password, ...safe } = found;
      return safe;
    },
  });

  Resource.insertMany = async (list) => {
    const inserted = [];
    for (const item of list) {
      inserted.push(await Resource.create(item));
    }
    return inserted;
  };

  Resource.create = async (data) => {
    const doc = new Resource(data);
    await doc.validate();
    const record = {
      _id: doc._id.toString(),
      title: doc.title,
      category: doc.category,
      description: doc.description,
      contactNumber: doc.contactNumber,
      websiteLink: doc.websiteLink,
      dateAdded: doc.dateAdded || new Date(),
    };
    resources.push(record);
    return record;
  };

  Resource.find = (filter = {}) => ({
    sort: async () => {
      let list = [...resources];
      if (filter.category) {
        list = list.filter((item) => item.category === filter.category);
      }
      if (Array.isArray(filter.$or)) {
        list = list.filter((item) =>
          filter.$or.some((clause) => {
            if (clause.title instanceof RegExp) return clause.title.test(item.title);
            if (clause.description instanceof RegExp)
              return clause.description.test(item.description);
            return false;
          })
        );
      }
      return list.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
    },
  });

  Resource.findById = async (id) => {
    return resources.find((item) => item._id === String(id)) || null;
  };

  Resource.findByIdAndUpdate = async (id, updateData, options = {}) => {
    const idx = resources.findIndex((item) => item._id === String(id));
    if (idx === -1) return null;
    if (options.runValidators) {
      const candidate = new Resource({
        ...resources[idx],
        ...updateData,
      });
      await candidate.validate();
      resources[idx] = {
        ...resources[idx],
        title: candidate.title,
        category: candidate.category,
        description: candidate.description,
        contactNumber: candidate.contactNumber,
        websiteLink: candidate.websiteLink,
      };
    } else {
      resources[idx] = { ...resources[idx], ...updateData };
    }
    return resources[idx];
  };

  Resource.findByIdAndDelete = async (id) => {
    const idx = resources.findIndex((item) => item._id === String(id));
    if (idx === -1) return null;
    const [removed] = resources.splice(idx, 1);
    return removed;
  };
}

const useRealMongo = process.env.USE_REAL_MONGO === 'true' && Boolean(process.env.MONGO_URI);
let server;
let baseUrl;
let adminToken;
let existingResourceId;
let createdResourceId;

test.before(async () => {
  if (useRealMongo) {
    await mongoose.connect(process.env.MONGO_URI);
    await Admin.deleteMany({ email: TEST_ADMIN.email });
  } else {
    installInMemoryAdapter();
  }

  await Admin.create(TEST_ADMIN);
  const existing = await Resource.find({});
  if (useRealMongo) {
    const inserted = await Resource.insertMany(SEEDED_RESOURCES);
    existingResourceId = inserted[0]._id.toString();
  } else {
    const inserted = await Resource.insertMany(SEEDED_RESOURCES);
    existingResourceId = inserted[0]._id.toString();
  }

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (useRealMongo) {
    await Admin.deleteMany({ email: TEST_ADMIN.email });
    await Resource.deleteMany({
      title: { $in: SEEDED_RESOURCES.map((r) => r.title) },
    });
    await mongoose.connection.close();
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('TC-01: Admin login with correct credentials returns 200 and JWT', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TEST_ADMIN.email, password: TEST_ADMIN.password }),
  });
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.ok(body.token && typeof body.token === 'string');
  assert.equal(body.admin.role, 'admin');
  assert.equal(body.admin.password, undefined);
  adminToken = body.token;
});

test('TC-02: Admin login with incorrect credentials returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TEST_ADMIN.email, password: 'WrongPassword123!' }),
  });
  const body = await res.json();

  assert.equal(res.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.token, undefined);
});

test('TC-03: Get all resources without login returns 200 and resources array', async () => {
  const res = await fetch(`${baseUrl}/api/resources`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data) && body.data.length >= SEEDED_RESOURCES.length);
});

test('TC-04: Get one resource by valid ID returns 200 and matching record', async () => {
  const res = await fetch(`${baseUrl}/api/resources/${existingResourceId}`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(String(body.data._id), existingResourceId);
});

test('TC-05: Get resource using an invalid ID returns 400', async () => {
  const res = await fetch(`${baseUrl}/api/resources/not-a-valid-object-id`);
  const body = await res.json();

  assert.equal(res.status, 400);
  assert.equal(body.success, false);
});

test('TC-06: Create a resource with valid admin JWT returns 201', async () => {
  const res = await fetch(`${baseUrl}/api/resources`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      title: 'District Legal Services Clinic',
      category: 'Support Organizations',
      description:
        'Offers free legal aid counseling and court assistance to women at the district court.',
      contactNumber: '15100',
      websiteLink: 'https://nalsa.gov.in/',
    }),
  });
  const body = await res.json();

  assert.equal(res.status, 201);
  assert.equal(body.success, true);
  assert.equal(body.data.title, 'District Legal Services Clinic');
  createdResourceId = String(body.data._id);
});

test('TC-07: Create a resource without JWT returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/resources`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Unauthorized Resource',
      category: 'Helplines',
      description: 'Should fail because no Bearer JWT token was supplied in headers.',
    }),
  });

  assert.equal(res.status, 401);
});

test('TC-08: Update a resource with valid JWT returns 200', async () => {
  const res = await fetch(`${baseUrl}/api/resources/${createdResourceId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      title: 'District Legal Services Clinic (Updated)',
      category: 'Support Organizations',
      description:
        'Updated guidance covering free legal aid counseling and representation at district courts.',
      contactNumber: '15100',
      websiteLink: 'https://nalsa.gov.in/',
    }),
  });
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.data.title, 'District Legal Services Clinic (Updated)');
});

test('TC-09: Update a resource without JWT returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/resources/${createdResourceId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Unauthorized Edit',
      category: 'Helplines',
      description: 'Should not allow unauthenticated update to an existing resource.',
    }),
  });

  assert.equal(res.status, 401);
});

test('TC-11: Delete a resource without JWT returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/resources/${createdResourceId}`, {
    method: 'DELETE',
  });

  assert.equal(res.status, 401);
});

test('TC-10: Delete a resource with valid JWT returns 200', async () => {
  const res = await fetch(`${baseUrl}/api/resources/${createdResourceId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);

  const checkDeleted = await fetch(`${baseUrl}/api/resources/${createdResourceId}`);
  assert.equal(checkDeleted.status, 404);
});

test('TC-12: Search resources by title returns matching records', async () => {
  const res = await fetch(`${baseUrl}/api/resources?search=Matru`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.ok(body.data.length >= 1);
  assert.ok(body.data.some((item) => /Matru/i.test(item.title)));
});

test('TC-13: Search resources by description returns matching records', async () => {
  const res = await fetch(
    `${baseUrl}/api/resources?search=${encodeURIComponent('Internal Committees')}`
  );
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.ok(body.data.length >= 1);
  assert.ok(body.data.some((item) => /Internal Committees/i.test(item.description)));
});

test('TC-14: Filter resources by category returns only matching category', async () => {
  const res = await fetch(
    `${baseUrl}/api/resources?category=${encodeURIComponent('Helplines')}`
  );
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.ok(body.data.length >= 1);
  assert.ok(body.data.every((item) => item.category === 'Helplines'));
});

test('TC-15: Submit empty payload returns 400 validation errors', async () => {
  const res = await fetch(`${baseUrl}/api/resources`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({}),
  });
  const body = await res.json();

  assert.equal(res.status, 400);
  assert.equal(body.success, false);
});

test('TC-16: Submit invalid website URL returns 400', async () => {
  const res = await fetch(`${baseUrl}/api/resources`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      title: 'Invalid URL Test',
      category: 'Helplines',
      description: 'Testing server validation when an unsafe or malformed URL is provided.',
      websiteLink: 'javascript:alert(1)',
    }),
  });
  const body = await res.json();

  assert.equal(res.status, 400);
  assert.match(body.message, /URL/i);
});

test('TC-17: Submit description shorter than 20 characters returns 400', async () => {
  const res = await fetch(`${baseUrl}/api/resources`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      title: 'Short Description Test',
      category: 'Helplines',
      description: 'Too short',
    }),
  });
  const body = await res.json();

  assert.equal(res.status, 400);
  assert.match(body.message, /20 characters/i);
});

test('TC-18: Protected /api/auth/me requires valid JWT and rejects missing token', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(unauthRes.status, 401);

  const authRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const authBody = await authRes.json();
  assert.equal(authRes.status, 200);
  assert.equal(authBody.admin.email, TEST_ADMIN.email);
});

test('Prevent duplicate admin email accounts', async () => {
  await assert.rejects(
    async () => {
      await Admin.create({
        name: 'Duplicate Admin',
        email: TEST_ADMIN.email,
        password: 'AnotherPassword123!',
        role: 'admin',
      });
    },
    (err) => err.code === 11000
  );
});
