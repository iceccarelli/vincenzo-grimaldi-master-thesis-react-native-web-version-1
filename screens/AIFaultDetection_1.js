import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView,
  TextInput
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { LinearGradient } from "expo-linear-gradient";

const Typewriter = ({ text, style, letterDelay = 50 }) => {
  const [displayedText, setDisplayedText] = useState("");
  const letters = text.split("");

  useEffect(() => {
    setDisplayedText("");
    let currentLetterIndex = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + letters[currentLetterIndex]);
      currentLetterIndex++;
      if (currentLetterIndex >= letters.length) {
        clearInterval(interval);
      }
    }, letterDelay);
    return () => clearInterval(interval);
  }, [text, letterDelay]);

  return <Text style={style}>{displayedText}</Text>;
};

const anomalyThreshold = 35;
const OPENAI_API_KEY = null; // Set your OpenAI key to enable AI detection

const LQM_Live_Data_Chart = ({ navigation }) => {
  const [dataPoints, setDataPoints] = useState([]);
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [anomalyOccurred, setAnomalyOccurred] = useState(false);
  const [anomalyTimestamp, setAnomalyTimestamp] = useState(null);

  const [activeTempAnomaly, setActiveTempAnomaly] = useState(false);
  const [tempAnomalies, setTempAnomalies] = useState([]);
  const tempAnomalyTimeoutRef = useRef(null);
  const tempAnomalySchedulerRef = useRef(null);
  const intervalRef = useRef(null);

  const [ipAddress, setIpAddress] = useState("");
  const [aiFeedback, setAiFeedback] = useState("");

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => {
          const newTime = prevTime + 1;
          const sinComponent = Math.sin((2 * Math.PI * newTime) / 100);
          const cosComponent = Math.cos((2 * Math.PI * newTime) / 100);
          const anomaly = 1.5 * Math.exp(-((newTime - 30) ** 2) / 8);
          const error = Math.abs(2 * sinComponent + cosComponent) + anomaly;
          const fault = 10 + 0.5 * Math.sin((2 * Math.PI * newTime) / 100);
          const rl = 1 + 0.3 * Math.abs(-0.5 - 0.2 * Math.cos((2 * Math.PI * newTime) / 100));
          const multiplier = activeTempAnomaly ? 1 + 0.5 * Math.random() : 1;
          const LQM = error * fault * rl * multiplier;

          const updated = [...dataPoints, { t: newTime, value: LQM }];
          const filtered = updated.filter((dp) => dp.t > newTime - 100);
          setDataPoints(filtered);

          return newTime;
        });
      }, 1000);
    }
    return () => intervalRef.current && clearInterval(intervalRef.current);
  }, [isRunning, activeTempAnomaly]);

  useEffect(() => {
    if (!OPENAI_API_KEY || !ipAddress) return;
    const latest = dataPoints[dataPoints.length - 1];
    if (latest && latest.value > anomalyThreshold) {
      checkWithChatGPT(latest.value, ipAddress);
    }
  }, [dataPoints]);

  const checkWithChatGPT = async (value, ip) => {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: `Given the current LQM value ${value} and activity from IP ${ip}, could this indicate malicious behavior or system intrusion?`
            }
          ]
        })
      });
      const json = await res.json();
      const msg = json?.choices?.[0]?.message?.content;
      if (msg) setAiFeedback(msg);
    } catch (err) {
      setAiFeedback("Error reaching AI service.");
    }
  };

  const currentLQM = dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].value : 0;

  useEffect(() => {
    if (currentLQM > anomalyThreshold && !anomalyOccurred) {
      setAnomalyTimestamp(new Date().toLocaleTimeString());
      setAnomalyOccurred(true);
    }
  }, [currentLQM, anomalyOccurred]);

  const triggerTempAnomaly = () => {
    setActiveTempAnomaly(true);
    const busNumber = Math.floor(Math.random() * 9) + 1;
    const timestamp = new Date().toLocaleTimeString();
    const tempEvent = {
      bus: busNumber,
      timestamp,
      text: `A temporary anomaly has occurred in Bus ${busNumber}. This transient event lasts ~10s.`
    };
    setTempAnomalies((prev) => [...prev, tempEvent]);
    tempAnomalyTimeoutRef.current = setTimeout(() => setActiveTempAnomaly(false), 10000);
  };

  useEffect(() => {
    if (time >= 80 && !tempAnomalySchedulerRef.current) {
      const scheduleNextTempAnomaly = () => {
        const delay = (Math.random() * (50 - 5) + 5) * 1000;
        tempAnomalySchedulerRef.current = setTimeout(() => {
          if (Math.random() < 0.5) triggerTempAnomaly();
          tempAnomalySchedulerRef.current = null;
          scheduleNextTempAnomaly();
        }, delay);
      };
      scheduleNextTempAnomaly();
    }
    return () => clearTimeout(tempAnomalySchedulerRef.current);
  }, [time]);

  const anomalyTextPermanent =
    "In the IEEE 9-Bus system, Bus 4 is a critical 115 kV node supplying power to Buses 5 and 6. The LQM indicates an overload or voltage spike. Maintaining Bus 4’s integrity is crucial. Elevated load on Buses 5 or 6 can cascade an overload back to Bus 4, risking system instability.";

  return (
    <Modal visible={true} animationType="slide">
      <LinearGradient colors={["#5B86E5", "#36D1DC"]} style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.topButton} onPress={() => navigation?.goBack?.()}>
              <Text style={styles.topButtonText}>&lt; Back</Text>
            </TouchableOpacity>
            <Text style={styles.screenTitle}>LQM Live Data Chart</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            <Text style={styles.title}>LQM with Sliding 100s Window</Text>

            <View style={styles.chartContainer}>
              <LineChart
                data={{
                  labels: dataPoints.map((dp) => (dp.t % 10 === 0 ? dp.t.toString() : "")),
                  datasets: [{ data: dataPoints.map((dp) => dp.value) }]
                }}
                width={Dimensions.get("window").width * 0.9}
                height={250}
                chartConfig={{
                  backgroundGradientFrom: "#f7f7f7",
                  backgroundGradientTo: "#e0e0e0",
                  decimalPlaces: 2,
                  color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
                  labelColor: () => "#000",
                  propsForDots: { r: "4", strokeWidth: "2", stroke: "#007bff" }
                }}
                bezier
                style={styles.chartStyle}
              />
            </View>

            {OPENAI_API_KEY && (
              <View style={{ marginTop: 20 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 16 }}>IP for AI Monitoring:</Text>
                <TextInput
                  placeholder="Enter IP Address"
                  value={ipAddress}
                  onChangeText={setIpAddress}
                  style={{ backgroundColor: '#fff', padding: 10, borderRadius: 6, marginTop: 8 }}
                />
                {aiFeedback !== "" && (
                  <View style={styles.anomalyContainer}>
                    <Text style={styles.anomalyTitle}>AI Feedback:</Text>
                    <Typewriter text={aiFeedback} style={styles.anomalyText} />
                  </View>
                )}
              </View>
            )}

            {anomalyOccurred && (
              <View style={styles.anomalyContainer}>
                <Text style={styles.anomalyTitle}>Bus 4 Overload Explanation</Text>
                <Text style={styles.timestamp}>Anomaly Detected at: {anomalyTimestamp}</Text>
                <Typewriter text={anomalyTextPermanent} style={styles.anomalyText} />
              </View>
            )}

            {tempAnomalies.map((event, idx) => (
              <View key={idx} style={styles.anomalyContainer}>
                <Text style={styles.anomalyTitle}>Temporary Anomaly in Bus {event.bus}</Text>
                <Text style={styles.timestamp}>Detected at: {event.timestamp}</Text>
                <Typewriter text={event.text} style={styles.anomalyText} />
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
};

export default LQM_Live_Data_Chart;

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f0f0f0",
    padding: 10
  },
  topButton: { padding: 8 },
  topButtonText: { fontSize: 16, color: "#007BFF" },
  screenTitle: { fontSize: 18, fontWeight: "700" },
  title: { fontSize: 18, fontWeight: "700", textAlign: "center", marginBottom: 16 },
  chartContainer: { alignItems: "center" },
  chartStyle: { marginVertical: 8, borderRadius: 16 },
  anomalyContainer: { marginTop: 20, backgroundColor: "#fff", padding: 12, borderRadius: 8 },
  anomalyTitle: { fontSize: 16, fontWeight: "bold", color: "#d9534f" },
  anomalyText: { fontSize: 14, color: "#333", marginTop: 6 },
  timestamp: { fontSize: 12, color: "#888" }
});
