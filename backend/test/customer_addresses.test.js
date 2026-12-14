import assert from 'node:assert/strict';
import express from 'express';
import { createAddressesRouter } from '../routes/addressesRoutes.js';

const TABLE = 'customer_addresses';
const rows = [{
  id: 'existing-user-b',
  user_id: 'user-b',
  label: 'Home',
  full_name: 'Customer B',
  phone: '9876543210',
  full_address: 'B home, Salem, Tamil Nadu 636016',
  flat: 'B home',
  street: '',
  area: 'Fairlands',
  landmark: '',
  city: 'Salem',
  state: 'Tamil Nadu',
  pincode: '636016',
  latitude: 11.6738,
  longitude: 78.1435,
  is_default: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
}];

class Query {
  constructor(userId) {
    this.userId = userId;
    this.operation = 'select';
    this.filters = [];
    this.orders = [];
    this.payload = null;
    this.singleResult = false;
  }

  select() { return this; }
  insert(payload) { this.operation = 'insert'; this.payload = payload; return this; }
  update(payload) { this.operation = 'update'; this.payload = payload; return this; }
  delete() { this.operation = 'delete'; return this; }
  eq(key, value) { this.filters.push([key, value]); return this; }
  neq(key, value) { this.filters.push([key, value, true]); return this; }
  order(key, { ascending = true } = {}) { this.orders.push([key, ascending]); return this; }
  single() { this.singleResult = true; return this; }
  maybeSingle() { this.singleResult = true; this.allowEmpty = true; return this; }

  then(resolve, reject) {
    try {
      resolve(this.execute());
    } catch (error) {
      reject(error);
    }
  }

  execute() {
    if (this.operation === 'insert') {
      if (this.payload.user_id !== this.userId) return { data: null, error: new Error('RLS insert denied') };
      const timestamp = new Date().toISOString();
      const row = {
        ...this.payload,
        id: `address-${rows.length + 1}`,
        created_at: timestamp,
        updated_at: timestamp
      };
      rows.push(row);
      return { data: row, error: null };
    }

    const matches = (row) => row.user_id === this.userId && this.filters.every(([key, value, negate]) => (
      negate ? row[key] !== value : row[key] === value
    ));

    if (this.operation === 'update') {
      const changed = rows.filter(matches);
      changed.forEach((row) => Object.assign(row, this.payload));
      if (this.singleResult) {
        return { data: changed[0] || null, error: changed.length ? null : new Error('No matching row') };
      }
      return { data: changed, error: null };
    }

    if (this.operation === 'delete') {
      const removed = rows.filter(matches);
      for (const row of removed) rows.splice(rows.indexOf(row), 1);
      return { data: removed, error: null };
    }

    let result = rows.filter(matches);
    for (const [key, ascending] of this.orders) {
      result = result.sort((left, right) => {
        const order = left[key] > right[key] ? 1 : left[key] < right[key] ? -1 : 0;
        return ascending ? order : -order;
      });
    }
    if (this.singleResult) {
      if (result.length === 0 && this.allowEmpty) return { data: null, error: null };
      if (result.length !== 1) return { data: null, error: new Error('Expected one row') };
      return { data: result[0], error: null };
    }
    return { data: result, error: null };
  }
}

const app = express();
app.use(express.json());
app.use('/addresses', createAddressesRouter({
  authenticate(req, res, next) {
    const userId = req.headers['x-test-user'];
    if (!userId) return res.status(401).json({ success: false });
    req.authUser = { id: userId };
    next();
  },
  getClient(req) {
    return { from(table) {
      assert.equal(table, TABLE);
      return new Query(req.authUser.id);
    } };
  }
}));

const server = app.listen(0);
const baseUrl = `http://127.0.0.1:${server.address().port}/addresses`;

async function request(path, userId, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(userId ? { 'X-Test-User': userId } : {}),
      ...options.headers
    }
  });
  return { status: response.status, data: await response.json() };
}

try {
  const userBList = await request('', 'user-b');
  assert.equal(userBList.data.addresses.length, 1);

  const created = await request('', 'user-a', {
    method: 'POST',
    body: JSON.stringify({
      user_id: 'user-b',
      label: 'Home',
      recipientName: 'Customer A',
      phoneNumber: '9876543211',
      flat: 'A home',
      area: 'Fairlands',
      city: 'Salem',
      state: 'Tamil Nadu',
      pincode: '636016',
      lat: 11.6738,
      lng: 78.1435,
      isDefault: true
    })
  });
  assert.equal(created.status, 201);
  assert.equal(rows.find((row) => row.id === created.data.address.id).user_id, 'user-a');

  const userBAfterCreate = await request('', 'user-b');
  assert.deepEqual(userBAfterCreate.data.addresses.map((address) => address.id), ['existing-user-b']);

  const crossUserUpdate = await request('/existing-user-b', 'user-a', {
    method: 'PUT', body: JSON.stringify({ recipientName: 'Changed by A' })
  });
  assert.equal(crossUserUpdate.status, 404);

  const crossUserDelete = await request('/existing-user-b', 'user-a', { method: 'DELETE' });
  assert.equal(crossUserDelete.status, 404);

  const updateOwn = await request(`/${created.data.address.id}`, 'user-a', {
    method: 'PUT', body: JSON.stringify({ recipientName: 'Customer A Updated' })
  });
  assert.equal(updateOwn.status, 200);
  assert.equal(updateOwn.data.address.recipientName, 'Customer A Updated');

  const defaultOwn = await request('/existing-user-b/default', 'user-b', { method: 'PUT' });
  assert.equal(defaultOwn.status, 200);
  assert.equal(defaultOwn.data.defaultAddress.id, 'existing-user-b');

  const deleteOwn = await request(`/${created.data.address.id}`, 'user-a', { method: 'DELETE' });
  assert.equal(deleteOwn.status, 200);
  assert.equal(deleteOwn.data.addresses.length, 0);

  console.log('Customer address CRUD and cross-user isolation tests passed.');
} finally {
  server.close();
}