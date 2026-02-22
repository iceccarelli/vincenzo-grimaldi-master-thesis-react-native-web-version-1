import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Modal,
  TouchableOpacity,
  SafeAreaView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient"; // expo-linear-gradient for web + mobile
import Svg from "react-native-svg";

/** Dynamically require Victory components based on platform **/
const Victory = Platform.OS === "web" ? require("victory") : require("victory-native");
const {
  VictoryChart,
  VictoryPolarAxis,
  VictoryLine,
  VictoryScatter,
  VictoryAxis,
  VictoryLegend,
  VictoryGroup,
  VictoryBar,
} = Victory;

export default function Comparative_Anomaly_Detection_Methods() {
  const navigation = useNavigation();
  const screenWidth = Dimensions.get("window").width;
  const chartHeight = 220;

  // Modal visibility (initially true).
  const [visible, setVisible] = useState(true);

  // Four methods + their target detection rates
  const targets = {
    Regression: 85,
    NeuralNet: 80,
    "RL-Policy": 60,
    Hybrid: 90,
  };

  
  const references = {
    NeuralNet: 93,
    "RL-Policy": 75,
    Hybrid: 98,
  };

  const [results, setResults] = useState({
    Regression: 0,
    NeuralNet: 0,
    "RL-Policy": 0,
    Hybrid: 0,
  });

  const [angles, setAngles] = useState({
    Regression: 0,
    NeuralNet: 0,
    "RL-Policy": 0,
    Hybrid: 0,
  });

  const [waveforms, setWaveforms] = useState({
    Regression: [],
    NeuralNet: [],
    "RL-Policy": [],
    Hybrid: [],
  });

  useEffect(() => {
    let t = 0;
    const interval = setInterval(() => {
      t += 0.5; 
      const regressionVal = 0.5 * t * t + 3.5 * t;         // f(x) = 0.5x² + 3.5x
      const neuralVal = 80 * (1 - Math.exp(-0.5 * t));     // f(x) = 80(1 - e^{-0.5x})
      const rlVal = 60 * (1 - Math.exp(-0.5 * t));         // f(x) = 60(1 - e^{-0.5x})
      const hybridVal = 90 * (1 - Math.exp(-0.5 * t));     // f(x) = 90(1 - e^{-0.5x})

      
      setResults({
        Regression: Math.min(regressionVal, targets.Regression),
        NeuralNet: Math.min(neuralVal, targets.NeuralNet),
        "RL-Policy": Math.min(rlVal, targets["RL-Policy"]),
        Hybrid: Math.min(hybridVal, targets.Hybrid),
      });

      // Compute angles => rotate each method's phasor from 0..360
      const angleDegrees = (36 * t) % 360;
      setAngles({
        Regression: angleDegrees,
        NeuralNet: angleDegrees,
        "RL-Policy": angleDegrees,
        Hybrid: angleDegrees,
      });

      setWaveforms((prev) => ({
        Regression: [...prev.Regression, { x: t, y: regressionVal }],
        NeuralNet: [...prev.NeuralNet, { x: t, y: neuralVal }],
        "RL-Policy": [...prev["RL-Policy"], { x: t, y: rlVal }],
        Hybrid: [...prev.Hybrid, { x: t, y: hybridVal }],
      }));

      if (t >= 10) {
        clearInterval(interval);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const overallResultData = [
    { x: "Regression", y: results.Regression },
    { x: "NeuralNet", y: results.NeuralNet },
    { x: "RL-Policy", y: results["RL-Policy"] },
    { x: "Hybrid", y: results.Hybrid },
  ];
  const overallReferenceData = [
    { x: "Regression", y: 0, dummy: true }, // no reference
    { x: "NeuralNet", y: references.NeuralNet },
    { x: "RL-Policy", y: references["RL-Policy"] },
    { x: "Hybrid", y: references.Hybrid },
  ];

  const PhasorChart = ({ method }) => {
    const amplitude = results[method]; // radius
    const angle = angles[method];      // rotation angle

    const phasorData = [
      { x: angle, y: 0 },
      { x: angle + 0.1, y: amplitude },
    ];

    const targetData = [{ x: angle, y: targets[method] }];

    let refData = [];
    if (references[method] !== undefined) {
      refData = [{ x: angle, y: references[method] }];
    }

    return (
      <Svg width={screenWidth * 0.45} height={chartHeight}>
        <VictoryChart
          polar
          standalone={false}
          domain={{ x: [0, 360], y: [0, 100] }}
          width={screenWidth * 0.45}
          height={chartHeight}
          padding={{ top: 30, bottom: 30, left: 30, right: 30 }}
        >
          <VictoryPolarAxis
            dependentAxis
            tickFormat={(t) => `${t}%`}
            style={{ tickLabels: { fontSize: 9, fill: "#fff" } }}
          />
          <VictoryPolarAxis style={{ tickLabels: { fontSize: 9, fill: "#fff" } }} />

          {/* Red rotating phasor line */}
          <VictoryLine
            data={phasorData}
            style={{ data: { stroke: "red", strokeWidth: 3 } }}
          />
          {/* Green target marker */}
          <VictoryScatter data={targetData} size={4} style={{ data: { fill: "green" } }} />
          {/* Blue reference marker */}
          {refData.length > 0 && (
            <VictoryScatter data={refData} size={4} style={{ data: { fill: "blue" } }} />
          )}
        </VictoryChart>
      </Svg>
    );
  };

  const AmplitudeChart = ({ method }) => {
    const data = waveforms[method] || [];
    return (
      <Svg width={screenWidth * 0.45} height={chartHeight}>
        <VictoryChart
          standalone={false}
          width={screenWidth * 0.45}
          height={chartHeight}
          domain={{ x: [0, 10], y: [0, 100] }}
          padding={{ top: 30, bottom: 30, left: 40, right: 30 }}
        >
          <VictoryAxis
            label="Time"
            style={{
              axisLabel: { padding: 25, fontSize: 10, fill: "#fff" },
              tickLabels: { fontSize: 9, fill: "#fff" },
            }}
          />
          <VictoryAxis
            dependentAxis
            label="Amplitude"
            style={{
              axisLabel: { padding: 30, fontSize: 10, fill: "#fff" },
              tickLabels: { fontSize: 9, fill: "#fff" },
            }}
          />
          <VictoryLine data={data} style={{ data: { stroke: "#eee", strokeWidth: 2 } }} />
        </VictoryChart>
      </Svg>
    );
  };

  const PhasorAmplitudeRow = ({ method, title }) => (
    <>
      <Text style={styles.subheader}>{title}</Text>
      <View style={styles.phasorRow}>
        <PhasorChart method={method} />
        <AmplitudeChart method={method} />
      </View>
      <View style={{ marginBottom: 16 }} />
    </>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      {/** Wrap everything in a LinearGradient */}
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
          {/* Custom Header */}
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
            <Text style={styles.headerTitle}>Comparative Anomaly Detection</Text>
          </View>

          <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={styles.screenHeader}>Comparative Anomaly Detection Methods</Text>
            <Text style={styles.description}>
              This screen shows a rotating phasor representation (left) and amplitude/time chart
              (right) for each anomaly detection method. Below, a grouped bar chart compares
              real-time detection (red) vs. literature benchmarks (blue).
            </Text>

            {/* Overall Grouped Bar Chart */}
            <Text style={styles.chartTitle}>Overall Detection Rates</Text>
            <Svg width={screenWidth} height={320}>
              <VictoryChart
                standalone={false}
                width={screenWidth}
                height={320}
                domain={{ y: [0, 100] }}
                padding={{ top: 50, bottom: 50, left: 50, right: 50 }}
              >
                <VictoryAxis
                  tickValues={["Regression", "NeuralNet", "RL-Policy", "Hybrid"]}
                  style={{
                    tickLabels: { fontSize: 12, padding: 5, fill: "#fff" },
                  }}
                />
                <VictoryAxis
                  dependentAxis
                  tickFormat={(t) => `${t}%`}
                  style={{
                    tickLabels: { fontSize: 12, padding: 5, fill: "#fff" },
                  }}
                />
                <VictoryGroup offset={20} colorScale={["red", "blue"]}>
                  <VictoryBar data={overallResultData} x="x" y="y" />
                  <VictoryBar
                    data={overallReferenceData}
                    x="x"
                    y="y"
                    style={{
                      data: {
                        fill: ({ datum }) => (datum.dummy ? "transparent" : undefined),
                      },
                    }}
                  />
                </VictoryGroup>
                <VictoryLegend
                  x={screenWidth - 250}
                  y={20}
                  orientation="horizontal"
                  gutter={20}
                  data={[
                    { name: "Results (Live)", symbol: { fill: "red" } },
                    { name: "Benchmark", symbol: { fill: "blue" } },
                  ]}
                  style={{ labels: { fontSize: 12, fill: "#fff" } }}
                />
              </VictoryChart>
            </Svg>

            {/* Method Rows */}
            <PhasorAmplitudeRow
              method="Regression"
              title="Polynomial Regression (Regression)"
            />
            <PhasorAmplitudeRow
              method="NeuralNet"
              title="Deep Neural Network (NeuralNet)"
            />
            <PhasorAmplitudeRow
              method="RL-Policy"
              title="Reinforcement Learning (RL-Policy)"
            />
            <PhasorAmplitudeRow
              method="Hybrid"
              title="Hybrid Approach (Hybrid)"
            />

            <Text style={[styles.description, { marginTop: 10 }]}>
              Each row’s phasor (red) rotates from 0° to 360° over 0–10 seconds, while its
              length grows based on a method-specific equation. Green (target) and blue (reference)
              markers represent expected detection rates.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  /** Gradient covers the entire screen */
  gradientContainer: {
    flex: 1,
  },
  /** Main container is transparent so gradient is visible behind it */
  mainContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 15,
    backgroundColor: "rgba(245,245,245,0.7)", // semi-transparent
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  backButton: {
    padding: 5,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  /** The scroll area also transparent */
  scrollArea: {
    flex: 1,
    backgroundColor: "transparent",
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  screenHeader: {
    fontSize: 22,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: "#ddd",
    lineHeight: 22,
    marginBottom: 16,
    textAlign: "center",
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    marginVertical: 16,
  },
  subheader: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginTop: 14,
    marginBottom: 4,
    textAlign: "center",
  },
  phasorRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 8,
  },
});
