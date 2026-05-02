import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const LOG_API = "http://20.207.122.201/evaluation-service/logs";

export async function Log(stack, level, pkg, message) {
    try {
        const res = await axios.post(
            LOG_API,
            { stack, level, package: pkg, message },
            {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.LOG_API_TOKEN}`
                }
            }
        );

        console.log("LogID:", res.data.logID);
        return res.data;

    } catch (err) {
        console.log("Logging failed:", err.response?.data || err.message);
    }
}