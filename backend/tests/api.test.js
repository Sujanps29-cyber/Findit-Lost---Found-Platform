const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_findit_123456';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_findit_123456';

const { createApp } = require('../app');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/findit_test_suite';

describe('FindIt Full-Stack API Integration Tests', () => {
  let server;
  let baseUrl;

  let userAToken = '';
  let userBToken = '';
  let adminToken = '';
  let userAId = '';
  let userBId = '';
  let foundItemId = '';
  let lostItemId = '';
  let claimId = '';

  const request = async (path, { method = 'GET', body = null, token = '', headers = {} } = {}) => {
    const reqHeaders = { ...headers };
    let payload = body;

    if (token) {
      reqHeaders.Authorization = `Bearer ${token}`;
    }
    if (body && !(body instanceof FormData) && typeof body === 'object') {
      reqHeaders['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }

    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: reqHeaders,
      body: payload,
    });

    const data = await res.json().catch(() => ({}));
    return { status: res.status, headers: res.headers, data };
  };

  before(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    await Promise.all([
      User.deleteMany({}),
      Item.deleteMany({}),
      Claim.deleteMany({}),
      Notification.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    const adminHash = await bcrypt.hash('AdminPass!2026', 10);
    await User.create({
      name: 'Test Admin',
      email: 'admin.test@findit.local',
      phone: '+15550001111',
      passwordHash: adminHash,
      role: 'admin',
      accountStatus: 'active',
    });

    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await Promise.all([
      User.deleteMany({}),
      Item.deleteMany({}),
      Claim.deleteMany({}),
      Notification.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
    await mongoose.disconnect();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('health endpoint reports connected database', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
    assert.equal(res.data.database, 'connected');
  });

  it('registers users, prevents duplicates, enforces password rules, and prevents role spoofing', async () => {
    // Weak password rejected
    const weak = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Finder',
        email: 'alice@findit.local',
        phone: '+15551112222',
        password: 'weak',
        confirmPassword: 'weak',
        termsAccepted: true,
      },
    });
    assert.equal(weak.status, 400);

    // Valid registration (even if client attempts role: 'admin', must remain 'user')
    const regA = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Finder',
        email: 'alice@findit.local',
        phone: '+15551112222',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        termsAccepted: true,
        role: 'admin',
      },
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.data.data.user.role, 'user');
    userAToken = regA.data.data.accessToken;
    userAId = regA.data.data.user.id;

    // Duplicate email rejected
    const dup = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Clone',
        email: 'alice@findit.local',
        phone: '+15551113333',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        termsAccepted: true,
      },
    });
    assert.equal(dup.status, 409);

    // Register user B
    const regB = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Bob Owner',
        email: 'bob@findit.local',
        phone: '+15552223333',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        termsAccepted: true,
      },
    });
    assert.equal(regB.status, 201);
    userBToken = regB.data.data.accessToken;
    userBId = regB.data.data.user.id;
  });

  it('rejects wrong password, logs in valid user and admin, and enforces RBAC', async () => {
    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alice@findit.local', password: 'WrongPassword1!' },
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alice@findit.local', password: 'Password123!' },
    });
    assert.equal(goodLogin.status, 200);
    userAToken = goodLogin.data.data.accessToken;

    // Normal user blocked from admin routes
    const forbiddenAdmin = await request('/api/admin/overview', { token: userAToken });
    assert.equal(forbiddenAdmin.status, 403);

    // Admin login succeeds
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin.test@findit.local', password: 'AdminPass!2026' },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.data.user.role, 'admin');
    adminToken = adminLogin.data.data.accessToken;
  });

  it('creates lost and found items with image upload, enforces privacy on found clues, and supports search/filter', async () => {
    // Alice reports a FOUND wallet with secret identifying details and a PNG buffer
    const fd = new FormData();
    fd.append('title', 'Midnight Leather Cardholder');
    fd.append('category', 'Bags and Wallets');
    fd.append('reportType', 'FOUND');
    fd.append('description', 'Found near the Science Auditorium lobby bench.');
    fd.append('location', 'Science Auditorium');
    fd.append('eventDate', new Date().toISOString().split('T')[0]);
    fd.append('identifyingDetails', 'Contains sticker with initials B.O. and red metro pass');
    fd.append('custodyStatus', 'Campus Security / Lost & Found Desk');
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    fd.append('image', new Blob([tinyPng], { type: 'image/png' }), 'wallet.png');

    const createFound = await request('/api/items', {
      method: 'POST',
      token: userAToken,
      body: fd,
    });
    assert.equal(createFound.status, 201);
    foundItemId = createFound.data.data.item._id;
    assert.ok(createFound.data.data.item.itemId.startsWith('FND-'));
    assert.ok(createFound.data.data.item.image.url.startsWith('/uploads/'));

    // Bob reports a LOST laptop
    const createLost = await request('/api/items', {
      method: 'POST',
      token: userBToken,
      body: {
        title: 'Silver ThinkPad Laptop',
        category: 'Electronics',
        reportType: 'LOST',
        description: 'Misplaced in Engineering Library room 302.',
        location: 'Engineering Library',
        eventDate: new Date().toISOString().split('T')[0],
      },
    });
    assert.equal(createLost.status, 201);
    lostItemId = createLost.data.data.item._id;

    // Privacy check: Public & Bob cannot see Alice's FOUND identifyingDetails or Alice's email/phone
    const publicDetail = await request(`/api/items/${foundItemId}`, { token: userBToken });
    assert.equal(publicDetail.status, 200);
    assert.equal(publicDetail.data.data.item.identifyingDetails, undefined);
    assert.equal(publicDetail.data.data.item.identifyingDetailsProtected, true);
    assert.equal(publicDetail.data.data.item.reportedBy.email, undefined);
    assert.equal(publicDetail.data.data.item.reportedBy.phone, undefined);

    // Owner (Alice) CAN see identifyingDetails
    const ownerDetail = await request(`/api/items/${foundItemId}`, { token: userAToken });
    assert.equal(ownerDetail.status, 200);
    assert.match(ownerDetail.data.data.item.identifyingDetails, /B\.O\./);

    // Search & filter
    const searchRes = await request('/api/items?q=Cardholder&reportType=FOUND');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.data.items.length, 1);

    // Authorization: Bob cannot edit or delete Alice's item
    const unauthorizedEdit = await request(`/api/items/${foundItemId}`, {
      method: 'PATCH',
      token: userBToken,
      body: { title: 'Tampered Title' },
    });
    assert.equal(unauthorizedEdit.status, 403);
  });

  it('handles full claim workflow: prevents self-claim, submits claim, reviews, messages, and completes dual handover', async () => {
    // Alice cannot claim her own item
    const selfClaim = await request('/api/claims', {
      method: 'POST',
      token: userAToken,
      body: {
        itemId: foundItemId,
        explanation: 'Attempting to claim my own found report.',
        verificationDetails: 'Should be rejected.',
      },
    });
    assert.equal(selfClaim.status, 400);

    // Bob claims Alice's found wallet
    const bobClaim = await request('/api/claims', {
      method: 'POST',
      token: userBToken,
      body: {
        itemId: foundItemId,
        explanation: 'I dropped my cardholder outside the Science Auditorium after lecture.',
        verificationDetails: 'Initials B.O. sticker and red metro transit pass inside.',
      },
    });
    assert.equal(bobClaim.status, 201);
    claimId = bobClaim.data.data.claim._id;

    // Duplicate claim prevented
    const dupClaim = await request('/api/claims', {
      method: 'POST',
      token: userBToken,
      body: {
        itemId: foundItemId,
        explanation: 'Second duplicate claim attempt for the same wallet.',
        verificationDetails: 'Initials B.O.',
      },
    });
    assert.equal(dupClaim.status, 409);

    // Alice has an unread notification
    const aliceNotifs = await request('/api/notifications', { token: userAToken });
    assert.equal(aliceNotifs.status, 200);
    assert.ok(aliceNotifs.data.data.unreadCount >= 1);

    // Alice approves Bob's claim
    const approveRes = await request(`/api/claims/${claimId}/review`, {
      method: 'PATCH',
      token: userAToken,
      body: { status: 'Approved', reviewNotes: 'Verified initials B.O. — meet at security desk.' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.data.claim.status, 'Approved');

    // Secure message inside claim thread
    const msgRes = await request(`/api/claims/${claimId}/messages`, {
      method: 'POST',
      token: userBToken,
      body: { text: 'I am heading to the security desk at 3 PM.' },
    });
    assert.equal(msgRes.status, 201);
    assert.equal(msgRes.data.data.claim.messages.length, 1);

    // Dual-party handover confirmation
    const ownerHandover = await request(`/api/claims/${claimId}/handover`, {
      method: 'POST',
      token: userAToken,
    });
    assert.equal(ownerHandover.status, 200);
    assert.equal(ownerHandover.data.data.claim.status, 'Approved');

    const claimantHandover = await request(`/api/claims/${claimId}/handover`, {
      method: 'POST',
      token: userBToken,
    });
    assert.equal(claimantHandover.status, 200);
    assert.equal(claimantHandover.data.data.claim.status, 'Completed');

    // Verify item is now marked Recovered
    const updatedItem = await request(`/api/items/${foundItemId}`);
    assert.equal(updatedItem.data.data.item.status, 'Recovered');

    // Verify public stats reflect real DB records
    const stats = await request('/api/items/public/stats');
    assert.equal(stats.status, 200);
    assert.equal(stats.data.data.totalReports, 2);
    assert.equal(stats.data.data.totalRecovered, 1);
  });

  it('supports admin oversight: user suspension, item moderation, and audit logs', async () => {
    const overview = await request('/api/admin/overview', { token: adminToken });
    assert.equal(overview.status, 200);
    assert.ok(overview.data.data.stats.totalUsers >= 3);

    // Moderate Bob's lost item to Rejected
    const moderate = await request(`/api/admin/items/${lostItemId}/moderate`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Rejected', moderationNotes: 'Test moderation check' },
    });
    assert.equal(moderate.status, 200);
    assert.equal(moderate.data.data.item.status, 'Rejected');

    // Rejected item hidden from public browse
    const browse = await request('/api/items?q=ThinkPad');
    assert.equal(browse.data.data.items.length, 0);

    // Suspend Bob and verify Bob is blocked
    const suspend = await request(`/api/admin/users/${userBId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { accountStatus: 'suspended' },
    });
    assert.equal(suspend.status, 200);

    const bobBlocked = await request('/api/auth/me', { token: userBToken });
    assert.equal(bobBlocked.status, 403);

    // Audit logs recorded actions
    const logs = await request('/api/admin/audit-logs', { token: adminToken });
    assert.equal(logs.status, 200);
    assert.ok(logs.data.data.logs.length >= 5);
  });
});
