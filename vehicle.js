import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const BASE = "http://20.207.122.201/evaluation-service";

export async function getSchedule() {
    const headers = {
        Authorization: `Bearer ${process.env.LOG_API_TOKEN}`
    };

    const depots = await axios.get(`${BASE}/depots`, { headers });
    const vehicles = await axios.get(`${BASE}/vehicles`, { headers });

    const capacity = depots.data.depots[0].MechanicHours;
    const tasks = vehicles.data.vehicles;

  
    tasks.sort((a, b) => (b.Impact / b.Duration) - (a.Impact / a.Duration));

    let time = 0;
    let impact = 0;

    for (let t of tasks) {
        if (time + t.Duration <= capacity) {
            time += t.Duration;
            impact += t.Impact;
        }
    }

    return { capacity, impact };
}