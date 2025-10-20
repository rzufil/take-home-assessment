const request = require('supertest');
const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');

// Use the main data file for tests
const TEST_DATA_PATH = path.join(__dirname, '../../../data/items.json');
// Ensure the router uses that file
process.env.DATA_PATH = TEST_DATA_PATH;

const itemsRouter = require('../routes/items');

const app = express();
app.use(express.json());
app.use('/api/items', itemsRouter);

const BACKUP_DATA_PATH = TEST_DATA_PATH + '.bak';

describe('Items API', () => {
  let originalDataString = null;
  let originalItems = [];

  beforeAll(async () => {
    // backup the original items.json so tests can modify it safely
    originalDataString = await fs.readFile(TEST_DATA_PATH, 'utf8');
    try {
      await fs.writeFile(BACKUP_DATA_PATH, originalDataString, 'utf8');
    } catch (err) {
      // ignore backup write errors
    }
    try {
      originalItems = JSON.parse(originalDataString);
    } catch (err) {
      throw new Error(`Failed to parse ${TEST_DATA_PATH}: ${err.message}`);
    }
  });

  afterAll(async () => {
    // restore original file data
    try {
      if (fsSync.existsSync(BACKUP_DATA_PATH)) {
        const backup = await fs.readFile(BACKUP_DATA_PATH, 'utf8');
        await fs.writeFile(TEST_DATA_PATH, backup, 'utf8');
        await fs.unlink(BACKUP_DATA_PATH);
      } else if (originalDataString != null) {
        await fs.writeFile(TEST_DATA_PATH, originalDataString, 'utf8');
      }
    } catch (err) {
      // ignore cleanup errors
    }
  });

  beforeEach(async () => {
    // reset items.json to original state before each test
    if (originalDataString != null) {
      await fs.writeFile(TEST_DATA_PATH, originalDataString, 'utf8');
    }
  });

  describe('GET /api/items', () => {
    it('should return paginated results', async () => {
      const page = 1;
      const limit = 5;
      const total = originalItems.length;
      const pages = Math.max(1, Math.ceil(total / limit));

      const res = await request(app).get(`/api/items?page=${page}&limit=${limit}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.items)).toBe(true);
      expect(res.body.items).toHaveLength(Math.min(limit, total));
      expect(res.body.pagination).toEqual({
        total,
        page,
        limit,
        pages
      });
    });

    it('should filter items by search query', async () => {
      const q = 'laptop';
      const matches = originalItems.filter(it =>
        (it.name || '').toString().toLowerCase().includes(q)
      );

      const res = await request(app).get(`/api/items?q=${encodeURIComponent(q)}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.items)).toBe(true);
      expect(res.body.items).toHaveLength(matches.length);
      if (matches.length > 0) {
        expect(res.body.items[0].name).toBe(matches[0].name);
      }
    });

    it('should handle empty search results', async () => {
      const q = 'fail';
      const matches = originalItems.filter(it =>
        (it.name || '').toString().toLowerCase().includes(q)
      );

      const res = await request(app).get(`/api/items?q=${encodeURIComponent(q)}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.items)).toBe(true);
      expect(matches.length).toBe(0);
      expect(res.body.items).toHaveLength(0);
      expect(res.body.pagination.total).toBe(0);
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return a single item by id', async () => {
      const first = originalItems[0];
      const res = await request(app).get(`/api/items/${first.id}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(first);
    });

    it('should return 404 for non-existent item', async () => {
      const maxId = originalItems.reduce((m, it) => Math.max(m, Number(it.id || 0)), 0);
      const res = await request(app).get('/api/items/6');

      expect(res.status).toBe(404);
      expect(res.body.error).toBeTruthy();
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item', async () => {
      const newItem = {
        name: 'Test Item',
        category: 'Test',
        price: 99.99
      };

      const res = await request(app).post('/api/items').send(newItem);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject(newItem);
      expect(res.body.id).toBeTruthy();

      const getAllItems = await request(app).get('/api/items?page=1&limit=1000');
      expect(getAllItems.body.items.some(item => item.name === newItem.name)).toBe(true);
    });
  });
});