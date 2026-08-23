import { mqttClient } from "../config/mqtt.js";
import redis from "../config/redis.js";

export function publishPurchaseStatus(requestId, status, data = {}) {
  const topic = `purchase/${requestId}`;

  mqttClient.publish(
    topic,
    JSON.stringify({
      requestId,
      status,
      ...data,
    }),
    {
      qos: 1,
    },
  );
}

export async function publishPurchaseStatusOnce(
  requestId,
  status,
  data = {}
) {
  const key = `purchase:mqtt:${requestId}:${status}`;

  try {
    const acquired = await redis.set(
      key,
      "1",
      "EX",
      60 * 60,
      "NX",
    );

    if (acquired !== "OK") {
      console.log(
        `[MQTT] Already published ${requestId}:${status}, skipping`,
      );

      return false;
    }

    await publishPurchaseStatus(
      requestId,
      status,
      data
    );

    return true;
  } catch (error) {
    console.error("[MQTT] CHECK PUBLISH ERROR", error);
    throw error;
  }
}
