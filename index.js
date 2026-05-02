import express from 'express';
import bodyParser from 'body-parser';
import {Log} from './logger.js';
import 'dotenv/config';
import { getSchedule } from "./vehicle.js";
import {getTopNotifications} from "./notification.js";
import router from './db.js';


const app = express();
const Port = 4000;
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/test-log", async (req, res) => {
    const result = await Log(
        "backend",
        "info",
        "route",
        "Test log from /test-log endpoint"
    );

    res.json({
        message: "Log sent",
        apiResponse: result
    });
});

app.get("/topNotifications", async (req, res) => {
    try {
        const data = await getTopNotifications();
        res.json(data);
    } catch {
        res.status(500).json({ error: "failed" });
    }
});

app.get("/schedule", async (req, res) => {
    const result = await getSchedule();
    res.json(result);
});

app.post("/notifications", async (req, res) => {
    const { type, message } = req.body;

    await client.query(
        "INSERT INTO notifications(type, message) VALUES($1, $2)",
        [type, message]
    );

    res.json({ message: "created" });
});

app.get("/notifications", async (req, res) => {
    const { type, unread } = req.query;

    let query = "SELECT * FROM notifications WHERE 1=1";
    let values = [];

    if (type) {
        values.push(type);
        query += ` AND type = $${values.length}`;
    }

    if (unread === "true") {
        query += " AND is_read = false";
    }

    query += " ORDER BY created_at DESC LIMIT 10";

    const result = await client.query(query, values);

    res.json(result.rows);
});

app.get("/notifications/top", async (req, res) => {
    const result = await client.query("SELECT * FROM notifications");

    const weight = {
        placement: 3,
        event: 2,
        result: 1
    };

    const sorted = result.rows
        .map(n => ({
            ...n,
            score:
                (weight[n.type] || 1) * 10 -
                new Date(n.created_at).getTime()
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

    res.json(sorted);
});




// app.use("/api", notificationRoutes);
// app.use("/api", vehicleRoutes);



app.listen(Port, () => {
    console.log(`server is running on port ${Port}`);
})