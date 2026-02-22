import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { LinearGradient } from "expo-linear-gradient";

// Typewriter component: reveals text letter-by-letter.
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

const anomalyThreshold = 35; // Permanent anomaly threshold for LQM

const LQM_Live_Data_Chart = ({ navigation }) => {
  const [dataPoints, setDataPoints] = useState([]);
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [anomalyOccurred, setAnomalyOccurred] = useState(false);
  const [anomalyTimestamp, setAnomalyTimestamp] = useState(null);

  // Temporary anomaly states
  const [activeTempAnomaly, setActiveTempAnomaly] = useState(false);
  const [tempAnomalies, setTempAnomalies] = useState([]);
  const tempAnomalyTimeoutRef = useRef(null);
  const tempAnomalySchedulerRef = useRef(null);

  const intervalRef = useRef(null);

  // Array of "explanations" for critical times in your equation plotting
  const [explanations, setExplanations] = useState([
    {
      time: 20,
      title: "Equation Explanation #1",
      description:
        "At t=20s, the LQM shows moderate growth, mostly influenced by normal sin/cos fluctuations. No major anomaly yet.",
      isVisible: false
    },
    {
      time: 35,
      title: "Equation Explanation #2",
      description:
        "At t=35s, the exponent anomaly starts peaking. Notice the slight spike caused by e^-( (t-30)^2/8 ).",
      isVisible: false
    },
    {
      time: 50,
      title: "Potential Anomaly #1",
      description:
        "Around t=50s, the sinusoidal term plus the exponential anomaly cause a significant jump, nearing the threshold for permanent anomaly.",
      isVisible: false
    }
  ]);

  // Main LQM data update effect
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => {
          const newTime = prevTime + 1;
          // LQM calculation (unchanged)
          const sinComponent = Math.sin((2 * Math.PI * newTime) / 100);
          const cosComponent = Math.cos((2 * Math.PI * newTime) / 100);
          const anomaly = 1.5 * Math.exp(-((newTime - 30) ** 2) / 8);
          const error = Math.abs(2 * sinComponent + cosComponent) + anomaly;
          const fault =
            10 + 0.5 * Math.sin((2 * Math.PI * newTime) / 100);
          const rl =
            1 + 0.3 * Math.abs(-0.5 - 0.2 * Math.cos((2 * Math.PI * newTime) / 100));
          // If a temporary anomaly is active, apply a random multiplier.
          const multiplier = activeTempAnomaly ? 1 + 0.5 * Math.random() : 1;
          const LQM = error * fault * rl * multiplier;

          setDataPoints((prevData) => {
            const newData = [...prevData, { t: newTime, value: LQM }];
            // Keep last 100 seconds
            return newData.filter((dp) => dp.t > newTime - 100);
          });
          return newTime;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, activeTempAnomaly]);

  // Prepare chart data
  const chartLabels = dataPoints.map((dp) =>
    dp.t % 10 === 0 ? dp.t.toString() : ""
  );
  const values = dataPoints.map((dp) => dp.value);
  const chartData = {
    labels: chartLabels,
    datasets: [{ data: values, strokeWidth: 2 }]
  };

  const currentLQM =
    dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].value : 0;

  // Permanent anomaly check
  useEffect(() => {
    if (currentLQM > anomalyThreshold && !anomalyOccurred) {
      const now = new Date();
      const timestamp = now.toLocaleTimeString();
      setAnomalyTimestamp(timestamp);
      setAnomalyOccurred(true);
    }
  }, [currentLQM, anomalyOccurred]);

  // Schedule temporary anomalies after t=80
  useEffect(() => {
    if (time >= 80 && !tempAnomalySchedulerRef.current) {
      const scheduleNextTempAnomaly = () => {
        const delay = (Math.random() * (50 - 5) + 5) * 1000; // 5-50 seconds
        tempAnomalySchedulerRef.current = setTimeout(() => {
          if (Math.random() < 0.5) {
            triggerTempAnomaly();
          }
          tempAnomalySchedulerRef.current = null;
          scheduleNextTempAnomaly();
        }, delay);
      };
      scheduleNextTempAnomaly();
    }
    return () => {
      if (tempAnomalySchedulerRef.current) {
        clearTimeout(tempAnomalySchedulerRef.current);
      }
    };
  }, [time]);

  const triggerTempAnomaly = () => {
    setActiveTempAnomaly(true);
    const busNumber = Math.floor(Math.random() * 9) + 1;
    const now = new Date();
    const timestamp = now.toLocaleTimeString();
    const tempEvent = {
      bus: busNumber,
      timestamp: timestamp,
      text: `A temporary anomaly has occurred in Bus ${busNumber}. This transient event lasts ~10s, 
suggesting an overload due to high load demands. Monitor line conditions.`
    };
    setTempAnomalies((prev) => [...prev, tempEvent]);
    tempAnomalyTimeoutRef.current = setTimeout(() => {
      setActiveTempAnomaly(false);
      tempAnomalyTimeoutRef.current = null;
    }, 10000);
  };

  // Stop updates
  const handleStop = () => {
    setIsRunning(false);
  };

  // Permanent anomaly explanation
  const anomalyTextPermanent =
    "In the IEEE 9-Bus system, Bus 4 is a critical 115 kV node supplying power to Buses 5 and 6. The LQM indicates an overload or voltage spike. Maintaining Bus 4’s integrity is crucial. Elevated load on Buses 5 or 6 can cascade an overload back to Bus 4, risking system instability.";

  // Explanation Buttons: Appear when time >= explanation.time
  const handleShowExplanation = (index) => {
    setExplanations((prev) => {
      const newExp = [...prev];
      newExp[index].isVisible = true;
      return newExp;
    });
  };
  const handleCloseExplanation = (index) => {
    setExplanations((prev) => {
      const newExp = [...prev];
      newExp[index].isVisible = false;
      return newExp;
    });
  };

  return (
    <Modal visible={true} animationType="slide" transparent={false}>
      {/* Full-screen gradient */}
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
          {/* Single top bar with "Back" button and no extra button on the right */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.topButton}
              onPress={() => {
                // Go back to previous screen
                navigation?.goBack?.();
              }}
            >
              <Text style={styles.topButtonText}>&lt; Back</Text>
            </TouchableOpacity>
            <Text style={styles.screenTitle}>LQM Live Data Chart</Text>
            {/* Possibly leave an empty space on the right for symmetrical appearance */}
            <View style={{ width: 60 }} />
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
            showsVerticalScrollIndicator
          >
            <Text style={styles.title}>LQM with Sliding 100s Window</Text>

            <View style={styles.chartContainer}>
              <View style={styles.yAxisContainer}>
                <Text style={styles.yAxisLabel}>LQM Value</Text>
              </View>
              <View style={styles.chartInnerContainer}>
                <LineChart
                  data={{
                    labels: chartData.labels,
                    datasets: chartData.datasets
                  }}
                  width={Dimensions.get("window").width * 0.75}
                  height={250}
                  yAxisSuffix=""
                  formatYLabel={(val) => parseFloat(val).toFixed(2)}
                  chartConfig={{
                    backgroundColor: "#fff",
                    backgroundGradientFrom: "#f7f7f7",
                    backgroundGradientTo: "#e0e0e0",
                    decimalPlaces: 2,
                    color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: { borderRadius: 16 },
                    propsForDots: { r: "4", strokeWidth: "2", stroke: "#007bff" },
                    propsForBackgroundLines: { stroke: "#aaa", strokeWidth: 0.5 }
                  }}
                  bezier
                  style={styles.chartStyle}
                />
              </View>
            </View>

            <Text style={styles.xAxisLabel}>Time (seconds)</Text>
            <Text style={styles.chartExplanation}>
              This chart displays the LQM values for the last 100 seconds. Ticks on the x-axis appear every 10 seconds. The y-axis is in raw LQM units, truncated to two decimals.
            </Text>

            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: isRunning ? "#007bff" : "#aaa" }
              ]}
              onPress={handleStop}
              disabled={!isRunning}
            >
              <Text style={styles.actionButtonText}>
                {isRunning ? "Stop Updates" : "Stopped"}
              </Text>
            </TouchableOpacity>

            {/* Explanation Buttons for critical times */}
            <Text style={styles.explanationHeader}>Critical Points / Anomalies</Text>
            <View style={styles.explanationButtonsContainer}>
              {explanations
                .filter((exp) => time >= exp.time)
                .map((exp, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.explanationButton}
                    onPress={() => handleShowExplanation(index)}
                  >
                    <Text style={styles.explanationButtonText}>{exp.title}</Text>
                  </TouchableOpacity>
                ))}
            </View>

            {/* Explanation Popups */}
            {explanations.map((exp, index) => (
              <Modal
                key={index}
                visible={exp.isVisible}
                animationType="slide"
                transparent
              >
                <View style={styles.popupOverlay}>
                  <View style={styles.popupContainer}>
                    <Text style={styles.popupHeader}>{exp.title}</Text>
                    <Text style={styles.popupBody}>{exp.description}</Text>

                    {/* Symmetrical iOS-like button row */}
                    <View style={styles.popupButtonRow}>
                      <TouchableOpacity
                        style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                        onPress={() => handleCloseExplanation(index)}
                      >
                        <Text style={styles.popupButtonText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.popupButton}
                        onPress={() => handleCloseExplanation(index)}
                      >
                        <Text style={styles.popupButtonText}>OK</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>
            ))}

            {/* Permanent anomaly explanation */}
            {anomalyOccurred && (
              <View style={styles.anomalyContainer}>
                <Text style={styles.anomalyTitle}>Bus 4 Overload Explanation</Text>
                {anomalyTimestamp && (
                  <Text style={styles.timestamp}>
                    Anomaly Detected at: {anomalyTimestamp}
                  </Text>
                )}
                <Typewriter text={anomalyTextPermanent} style={styles.anomalyText} />
              </View>
            )}

            {/* Temporary anomalies */}
            {tempAnomalies.map((event, idx) => (
              <View key={idx} style={styles.anomalyContainer}>
                <Text style={styles.anomalyTitle}>
                  Temporary Anomaly in Bus {event.bus}
                </Text>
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
  gradientContainer: {
    flex: 1
  },
  mainContainer: {
    flex: 1,
    backgroundColor: "transparent"
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(245,245,245,0.7)",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingVertical: 10,
    paddingHorizontal: 16,
    justifyContent: "space-between"
  },
  topButton: {
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  topButtonText: {
    fontSize: 16,
    color: "#007BFF"
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333"
  },
  container: {
    flex: 1,
    backgroundColor: "transparent"
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center"
  },
  yAxisContainer: {
    transform: [{ rotate: "-90deg" }],
    position: "absolute",
    left: -50
  },
  yAxisLabel: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center"
  },
  chartInnerContainer: {
    marginLeft: 40
  },
  chartStyle: {
    marginVertical: 8,
    borderRadius: 16
  },
  xAxisLabel: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 4
  },
  chartExplanation: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    color: "#333"
  },
  actionButton: {
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600"
  },
  explanationHeader: {
    marginTop: 20,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    color: "#333"
  },
  explanationButtonsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 10
  },
  explanationButton: {
    backgroundColor: "#28a745",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    margin: 6
  },
  explanationButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600"
  },
  popupOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center"
  },
  popupContainer: {
    width: "85%",
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 12,
    padding: 16
  },
  popupHeader: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333"
  },
  popupBody: {
    fontSize: 14,
    color: "#444",
    marginBottom: 20
  },
  popupButtonRow: {
    flexDirection: "row",
    justifyContent: "space-evenly"
  },
  popupButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8
  },
  popupButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600"
  },
  anomalyContainer: {
    marginTop: 20,
    backgroundColor: "rgba(255,255,255,0.85)",
    padding: 12,
    borderRadius: 8
  },
  anomalyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#d9534f"
  },
  timestamp: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#666"
  },
  anomalyText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#333"
  }
});
