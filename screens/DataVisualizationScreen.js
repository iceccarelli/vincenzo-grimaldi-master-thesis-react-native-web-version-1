import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ScrollView,
  View,
  Animated,
  Text,
  StyleSheet,
  Dimensions,
  Platform,
  Modal,
  SafeAreaView,
  TouchableOpacity,
  Alert
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

/**
 * If on iOS/Android: "victory-native"
 * If on web (e.g. CRA or NextJS): "victory"
 */
const Victory = Platform.OS === "web" ? require("victory") : require("victory-native");
const { VictoryChart, VictoryAxis, VictoryLine, VictoryScatter, VictoryLabel } = Victory;

const { width: screenWidth } = Dimensions.get("window");
const COLORS = { textSecondary: "#333" };

// Reusable Card for each chart
const Card = ({ title, children }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {children}
  </View>
);

/**
 * Node Data Generators with lower variation.
 */
function genBus1Data() {
  return {
    node: "Bus1 (230 kV, SCC: 10 kA)",
    voltage: (230 + (Math.random() - 0.5) * 5).toFixed(2),
    scc: (10 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus2Data() {
  return {
    node: "Bus2 (230 kV, SCC: 12 kA)",
    voltage: (230 + (Math.random() - 0.5) * 5).toFixed(2),
    scc: (12 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus3Data() {
  return {
    node: "Bus3 (230 kV, SCC: 11 kA)",
    voltage: (230 + (Math.random() - 0.5) * 5).toFixed(2),
    scc: (11 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus4Data() {
  return {
    node: "Bus4 (115 kV, SCC: 8 kA)",
    voltage: (115 + (Math.random() - 0.5) * 3).toFixed(2),
    scc: (8 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus5Data() {
  return {
    node: "Bus5 (115 kV, SCC: 9 kA)",
    voltage: (115 + (Math.random() - 0.5) * 3).toFixed(2),
    scc: (9 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus6Data() {
  return {
    node: "Bus6 (115 kV, SCC: 7 kA)",
    voltage: (115 + (Math.random() - 0.5) * 3).toFixed(2),
    scc: (7 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus7Data() {
  return {
    node: "Bus7 (69 kV, SCC: 6 kA)",
    voltage: (69 + (Math.random() - 0.5) * 2).toFixed(2),
    scc: (6 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus8Data() {
  return {
    node: "Bus8 (69 kV, SCC: 7 kA)",
    voltage: (69 + (Math.random() - 0.5) * 2).toFixed(2),
    scc: (7 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genBus9Data() {
  return {
    node: "Bus9 (69 kV, SCC: 6 kA)",
    voltage: (69 + (Math.random() - 0.5) * 2).toFixed(2),
    scc: (6 + (Math.random() - 0.5) * 1).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genComp1Data() {
  return {
    node: "Comp1 (WLAN)",
    signalStrength: Math.floor(70 + (Math.random() - 0.5) * 10),
    bandwidthMbps: (10 + (Math.random() - 0.5) * 3).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genGen1Data() {
  return {
    node: "Gen1 (200 MVA)",
    generationMW: Math.floor(175 + (Math.random() - 0.5) * 20),
    mva: 200,
    time: new Date().toLocaleTimeString()
  };
}
function genGen2Data() {
  return {
    node: "Gen2 (150 MVA)",
    generationMW: Math.floor(125 + (Math.random() - 0.5) * 20),
    mva: 150,
    time: new Date().toLocaleTimeString()
  };
}
function genGen3Data() {
  return {
    node: "Gen3 (100 MVA)",
    generationMW: Math.floor(85 + (Math.random() - 0.5) * 10),
    mva: 100,
    time: new Date().toLocaleTimeString()
  };
}
function genGen4Data() {
  return {
    node: "Gen4 (100 MVA)",
    generationMW: Math.floor(75 + (Math.random() - 0.5) * 10),
    mva: 100,
    time: new Date().toLocaleTimeString()
  };
}
function genLoad1Data() {
  return {
    node: "Load1 (80 MW, 40 MVar)",
    consumptionMW: Math.floor(70 + (Math.random() - 0.5) * 10),
    consumptionMVar: Math.floor(40 + (Math.random() - 0.5) * 5),
    time: new Date().toLocaleTimeString()
  };
}
function genLoad2Data() {
  return {
    node: "Load2 (100 MW, 50 MVar)",
    consumptionMW: Math.floor(90 + (Math.random() - 0.5) * 10),
    consumptionMVar: Math.floor(50 + (Math.random() - 0.5) * 5),
    time: new Date().toLocaleTimeString()
  };
}
function genLoad3Data() {
  return {
    node: "Load3 (120 MW, 60 MVar)",
    consumptionMW: Math.floor(110 + (Math.random() - 0.5) * 10),
    consumptionMVar: Math.floor(60 + (Math.random() - 0.5) * 5),
    time: new Date().toLocaleTimeString()
  };
}
function genT1Data() {
  return {
    node: "T1 (150 MVA)",
    loadMVA: Math.floor(125 + (Math.random() - 0.5) * 10),
    temperatureC: (50 + (Math.random() - 0.5) * 3).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genT2Data() {
  return {
    node: "T2 (120 MVA)",
    loadMVA: Math.floor(80 + (Math.random() - 0.5) * 10),
    temperatureC: (50 + (Math.random() - 0.5) * 3).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genT3Data() {
  return {
    node: "T3 (90 MVA)",
    loadMVA: Math.floor(70 + (Math.random() - 0.5) * 10),
    temperatureC: (45 + (Math.random() - 0.5) * 3).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}
function genT4Data() {
  return {
    node: "T4 (100 MVA)",
    loadMVA: Math.floor(60 + (Math.random() - 0.5) * 10),
    temperatureC: (45 + (Math.random() - 0.5) * 3).toFixed(2),
    time: new Date().toLocaleTimeString()
  };
}

// Node definitions remain the same
const nodeDefinitions = [
  { label: "Bus1", generateFn: genBus1Data },
  { label: "Bus2", generateFn: genBus2Data },
  { label: "Bus3", generateFn: genBus3Data },
  { label: "Bus4", generateFn: genBus4Data },
  { label: "Bus5", generateFn: genBus5Data },
  { label: "Bus6", generateFn: genBus6Data },
  { label: "Bus7", generateFn: genBus7Data },
  { label: "Bus8", generateFn: genBus8Data },
  { label: "Bus9", generateFn: genBus9Data },
  { label: "Comp1", generateFn: genComp1Data },
  { label: "Gen1", generateFn: genGen1Data },
  { label: "Gen2", generateFn: genGen2Data },
  { label: "Gen3", generateFn: genGen3Data },
  { label: "Gen4", generateFn: genGen4Data },
  { label: "Load1", generateFn: genLoad1Data },
  { label: "Load2", generateFn: genLoad2Data },
  { label: "Load3", generateFn: genLoad3Data },
  { label: "T1", generateFn: genT1Data },
  { label: "T2", generateFn: genT2Data },
  { label: "T3", generateFn: genT3Data },
  { label: "T4", generateFn: genT4Data }
];

export default function DataVisualization() {
  const navigation = useNavigation();

  // Keep entire screen in a modal
  const [visible, setVisible] = useState(true);
  // Show "Nodes & Architecture"
  const [showNodesPopup, setShowNodesPopup] = useState(true);

  // The original 4 chart lines
  const [chartData, setChartData] = useState({
    bus4Voltage: [],
    bus5Voltage: [],
    bus6Voltage: [],
    overallPower: []
  });

  // Extended data for each new node
  const [extendedData, setExtendedData] = useState({
    bus1Voltage: [],
    bus2Voltage: [],
    bus3Voltage: [],
    bus7Voltage: [],
    bus8Voltage: [],
    bus9Voltage: [],
    gen1MW: [],
    gen2MW: [],
    gen3MW: [],
    gen4MW: [],
    load1MW: [],
    load2MW: [],
    load3MW: [],
    t1MVA: [],
    t2MVA: [],
    t3MVA: [],
    t4MVA: []
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const animValues = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0)
  ]);

  const updateInterval = 350; 
  const windowDuration = 30000; 
  const numPoints = Math.floor(windowDuration / updateInterval);

  useFocusEffect(
    React.useCallback(() => {
      setVisible(true);
      // Reset original 4 lines
      setChartData({
        bus4Voltage: [],
        bus5Voltage: [],
        bus6Voltage: [],
        overallPower: []
      });
      // Reset extended lines
      setExtendedData({
        bus1Voltage: [],
        bus2Voltage: [],
        bus3Voltage: [],
        bus7Voltage: [],
        bus8Voltage: [],
        bus9Voltage: [],
        gen1MW: [],
        gen2MW: [],
        gen3MW: [],
        gen4MW: [],
        load1MW: [],
        load2MW: [],
        load3MW: [],
        t1MVA: [],
        t2MVA: [],
        t3MVA: [],
        t4MVA: []
      });

      fadeAnim.setValue(0);
      animValues.current.forEach((anim) => anim.setValue(0));

      const chartIntId = setInterval(() => {
        const mock = generateChartMock();
        setChartData((prev) => ({
          bus4Voltage: [...prev.bus4Voltage, mock.bus4Voltage].slice(-numPoints),
          bus5Voltage: [...prev.bus5Voltage, mock.bus5Voltage].slice(-numPoints),
          bus6Voltage: [...prev.bus6Voltage, mock.bus6Voltage].slice(-numPoints),
          overallPower: [...prev.overallPower, mock.overallPower].slice(-numPoints)
        }));

        // Fill extended lines with tighter data variations
        setExtendedData((old) => {
          const newData = { ...old };
          newData.bus1Voltage = [...newData.bus1Voltage, Math.floor(230 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.bus2Voltage = [...newData.bus2Voltage, Math.floor(230 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.bus3Voltage = [...newData.bus3Voltage, Math.floor(230 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.bus7Voltage = [...newData.bus7Voltage, Math.floor(69 + (Math.random()-0.5)*2)].slice(-numPoints);
          newData.bus8Voltage = [...newData.bus8Voltage, Math.floor(69 + (Math.random()-0.5)*2)].slice(-numPoints);
          newData.bus9Voltage = [...newData.bus9Voltage, Math.floor(69 + (Math.random()-0.5)*2)].slice(-numPoints);
          newData.gen1MW = [...newData.gen1MW, Math.floor(175 + (Math.random()-0.5)*20)].slice(-numPoints);
          newData.gen2MW = [...newData.gen2MW, Math.floor(125 + (Math.random()-0.5)*20)].slice(-numPoints);
          newData.gen3MW = [...newData.gen3MW, Math.floor(85 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.gen4MW = [...newData.gen4MW, Math.floor(75 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.load1MW = [...newData.load1MW, Math.floor(70 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.load2MW = [...newData.load2MW, Math.floor(90 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.load3MW = [...newData.load3MW, Math.floor(110 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.t1MVA = [...newData.t1MVA, Math.floor(125 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.t2MVA = [...newData.t2MVA, Math.floor(100 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.t3MVA = [...newData.t3MVA, Math.floor(80 + (Math.random()-0.5)*10)].slice(-numPoints);
          newData.t4MVA = [...newData.t4MVA, Math.floor(90 + (Math.random()-0.5)*10)].slice(-numPoints);
          return newData;
        });
      }, updateInterval);

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true
      }).start();

      Animated.stagger(
        350,
        animValues.current.map((anim) =>
          Animated.timing(anim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true
          })
        )
      ).start();

      return () => {
        clearInterval(chartIntId);
        setChartData({
          bus4Voltage: [],
          bus5Voltage: [],
          bus6Voltage: [],
          overallPower: []
        });
        setExtendedData({
          bus1Voltage: [],
          bus2Voltage: [],
          bus3Voltage: [],
          bus7Voltage: [],
          bus8Voltage: [],
          bus9Voltage: [],
          gen1MW: [],
          gen2MW: [],
          gen3MW: [],
          gen4MW: [],
          load1MW: [],
          load2MW: [],
          load3MW: [],
          t1MVA: [],
          t2MVA: [],
          t3MVA: [],
          t4MVA: []
        });
      };
    }, [fadeAnim, animValues, numPoints])
  );

  function generateChartMock() {
    const bus4Voltage = Math.floor(235 + (Math.random() - 0.5) * 6);
    const bus5Voltage = Math.floor(230 + (Math.random() - 0.5) * 6);
    const bus6Voltage = Math.floor(245 + (Math.random() - 0.5) * 6);
    const overallPower = Math.floor(1300 + (Math.random() - 0.5) * 100);
    return { bus4Voltage, bus5Voltage, bus6Voltage, overallPower };
  }

  // Node data states for the popups
  const [nodePopups, setNodePopups] = useState(() =>
    Object.fromEntries(
      nodeDefinitions.map((nd) => [nd.label, { visible: false, data: [] }])
    )
  );

  // Node data poll
  useFocusEffect(
    React.useCallback(() => {
      const nodeIntId = setInterval(() => {
        setNodePopups((prev) => {
          const newState = { ...prev };
          nodeDefinitions.forEach((nd) => {
            const currentData = newState[nd.label]?.data || [];
            newState[nd.label] = {
              ...newState[nd.label],
              data: [...currentData, nd.generateFn()]
            };
          });
          return newState;
        });
      }, 3000);
      return () => {
        clearInterval(nodeIntId);
      };
    }, [])
  );

  const openNodePopup = (label) => {
    setNodePopups((prev) => ({
      ...prev,
      [label]: { ...prev[label], visible: true }
    }));
    setShowNodesPopup(false);
  };

  const handleDownloadTxt = useCallback((nodeLabel, nodeData) => {
    const fileName = `${nodeLabel}_Data.txt`;
    const fileContent = nodeData
      .map(
        (item, idx) =>
          `Node ${nodeLabel}:\nData ${idx + 1} (Generated ${item.time}):\n${JSON.stringify(
            item,
            null,
            2
          )}\n`
      )
      .join("\n");

    if (Platform.OS === "web") {
      const blob = new Blob([fileContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } else {
      (async () => {
        try {
          const directory =
            Platform.OS === "android"
              ? FileSystem.cacheDirectory
              : FileSystem.documentDirectory;
          const fileUri = directory + fileName;
          await FileSystem.writeAsStringAsync(fileUri, fileContent, {
            encoding: FileSystem.EncodingType.UTF8
          });
          const fileInfo = await FileSystem.getInfoAsync(fileUri);
          if (!fileInfo.exists) {
            Alert.alert("Error", "File could not be created.");
            return;
          }
          const canShare = await Sharing.isAvailableAsync();
          if (canShare) {
            await Sharing.shareAsync(fileUri, {
              mimeType: "text/plain",
              dialogTitle: `Download Data for ${nodeLabel}`
            });
          } else {
            Alert.alert("File Saved", `File saved to ${fileUri}`);
          }
        } catch (error) {
          Alert.alert("Error", "Failed to download file: " + error.message);
        }
      })();
    }
  }, []);

  const renderNodePopup = (nodeLabel) => {
    const { visible: nodeVisible, data: nodeData } = nodePopups[nodeLabel] || {};
    if (!nodeVisible) return null;
    return (
      <Modal
        key={nodeLabel}
        visible={nodeVisible}
        animationType="slide"
        transparent={false}
      >
        <SafeAreaView style={styles.popupContainer}>
          <View style={styles.popupHeader}>
            <Text style={styles.popupTitle}>{nodeLabel} Data Log</Text>
          </View>
          <ScrollView style={{ flex: 1, padding: 16 }}>
            <Text style={{ fontSize: 12, color: "#333" }}>
              {JSON.stringify(nodeData, null, 2)}
            </Text>
          </ScrollView>
          <View style={styles.popupButtonContainer}>
            <TouchableOpacity
              style={styles.popupButton}
              onPress={() => handleDownloadTxt(nodeLabel, nodeData)}
            >
              <Text style={styles.popupButtonText}>Download TXT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.popupButton}
              onPress={() =>
                setNodePopups((prev) => ({
                  ...prev,
                  [nodeLabel]: { ...prev[nodeLabel], visible: false }
                }))
              }
            >
              <Text style={styles.popupButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    );
  };

  const renderNodesArchitecturePopup = () => (
    <Modal visible={showNodesPopup} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.popupContainer}>
        <View style={styles.popupHeader}>
          <Text style={styles.popupTitle}>Nodes & Architecture</Text>
        </View>
        <ScrollView style={{ flex: 1, padding: 16 }}>
          <Text style={styles.popupText}>
            Select a node below. Data is generated every 3 seconds for that node. 
            Press the button to see its data log.
          </Text>
          {nodeDefinitions.map((nd) => (
            <TouchableOpacity
              key={nd.label}
              style={styles.nodeButton}
              onPress={() => openNodePopup(nd.label)}
            >
              <Text style={styles.nodeButtonText}>{nd.label}</Text>
            </TouchableOpacity>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
        <View style={styles.popupButtonContainer}>
          <TouchableOpacity
            style={styles.popupButton}
            onPress={() => setShowNodesPopup(false)}
          >
            <Text style={styles.popupButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  // Convert array to Victory data
  const transformData = (arr) => {
    const now = Date.now();
    return arr.map((val, i) => {
      const t = new Date(now - (arr.length - i - 1) * updateInterval);
      return { x: t, y: val };
    });
  };

  // Reusable chart
  const renderChartCard = (title, arr, domain, unitLabel, animValue) => (
    <Animated.View
      style={{
        opacity: animValue,
        transform: [
          {
            translateY: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0]
            })
          }
        ]
      }}
    >
      <Card title={title}>
        <View style={styles.centerContent}>
          <VictoryChart
            width={screenWidth - 40}
            height={250}
            domain={domain}
            padding={{ top: 30, bottom: 40, left: 80, right: 20 }}
          >
            <VictoryAxis
              dependentAxis
              style={{
                tickLabels: { fontSize: 10, fill: "#333" },
                axis: { stroke: "#666" },
                grid: { stroke: "#ccc", strokeDasharray: "4,4" }
              }}
              label={unitLabel}
              axisLabelComponent={<VictoryLabel dy={-30} style={{ fontSize: 12, fill: "#333" }} />}
            />
            <VictoryAxis
              label="Time"
              domain={{ x: [new Date(Date.now() - windowDuration), new Date()] }}
              tickFormat={(t) => new Date(t).toLocaleTimeString([], { hour12: false })}
              tickCount={5}
              style={{
                axisLabel: { padding: 30, fill: COLORS.textSecondary, fontSize: 12 },
                tickLabels: { fontSize: 10, fill: COLORS.textSecondary, angle: -30, textAnchor: "end" },
                axis: { stroke: "#666" },
                grid: { stroke: "#ccc", strokeDasharray: "4,4" }
              }}
            />
            <VictoryLine
              data={transformData(arr)}
              style={{ data: { stroke: "#c43a31", strokeWidth: 2 } }}
            />
            <VictoryScatter
              data={transformData(arr)}
              size={3}
              style={{ data: { fill: "#c43a31" } }}
            />
          </VictoryChart>
        </View>
      </Card>
    </Animated.View>
  );

  const extendedCharts = () => {
    // Extended definitions with tightened ranges for realistic data
    const extendedDefs = [
      {
        title: "Bus1 Voltage",
        data: extendedData.bus1Voltage,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [225, 235] },
        unitLabel: " V"
      },
      {
        title: "Bus2 Voltage",
        data: extendedData.bus2Voltage,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [225, 235] },
        unitLabel: " V"
      },
      {
        title: "Bus3 Voltage",
        data: extendedData.bus3Voltage,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [225, 235] },
        unitLabel: " V"
      },
      {
        title: "Bus7 Voltage",
        data: extendedData.bus7Voltage,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [68, 70] },
        unitLabel: " V"
      },
      {
        title: "Bus8 Voltage",
        data: extendedData.bus8Voltage,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [68, 70] },
        unitLabel: " V"
      },
      {
        title: "Bus9 Voltage",
        data: extendedData.bus9Voltage,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [68, 70] },
        unitLabel: " V"
      },
      {
        title: "Gen1 MW",
        data: extendedData.gen1MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [165, 185] },
        unitLabel: " MW"
      },
      {
        title: "Gen2 MW",
        data: extendedData.gen2MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [115, 135] },
        unitLabel: " MW"
      },
      {
        title: "Gen3 MW",
        data: extendedData.gen3MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [80, 90] },
        unitLabel: " MW"
      },
      {
        title: "Gen4 MW",
        data: extendedData.gen4MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [70, 80] },
        unitLabel: " MW"
      },
      {
        title: "Load1 MW",
        data: extendedData.load1MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [65, 75] },
        unitLabel: " MW"
      },
      {
        title: "Load2 MW",
        data: extendedData.load2MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [85, 95] },
        unitLabel: " MW"
      },
      {
        title: "Load3 MW",
        data: extendedData.load3MW,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [105, 115] },
        unitLabel: " MW"
      },
      {
        title: "T1 MVA",
        data: extendedData.t1MVA,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [120, 130] },
        unitLabel: " MVA"
      },
      {
        title: "T2 MVA",
        data: extendedData.t2MVA,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [95, 105] },
        unitLabel: " MVA"
      },
      {
        title: "T3 MVA",
        data: extendedData.t3MVA,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [75, 85] },
        unitLabel: " MVA"
      },
      {
        title: "T4 MVA",
        data: extendedData.t4MVA,
        domain: { x: [new Date(Date.now() - windowDuration), new Date()], y: [85, 95] },
        unitLabel: " MVA"
      }
    ];

    return extendedDefs.map((chartDef, index) => (
      <Animated.View key={chartDef.title} style={{ opacity: fadeAnim }}>
        {renderChartCard(
          chartDef.title,
          chartDef.data,
          chartDef.domain,
          chartDef.unitLabel,
          fadeAnim
        )}
      </Animated.View>
    ));
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
          {/* "Nodes & Architecture" popup */}
          {renderNodesArchitecturePopup()}
          {/* Each node's popup if open */}
          {Object.keys(nodePopups).map((nodeLabel) => renderNodePopup(nodeLabel))}

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => {
                setVisible(false);
                navigation.goBack();
              }}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Data Visualization</Text>
          </View>

          <ScrollView style={styles.scrollArea}>
            <Text style={styles.title}>
              Real-Time Voltage &amp; Power Visualization (30-Second Window)
            </Text>
            {/* Button to open the node diagram */}
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <TouchableOpacity
                style={[styles.popupButton, { backgroundColor: "#4CAF50" }]}
                onPress={() => setShowNodesPopup(true)}
              >
                <Text style={styles.popupButtonText}>Show Node Diagram</Text>
              </TouchableOpacity>
            </View>

            {/* The original 4 chart cards */}
            <Animated.View style={{ opacity: fadeAnim }}>
              {renderChartCard(
                "Bus 4 Voltage",
                chartData.bus4Voltage,
                { x: [new Date(Date.now() - windowDuration), new Date()], y: [200, 300] },
                " V",
                animValues.current[0]
              )}
              {renderChartCard(
                "Bus 5 Voltage",
                chartData.bus5Voltage,
                { x: [new Date(Date.now() - windowDuration), new Date()], y: [200, 300] },
                " V",
                animValues.current[1]
              )}
              {renderChartCard(
                "Bus 6 Voltage",
                chartData.bus6Voltage,
                { x: [new Date(Date.now() - windowDuration), new Date()], y: [200, 300] },
                " V",
                animValues.current[2]
              )}
              {renderChartCard(
                "Overall Power (Bus 5 & Bus 6)",
                chartData.overallPower,
                { x: [new Date(Date.now() - windowDuration), new Date()], y: [900, 1600] },
                " W",
                animValues.current[3]
              )}
            </Animated.View>

            {/* Extended charts for all other nodes */}
            <Text style={[styles.title, { fontSize: 20, marginTop: 30 }]}>
              Extended Node Charts
            </Text>
            {extendedCharts()}
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

// Styles remain as defined:
const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1
  },
  mainContainer: {
    flex: 1,
    backgroundColor: "transparent"
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: "rgba(245, 245, 245, 0.7)",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd"
  },
  backButton: {
    padding: 5,
    marginRight: 10
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333"
  },
  scrollArea: {
    flex: 1,
    backgroundColor: "transparent",
    padding: 20
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginVertical: 20,
    color: "#fff"
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
    color: "#222"
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center"
  },
  popupContainer: {
    flex: 1,
    backgroundColor: "#fff"
  },
  popupHeader: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    alignItems: "center",
    backgroundColor: "#f0f0f0"
  },
  popupTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333"
  },
  popupText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 10
  },
  popupButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#ccc"
  },
  popupButton: {
    backgroundColor: "#1E90FF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 5
  },
  popupButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600"
  },
  nodeButton: {
    backgroundColor: "#FFA500",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginVertical: 6
  },
  nodeButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600"
  }
});
