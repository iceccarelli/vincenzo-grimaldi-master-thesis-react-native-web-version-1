import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Button,
  Modal,
  TouchableOpacity,
  Platform
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

// Resource name constants
const MEMORY_LABEL = "Memory (MB)";
const NETWORK_LABEL = "Network (Mbps)";
const GPU_LABEL = "GPU (%)";

// Attack Time Window
const ATTACK_START = 30;
const ATTACK_END = 55;

// For demonstration. Adjust these as needed.
const MEM_PEAK = 35;
const NET_PEAK = 50;
const GPU_PEAK = 52;
const CPU_CORE_PEAKS = [45, 46, 47, 48]; // For up to 4 cores

const NORMAL_NETWORK = 10; // Mbps
const ATTACK_NETWORK = 120;
const NORMAL_GPU = 15;     // GPU usage in %
const ATTACK_GPU = 140;

const WINDOW_SIZE = 100;   // Display last 100s of data

function buildResourceNames(numCores) {
  // Memory, Network, GPU + CPU cores
  const resources = [MEMORY_LABEL, NETWORK_LABEL, GPU_LABEL];
  for (let i = 0; i < numCores; i++) {
    resources.push(`CPU Core ${i + 1} (%)`);
  }
  return resources;
}

function simulateCpuCoreUsage(time, coreIndex, normalUsage, attackUsage) {
  const start = ATTACK_START;
  const end = ATTACK_END;
  const peak = CPU_CORE_PEAKS[coreIndex] || CPU_CORE_PEAKS[CPU_CORE_PEAKS.length - 1];

  const isAttack = time >= start && time <= end;
  if (!isAttack) {
    return Math.floor(normalUsage + (Math.random() * 5 - 2.5));
  } else {
    let factor;
    if (time <= peak) {
      factor = (time - start) / (peak - start);
    } else {
      factor = (end - time) / (end - peak);
    }
    factor = Math.max(0, Math.min(factor, 1));
    return Math.floor(
      normalUsage + (attackUsage - normalUsage) * factor + (Math.random() * 5 - 2.5)
    );
  }
}

function simulateResource(resourceIndex, time, realMemoryMB, numCores) {
  if (resourceIndex === 0) {
    // Memory
    const isAttack = time >= ATTACK_START && time <= ATTACK_END;
    if (!isAttack) {
      // Normal
      if (realMemoryMB != null) {
        return Math.floor(realMemoryMB + (Math.random() * 2 - 1));
      } else {
        return Math.floor(10 + (Math.random() * 5 - 2.5));
      }
    } else {
      // Attack
      let factor;
      if (time <= MEM_PEAK) {
        factor = (time - ATTACK_START) / (MEM_PEAK - ATTACK_START);
      } else {
        factor = (ATTACK_END - time) / (ATTACK_END - MEM_PEAK);
      }
      factor = Math.max(0, Math.min(factor, 1));
      if (realMemoryMB != null) {
        const attackValue = realMemoryMB * 2.0;
        return Math.floor(
          realMemoryMB +
            (attackValue - realMemoryMB) * factor +
            (Math.random() * 5 - 2.5)
        );
      } else {
        return Math.floor(80 + (Math.random() * 5 - 2.5));
      }
    }
  } else if (resourceIndex === 1) {
    // Network
    const isAttack = time >= ATTACK_START && time <= ATTACK_END;
    if (!isAttack) {
      return Math.floor(NORMAL_NETWORK + (Math.random() * 5 - 2.5));
    } else {
      let factor;
      if (time <= NET_PEAK) {
        factor = (time - ATTACK_START) / (NET_PEAK - ATTACK_START);
      } else {
        factor = (ATTACK_END - time) / (ATTACK_END - NET_PEAK);
      }
      factor = Math.max(0, Math.min(factor, 1));
      return Math.floor(
        NORMAL_NETWORK +
          (ATTACK_NETWORK - NORMAL_NETWORK) * factor +
          (Math.random() * 5 - 2.5)
      );
    }
  } else if (resourceIndex === 2) {
    // GPU
    const isAttack = time >= ATTACK_START && time <= ATTACK_END;
    if (!isAttack) {
      return Math.floor(NORMAL_GPU + (Math.random() * 5 - 2.5));
    } else {
      let factor;
      if (time <= GPU_PEAK) {
        factor = (time - ATTACK_START) / (GPU_PEAK - ATTACK_START);
      } else {
        factor = (ATTACK_END - time) / (ATTACK_END - GPU_PEAK);
      }
      factor = Math.max(0, Math.min(factor, 1));
      return Math.floor(
        NORMAL_GPU + (ATTACK_GPU - NORMAL_GPU) * factor + (Math.random() * 5 - 2.5)
      );
    }
  } else {
    // CPU cores
    const coreIndex = resourceIndex - 3;
    return simulateCpuCoreUsage(time, coreIndex, 20, 150);
  }
}

function getColorForValue(value) {
  const min = 10;
  const max = 160;
  const normalized = (value - min) / (max - min);
  const red = Math.floor(normalized * 255);
  const green = Math.floor((1 - normalized) * 255);
  return `rgb(${red}, ${green}, 0)`;
}

function getGPUInfo() {
  if (Platform.OS === "web") {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (gl) {
        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        if (debugInfo) {
          const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          return { vendor, renderer };
        }
      }
    } catch (e) {
      return { vendor: "Unknown", renderer: "Unknown" };
    }
  }
  return { vendor: "Unknown", renderer: "Unknown" };
}

function getNetworkInfo() {
  if (Platform.OS === "web") {
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;
    if (connection) {
      return {
        effectiveType: connection.effectiveType || "unknown",
        downlink: connection.downlink ? connection.downlink + " Mbps" : "unknown",
        rtt: connection.rtt ? connection.rtt + " ms" : "unknown"
      };
    }
  }
  return { effectiveType: "unknown", downlink: "unknown", rtt: "unknown" };
}

const Multi_Core_Resource_Monitor = () => {
  const [visible, setVisible] = useState(true); // If you want this entire screen as a modal.
  const [browserInfo, setBrowserInfo] = useState({
    browser: "Unknown",
    memory: null,
    memoryLimit: null,
    cpuCores: Platform.OS === "web"
      ? navigator.hardwareConcurrency || 1
      : 4, // fallback for native
    gpu: Platform.OS === "web" ? getGPUInfo() : { vendor: "Unknown", renderer: "Unknown" },
    network: Platform.OS === "web" ? getNetworkInfo() : { effectiveType: "N/A", downlink: "N/A", rtt: "N/A" }
  });
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);

  const finalResources = buildResourceNames(browserInfo.cpuCores);

  const [data, setData] = useState(
    Array.from({ length: finalResources.length }, () => [])
  );

  // memoryRef for real-time memory usage
  const memoryRef = useRef(browserInfo.memory);

  // On web, gather browser info
  useEffect(() => {
    if (Platform.OS === "web") {
      const userAgent = window.navigator.userAgent;
      setBrowserInfo((prev) => ({ ...prev, browser: userAgent }));
    }
    // Poll memory usage if available
    if (Platform.OS === "web" && window.performance && window.performance.memory) {
      const memInterval = setInterval(() => {
        setBrowserInfo((prev) => ({
          ...prev,
          memory: window.performance.memory.usedJSHeapSize,
          memoryLimit: window.performance.memory.jsHeapSizeLimit
        }));
      }, 1000);
      return () => clearInterval(memInterval);
    }
  }, []);

  useEffect(() => {
    memoryRef.current = browserInfo.memory;
  }, [browserInfo.memory]);

  // Simulation
  useEffect(() => {
    if (!isPaused) {
      const interval = setInterval(() => {
        setTime((prevTime) => {
          const newTime = prevTime + 1;
          setData((prevData) => {
            return prevData.map((row, resourceIndex) => {
              const realMemoryMB = memoryRef.current
                ? memoryRef.current / (1024 * 1024)
                : null;
              const newValue = simulateResource(
                resourceIndex,
                newTime,
                realMemoryMB,
                browserInfo.cpuCores
              );
              const updatedRow = [...row, newValue];
              if (updatedRow.length > WINDOW_SIZE) updatedRow.shift();
              return updatedRow;
            });
          });
          return newTime;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPaused, browserInfo.cpuCores]);

  // X-axis
  const labelCount = data[0].length;
  const startTime = labelCount > 0 ? time - labelCount + 1 : 0;
  const timeLabels = Array.from({ length: labelCount }, (_, i) => startTime + i);

  const currentMemoryUsage = browserInfo.memory
    ? Math.floor(browserInfo.memory / (1024 * 1024))
    : data[0][data[0].length - 1] || 0;
  const currentNetwork = data[1][data[1].length - 1] || 0;
  const currentGPU = data[2][data[2].length - 1] || 0;

  // Explanation text
  let explanation = "";
  if (time < 30) {
    explanation = `Before overload: The browser runs normally, memory ~${currentMemoryUsage}MB. Network ~${NORMAL_NETWORK} Mbps, GPU ~${NORMAL_GPU}%. CPU usage stable.`;
  } else if (time <= 55) {
    explanation = `During overload (30–55s): High memory usage, GPU, network bursts up to ~${ATTACK_NETWORK} Mbps, CPU usage spiking across cores. Chart transitions to vivid red.`;
  } else {
    explanation = `After clearance: Overload subsides, memory usage returns near ${currentMemoryUsage} MB, network ~${NORMAL_NETWORK} Mbps, GPU back to ~${NORMAL_GPU}%. CPU usage normalizes.`;
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      {/** The entire screen uses a gradient background. */}
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
          <ScrollView
            contentContainerStyle={styles.innerContainer}
            style={{ flex: 1 }}
          >
            {/* Example top bar with symmetrical buttons if needed: 
                (We illustrate how you'd do an iOS-like symmetrical button row) */}
            <View style={styles.topBar}>
              <TouchableOpacity
                style={styles.topButton}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.topButtonText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.screenTitle}>Multi-Core Resource Monitor</Text>
              <TouchableOpacity
                style={styles.topButton}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.topButtonText}>OK</Text>
              </TouchableOpacity>
            </View>

            {/* Diagnostics info */}
            <View style={styles.diagnostics}>
              <Text style={styles.diagnosticsHeader}>System Diagnostics</Text>
              <Text style={styles.diagnosticsText}>
                <Text style={styles.bold}>Browser:</Text> {browserInfo.browser}
              </Text>
              <Text style={styles.diagnosticsText}>
                <Text style={styles.bold}>Memory Usage:</Text> {currentMemoryUsage} MB /{" "}
                {browserInfo.memoryLimit
                  ? (browserInfo.memoryLimit / (1024 * 1024)).toFixed(2)
                  : "N/A"}{" "}
                MB
              </Text>
              <Text style={styles.diagnosticsText}>
                <Text style={styles.bold}>CPU Cores:</Text> {browserInfo.cpuCores}
              </Text>
              <Text style={styles.diagnosticsText}>
                <Text style={styles.bold}>Network:</Text> {browserInfo.network.effectiveType} 
                (Downlink: {browserInfo.network.downlink}, RTT: {browserInfo.network.rtt})
              </Text>
              <Text style={styles.diagnosticsText}>
                <Text style={styles.bold}>GPU:</Text> {browserInfo.gpu.vendor} /{" "}
                {browserInfo.gpu.renderer}
              </Text>
              <Text style={styles.diagnosticsText}>
                <Text style={styles.bold}>Time:</Text> {time}s
              </Text>
            </View>

            {/* Explanation */}
            <View style={styles.explanationContainer}>
              <Text style={styles.explanationHeader}>Attack & Cascade Explanation</Text>
              <Text style={styles.explanationText}>{explanation}</Text>
            </View>

            {/* Chart Title */}
            <Text style={styles.header}>Browser Resource Usage (Live Heat Map)</Text>
            <Text style={styles.subtitle}>
              Displaying last {WINDOW_SIZE} seconds of data
            </Text>

            {/* Pause/Resume Button */}
            <View style={styles.pauseContainer}>
              <Button
                title={isPaused ? "Resume" : "Pause"}
                onPress={() => setIsPaused(!isPaused)}
              />
            </View>

            {/* Resource Rows */}
            <ScrollView horizontal style={styles.chartScroll}>
              <View>
                {/* Resource Data Rows */}
                <View style={styles.chartContainer}>
                  {data.map((row, resourceIndex) => (
                    <View key={resourceIndex} style={styles.row}>
                      <Text style={styles.resourceLabel}>
                        {finalResources[resourceIndex]}
                      </Text>
                      {row.map((value, cellIndex) => (
                        <View
                          key={cellIndex}
                          style={[styles.cell, { backgroundColor: getColorForValue(value) }]}
                        />
                      ))}
                    </View>
                  ))}
                </View>
                {/* X-axis labels */}
                <View style={styles.xAxis}>
                  {timeLabels.map((t, idx) => (
                    <Text key={idx} style={styles.xAxisLabel}>
                      {t % 5 === 0 ? t : ""}
                    </Text>
                  ))}
                </View>
              </View>
            </ScrollView>

            {/* Extra Explanation or Footer */}
            <Text style={styles.footerText}>
              CPU usage across all cores, memory usage in MB, network throughput in Mbps, 
              GPU usage in %. Overload from {ATTACK_START}s to {ATTACK_END}s.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
};

export default Multi_Core_Resource_Monitor;

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1
  },
  mainContainer: {
    flex: 1,
    backgroundColor: "transparent"
  },
  innerContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(245,245,245,0.7)",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingVertical: 10,
    justifyContent: "space-between"
  },
  topButton: {
    paddingHorizontal: 15,
    paddingVertical: 8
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
  diagnostics: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
    marginBottom: 20
  },
  diagnosticsHeader: {
    fontSize: 18,
    color: "#333",
    fontWeight: "700",
    marginBottom: 6
  },
  diagnosticsText: {
    fontSize: 14,
    color: "#444",
    marginBottom: 2
  },
  bold: {
    fontWeight: "700",
    color: "#222"
  },
  explanationContainer: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 20
  },
  explanationHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 6
  },
  explanationText: {
    fontSize: 14,
    color: "#444"
  },
  header: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center"
  },
  subtitle: {
    fontSize: 14,
    color: "#ddd",
    textAlign: "center",
    marginBottom: 10
  },
  pauseContainer: {
    alignSelf: "center",
    marginVertical: 10
  },
  chartScroll: {
    width: "100%",
    marginBottom: 20
  },
  chartContainer: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 }
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6
  },
  resourceLabel: {
    width: 120,
    fontSize: 13,
    color: "#222",
    fontWeight: "600",
    marginRight: 8
  },
  cell: {
    width: 8,
    height: 24,
    marginRight: 1,
    borderRadius: 2
  },
  xAxis: {
    flexDirection: "row",
    paddingLeft: 120,
    marginTop: 8
  },
  xAxisLabel: {
    width: 8,
    fontSize: 10,
    color: "#555",
    textAlign: "center",
    marginRight: 1
  },
  footerText: {
    fontSize: 12,
    color: "#ddd",
    textAlign: "center",
    marginTop: 10
  }
});
