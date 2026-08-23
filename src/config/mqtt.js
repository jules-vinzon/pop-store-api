import mqtt from "mqtt";

export const mqttClient = mqtt.connect(process.env.MQTT_URL);

mqttClient.on("connect", () => {
  console.log("[MQTT CONFIG]: CONNECTED");
});

mqttClient.on("error", (error) => {
  console.error("[MQTT CONFIG]: ERROR", error);
});