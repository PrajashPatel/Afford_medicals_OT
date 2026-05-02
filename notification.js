import axios from "axios";
import { Log } from "./logger.js";

const BASE_URL = "http://20.207.122.201/evaluation-service";

export async function getTopNotifications() {
    try {
        const res = await axios.get(`${BASE_URL}/notifications`, {
            headers: {
                Authorization: `Bearer ${process.env.LOG_API_TOKEN}`
            }
        });

        const data = res.data.notifications;

        // simple priority logic
        const weight = {
            placement: 3,
            event: 2,
            result: 1
        };

        const sorted = data
            .map(n => ({
                ...n,
                score:
                    weight[n.Type.toLowerCase()] * 10 -
                    new Date(n.Timestamp).getTime()
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);

        await Log("backend", "info", "service", "Fetched top notifications");

        return sorted;

    } catch (err) {
        await Log("backend", "error", "service", "Failed notifications");
        throw err;
    }
}