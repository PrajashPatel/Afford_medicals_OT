import express from 'express';
const router = express.Router();
import 'dotenv/config';

import pkg from 'pg';
const { Client } = pkg;

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    port: 5432,
    password: process.env.DP_PASSWORD,
    database: 'scamdetdb'
});

client.connect()
.then(async () => {
    console.log('Connected to PostgreSQL database');

    // Stage 2: create table
    await client.query(`
        CREATE TABLE IF NOT EXISTS scam_trends (
            id SERIAL PRIMARY KEY,
            type VARCHAR(50),
            description TEXT,
            count INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Stage 3: index for optimization
    await client.query(`
        CREATE INDEX IF NOT EXISTS idx_type_count
        ON scam_trends(type, count DESC)
    `);

})
.catch(err => console.error('Connection error', err));


// ==========================
// Routes
// ==========================

// 🔹 Get top 10 trending
router.get('/trending', async (req, res) => {
    try {
        const result = await client.query(
            'SELECT * FROM scam_trends ORDER BY count DESC LIMIT 10'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});


// 🔹 Get by type
router.get('/trending/:type', async (req, res) => {
    try {
        const type = req.params.type;

        const result = await client.query(
            'SELECT * FROM scam_trends WHERE type = $1 ORDER BY count DESC',
            [type]
        );

        res.json(result.rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});


// 🔹 Insert new trend
router.post('/trending', async (req, res) => {
    try {
        const { type, description, count } = req.body;

        await client.query(
            'INSERT INTO scam_trends(type, description, count) VALUES($1, $2, $3)',
            [type, description, count || 1]
        );

        res.json({ message: "Inserted successfully" });

    } catch (err) {
        res.status(500).send(err.message);
    }
});


export default router;