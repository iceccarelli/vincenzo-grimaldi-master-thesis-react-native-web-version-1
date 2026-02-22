import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  Modal,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { LineChart } from "react-native-chart-kit";
import { AnimatedCircularProgress } from "react-native-circular-progress";
/**
 * For Expo/Web compatibility, use expo-linear-gradient
 */
import { LinearGradient } from "expo-linear-gradient";

// ----------------------------------------------------------------
// HELPER: Chart Data with Custom X-Axis Labels
// ----------------------------------------------------------------
function makeChartData(dataArr, allLabels, step = 5) {
  const displayedLabels = allLabels.map((label, idx) =>
    idx % step === 0 ? label : ""
  );
  return {
    labels: displayedLabels,
    datasets: [
      {
        data: dataArr.length ? dataArr : [0],
      },
    ],
  };
}

/***************************************************************
 *  EquationInsightsButton
 ***************************************************************/
function EquationInsightsButton({
  loadProfileData,
  faultCurrentData,
  polyRegressionData,
  rlRewardData,
  frequencyDevData,
  voltageData,
  timeLabels,
}) {
  const [showModal, setShowModal] = useState(false);

  const latestLoad =
    loadProfileData.length ? loadProfileData[loadProfileData.length - 1].toFixed(2) : "--";
  const latestFault =
    faultCurrentData.length ? faultCurrentData[faultCurrentData.length - 1].toFixed(2) : "--";

  const equationExplanations = [
    {
      eq: "7.1",
      name: "Load (MW) & Fault Current (kA)",
      desc: "Tracks load demand and short-circuit fault current severity.",
    },
    {
      eq: "7.2",
      name: "Polynomial Regression",
      desc: "Forecasts or identifies trends in operational data.",
    },
    {
      eq: "7.3",
      name: "Reinforcement Learning Reward",
      desc: "Assesses grid stability under RL-based controls.",
    },
    {
      eq: "7.4",
      name: "Frequency Deviation",
      desc: "Monitors deviation from nominal 50 Hz.",
    },
    {
      eq: "7.5",
      name: "Voltage Variation",
      desc: "Observes voltage fluctuations at key buses.",
    },
  ];

  // Derive live snapshot data from the passed arrays
  const liveSnapshot = loadProfileData.map((_, idx) => ({
    time: timeLabels[idx],
    loadMW: loadProfileData[idx]?.toFixed(2),
    faultKA: faultCurrentData[idx]?.toFixed(2),
    polyVal: polyRegressionData[idx]?.toFixed(2),
    rlVal: rlRewardData[idx]?.toFixed(2),
    freqDev: frequencyDevData[idx]?.toFixed(4),
    voltVar: voltageData[idx]?.toFixed(2),
  }));

  return (
    <>
      <TouchableOpacity style={styles.insightsButton} onPress={() => setShowModal(true)}>
        <View style={styles.buttonContent}>
          <Ionicons name="bar-chart" size={20} color="#FFD700" />
          <Text style={styles.insightsButtonText}> Equation Analytics</Text>
        </View>
        <Text style={styles.buttonSubText}>
          Load: {latestLoad} MW | Fault: {latestFault} kA
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOuter}>
          <View style={styles.modalInner}>
            <Text style={styles.modalTitle}>Equation Analytics & Explanations</Text>
            <Text style={styles.modalSubtitle}>
              Complete time-series data for Equations 7.1 – 7.5
            </Text>
            <ScrollView style={styles.equationScroll} horizontal pagingEnabled>
              {equationExplanations.map((info, idx) => (
                <View key={idx} style={[styles.equationCard, { width: 300, margin: 5 }]}>
                  <Text style={styles.equationHeader}>
                    {info.eq}: {info.name}
                  </Text>
                  <Text style={styles.equationExplanation}>{info.desc}</Text>
                </View>
              ))}
            </ScrollView>
            <ScrollView style={styles.tableScroll}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableCell, styles.headerCell]}>Time</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Load</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Fault</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Poly</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>RL</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>FreqDev</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>VoltVar</Text>
              </View>
              {liveSnapshot.map((item, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.tableRow,
                    idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd,
                  ]}
                >
                  <Text style={styles.tableCell}>{item.time}</Text>
                  <Text style={styles.tableCell}>{item.loadMW}</Text>
                  <Text style={styles.tableCell}>{item.faultKA}</Text>
                  <Text style={styles.tableCell}>{item.polyVal}</Text>
                  <Text style={styles.tableCell}>{item.rlVal}</Text>
                  <Text style={styles.tableCell}>{item.freqDev}</Text>
                  <Text style={styles.tableCell}>{item.voltVar}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowModal(false)}>
              <Text style={styles.closeButtonText}>Close Equations</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

/***************************************************************
 *  SystemStatusButton
 ***************************************************************/
function SystemStatusButton({
  generatorFreqData,
  transformerFreqData,
  transmissionFreqData,
  loadFreqData,
  generatorVoltageData,
  transformerVoltageData,
  transmissionVoltageData,
  loadVoltageData,
}) {
  const [showModal, setShowModal] = useState(false);

  const latestGenFreq =
    generatorFreqData.length ? generatorFreqData[generatorFreqData.length - 1].toFixed(2) : "--";
  const latestGenVolt =
    generatorVoltageData.length ? generatorVoltageData[generatorVoltageData.length - 1].toFixed(2) : "--";

  // Build a combined live snapshot for all assets
  const combinedSnapshot = [];
  if (generatorFreqData.length) {
    generatorFreqData.forEach((_, idx) => {
      combinedSnapshot.push({
        index: idx,
        asset: "Generator",
        freq: generatorFreqData[idx]?.toFixed(4),
        volt: generatorVoltageData[idx]?.toFixed(2),
      });
    });
  }
  if (transformerFreqData.length) {
    transformerFreqData.forEach((_, idx) => {
      combinedSnapshot.push({
        index: idx,
        asset: "Transformer",
        freq: transformerFreqData[idx]?.toFixed(4),
        volt: transformerVoltageData[idx]?.toFixed(2),
      });
    });
  }
  if (transmissionFreqData.length) {
    transmissionFreqData.forEach((_, idx) => {
      combinedSnapshot.push({
        index: idx,
        asset: "Transmission",
        freq: transmissionFreqData[idx]?.toFixed(4),
        volt: transmissionVoltageData[idx]?.toFixed(2),
      });
    });
  }
  if (loadFreqData.length) {
    loadFreqData.forEach((_, idx) => {
      combinedSnapshot.push({
        index: idx,
        asset: "Load",
        freq: loadFreqData[idx]?.toFixed(4),
        volt: loadVoltageData[idx]?.toFixed(2),
      });
    });
  }

  return (
    <>
      <TouchableOpacity style={styles.statusButton} onPress={() => setShowModal(true)}>
        <View style={styles.buttonContent}>
          <Ionicons name="speedometer" size={20} color="#00FF00" />
          <Text style={styles.statusButtonText}> System Health Metrics</Text>
        </View>
        <Text style={styles.buttonSubText}>
          Gen Freq: {latestGenFreq} Hz | Gen Volt: {latestGenVolt} kV
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOuter}>
          <View style={styles.modalInner}>
            <Text style={styles.modalTitle}>Live System Health Snapshot</Text>
            <Text style={styles.modalSubtitle}>
              (Frequency &amp; Voltage across key assets)
            </Text>
            <ScrollView style={styles.tableScroll}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableCell, styles.headerCell]}>Data #</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Asset</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Frequency (Hz)</Text>
                <Text style={[styles.tableCell, styles.headerCell]}>Voltage (kV)</Text>
              </View>
              {combinedSnapshot.map((item, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.tableRow,
                    idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd,
                  ]}
                >
                  <Text style={styles.tableCell}>{item.index}</Text>
                  <Text style={[styles.tableCell, { color: "#ffcc00" }]}>{item.asset}</Text>
                  <Text style={styles.tableCell}>{item.freq}</Text>
                  <Text style={styles.tableCell}>{item.volt}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowModal(false)}>
              <Text style={styles.closeButtonText}>Close Metrics</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ---------- HELPER FUNCTIONS FOR MORE REALISTIC DATA GENERATION ----------
const screenWidth = Dimensions.get("window").width;

function formatTimeLabel(totalSeconds) {
  const min = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${min}:${sec < 10 ? "0" : ""}${sec}`;
}

function getRandomFrequency(base = 50, variation = 0.1) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(4));
}

function mapFrequencyToGauge(freq, nominal = 50, range = 0.2) {
  const min = nominal - range / 2;
  const max = nominal + range / 2;
  const clampedFreq = Math.max(min, Math.min(max, freq));
  return ((clampedFreq - min) / (max - min)) * 100;
}

function getRandomVoltage(base = 230, variation = 5) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function getRandomLoadValue(baseLoad = 100, amplitude = 10) {
  const min = baseLoad - amplitude;
  const max = baseLoad + amplitude;
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function getRandomFaultCurrent(base = 20, variation = 5) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function getRandomPolyOutput(step) {
  const noise = Math.random() * 4 - 2;
  return 0.005 * step * step - 0.5 * step + 20 + noise;
}

function getRandomRLReward(prevReward = 0) {
  const drift = (Math.random() * 2 - 1) * 5;
  let newReward = prevReward + drift;
  return Math.max(-200, Math.min(200, newReward));
}

function getRandomFrequencyDeviation(base = 0, variation = 0.02) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(4));
}

function getRandomVoltageVariation(base = 230, variation = 5) {
  const min = base - variation;
  const max = base + variation;
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

export default function Live_Synchrophasor_Data_Visualization() {
  const navigation = useNavigation();
  const [visible, setVisible] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      setVisible(true);
      resetAllData();
      startDataGeneration();
      return () => {
        stopDataGeneration();
        resetAllData();
        setVisible(false);
      };
    }, [])
  );

  // ALL STATE ARRAYS
  const [generatorFreqData, setGeneratorFreqData] = useState([]);
  const [transformerFreqData, setTransformerFreqData] = useState([]);
  const [transmissionFreqData, setTransmissionFreqData] = useState([]);
  const [loadFreqData, setLoadFreqData] = useState([]);

  const [generatorVoltageData, setGeneratorVoltageData] = useState([]);
  const [transformerVoltageData, setTransformerVoltageData] = useState([]);
  const [transmissionVoltageData, setTransmissionVoltageData] = useState([]);
  const [loadVoltageData, setLoadVoltageData] = useState([]);

  const [loadProfileData, setLoadProfileData] = useState([]);
  const [faultCurrentData, setFaultCurrentData] = useState([]);
  const [polyRegressionData, setPolyRegressionData] = useState([]);
  const [rlRewardData, setRLRewardData] = useState([]);
  const [frequencyDevData, setFrequencyDevData] = useState([]);
  const [voltageData, setVoltageData] = useState([]);

  const [timeLabels, setTimeLabels] = useState([]);

  const timeRef = useRef(0);
  const dataIntervalRef = useRef(null);
  let lastReward = useRef(0).current;

  const resetAllData = () => {
    setGeneratorFreqData([]);
    setTransformerFreqData([]);
    setTransmissionFreqData([]);
    setLoadFreqData([]);
    setGeneratorVoltageData([]);
    setTransformerVoltageData([]);
    setTransmissionVoltageData([]);
    setLoadVoltageData([]);
    setLoadProfileData([]);
    setFaultCurrentData([]);
    setPolyRegressionData([]);
    setRLRewardData([]);
    setFrequencyDevData([]);
    setVoltageData([]);
    setTimeLabels([]);
    timeRef.current = 0;
    lastReward = 0;
  };

  const startDataGeneration = () => {
    dataIntervalRef.current = setInterval(() => {
      timeRef.current += 1;
      const label = formatTimeLabel(timeRef.current);
      const newGenFreq = getRandomFrequency(50, 0.1);
      const newTransFreq = getRandomFrequency(50, 0.1);
      const newTransmFreq = getRandomFrequency(50, 0.1);
      const newLoadFreq = getRandomFrequency(50, 0.1);
      const newGenVolt = getRandomVoltage(15, 2);
      const newTranVolt = getRandomVoltage(230, 5);
      const newTransmVolt = getRandomVoltage(220, 5);
      const newLoadVolt = getRandomVoltage(33, 3);
      const loadVal = getRandomLoadValue(100, 10);
      const faultVal = getRandomFaultCurrent(20, 5);
      const polyVal = getRandomPolyOutput(timeRef.current);
      lastReward = getRandomRLReward(lastReward);
      const freqDev = getRandomFrequencyDeviation(0, 0.02);
      const voltVal = getRandomVoltageVariation(230, 5);
      setGeneratorFreqData((prev) => [...prev.slice(-19), newGenFreq]);
      setTransformerFreqData((prev) => [...prev.slice(-19), newTransFreq]);
      setTransmissionFreqData((prev) => [...prev.slice(-19), newTransmFreq]);
      setLoadFreqData((prev) => [...prev.slice(-19), newLoadFreq]);
      setGeneratorVoltageData((prev) => [...prev.slice(-19), newGenVolt]);
      setTransformerVoltageData((prev) => [...prev.slice(-19), newTranVolt]);
      setTransmissionVoltageData((prev) => [...prev.slice(-19), newTransmVolt]);
      setLoadVoltageData((prev) => [...prev.slice(-19), newLoadVolt]);
      setLoadProfileData((prev) => [...prev.slice(-19), loadVal]);
      setFaultCurrentData((prev) => [...prev.slice(-19), faultVal]);
      setPolyRegressionData((prev) => [...prev.slice(-19), polyVal]);
      setRLRewardData((prev) => [...prev.slice(-19), lastReward]);
      setFrequencyDevData((prev) => [...prev.slice(-19), freqDev]);
      setVoltageData((prev) => [...prev.slice(-19), voltVal]);
      setTimeLabels((prev) => [...prev.slice(-19), label]);
    }, 1000);
  };

  const stopDataGeneration = () => {
    if (dataIntervalRef.current) {
      clearInterval(dataIntervalRef.current);
      dataIntervalRef.current = null;
    }
  };

  const renderOriginalCharts = () => (
    <View style={{ width: "100%" }}>
      <Text style={styles.sectionTitle}>Live Synchrophasor Data Visualization</Text>
      <Text style={styles.sectionSubtitle}>
        Voltages at Key Buses &amp; Frequency near 50 Hz
      </Text>
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Generator Terminal Voltage</Text>
          <LineChart
            data={makeChartData(generatorVoltageData, timeLabels, 5)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
            horizontalLabelRotation={-45}
            fromZero
          />
          <Text style={styles.labelSmall}>~15 ± 2 kV Range</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Generator Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              generatorFreqData.length
                ? mapFrequencyToGauge(generatorFreqData[generatorFreqData.length - 1])
                : 50
            }
            tintColor="#00e0ff"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freq = generatorFreqData[generatorFreqData.length - 1] || 50;
              return <Text style={styles.gaugeText}>{freq.toFixed(4)} Hz</Text>;
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>~50 ± 0.1 Hz Range</Text>
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Step-up Transformer HV Side</Text>
          <LineChart
            data={makeChartData(transformerVoltageData, timeLabels, 5)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
            horizontalLabelRotation={-45}
            fromZero
          />
          <Text style={styles.labelSmall}>~230 ± 5 kV Range</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transformer Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              transformerFreqData.length
                ? mapFrequencyToGauge(transformerFreqData[transformerFreqData.length - 1])
                : 50
            }
            tintColor="#00ff50"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freq = transformerFreqData[transformerFreqData.length - 1] || 50;
              return <Text style={styles.gaugeText}>{freq.toFixed(4)} Hz</Text>;
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>~50 ± 0.1 Hz Range</Text>
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transmission Bus (100km)</Text>
          <LineChart
            data={makeChartData(transmissionVoltageData, timeLabels, 5)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
            horizontalLabelRotation={-45}
            fromZero
          />
          <Text style={styles.labelSmall}>~220 ± 5 kV Range</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Transmission Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              transmissionFreqData.length
                ? mapFrequencyToGauge(transmissionFreqData[transmissionFreqData.length - 1])
                : 50
            }
            tintColor="#ffff00"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freq = transmissionFreqData[transmissionFreqData.length - 1] || 50;
              return <Text style={styles.gaugeText}>{freq.toFixed(4)} Hz</Text>;
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>~50 ± 0.1 Hz Range</Text>
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Distribution Voltage (Bus 5)</Text>
          <LineChart
            data={makeChartData(loadVoltageData, timeLabels, 5)}
            width={screenWidth * 0.5}
            height={220}
            chartConfig={chartConfig}
            style={styles.chartStyle}
            bezier
            horizontalLabelRotation={-45}
            fromZero
          />
          <Text style={styles.labelSmall}>~33 ± 3 kV Range</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.chartTitle}>Load Frequency</Text>
          <AnimatedCircularProgress
            size={120}
            width={12}
            fill={
              loadFreqData.length
                ? mapFrequencyToGauge(loadFreqData[loadFreqData.length - 1])
                : 50
            }
            tintColor="#ff00ff"
            backgroundColor="#3d5875"
            rotation={0}
          >
            {(fill) => {
              const freq = loadFreqData[loadFreqData.length - 1] || 50;
              return <Text style={styles.gaugeText}>{freq.toFixed(4)} Hz</Text>;
            }}
          </AnimatedCircularProgress>
          <Text style={styles.labelSmall}>~50 ± 0.1 Hz Range</Text>
        </View>
      </View>
    </View>
  );

  const renderExtendedCharts = () => (
    <View style={{ width: "100%", marginTop: 40 }}>
      <Text style={styles.mergeTitle}>Extended AI Modeling Charts</Text>
      <Text style={styles.mergeSubtitle}>
        eq. (7.1) Load / Fault, eq. (7.2) Polynomial, eq. (7.3) RL Reward
      </Text>
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Load Profile (Eq. 7.1)</Text>
        <LineChart
          data={makeChartData(loadProfileData, timeLabels, 5)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
          horizontalLabelRotation={-45}
          fromZero
        />
        <Text style={styles.labelSmall}>MW Demand over time</Text>
      </View>
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Short-Circuit Fault Current (Eq. 7.1)</Text>
        <LineChart
          data={makeChartData(faultCurrentData, timeLabels, 5)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
          horizontalLabelRotation={-45}
          fromZero
        />
        <Text style={styles.labelSmall}>kA Range</Text>
      </View>
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Polynomial Regression (Eq. 7.2)</Text>
        <LineChart
          data={makeChartData(polyRegressionData, timeLabels, 5)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
          horizontalLabelRotation={-45}
          fromZero
        />
      </View>
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>RL Reward (Eq. 7.3)</Text>
        <LineChart
          data={makeChartData(rlRewardData, timeLabels, 5)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
          horizontalLabelRotation={-45}
          fromZero
        />
      </View>
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Frequency Deviation (Eq. 7.4)</Text>
        <LineChart
          data={makeChartData(frequencyDevData, timeLabels, 5)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
          horizontalLabelRotation={-45}
          fromZero
        />
        <Text style={styles.labelSmall}>±0.02 Hz from nominal</Text>
      </View>
      <View style={styles.cardFull}>
        <Text style={styles.chartTitle}>Bus Voltage Variation (Eq. 7.5)</Text>
        <LineChart
          data={makeChartData(voltageData, timeLabels, 5)}
          width={screenWidth * 0.9}
          height={220}
          chartConfig={chartConfig}
          style={styles.chartStyle}
          bezier
          horizontalLabelRotation={-45}
          fromZero
        />
        <Text style={styles.labelSmall}>230 ± 5 kV Range</Text>
      </View>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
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
            <Text style={styles.headerTitle}>Live Synchrophasor Data</Text>
          </View>
          <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
            <EquationInsightsButton
              loadProfileData={loadProfileData}
              faultCurrentData={faultCurrentData}
              polyRegressionData={polyRegressionData}
              rlRewardData={rlRewardData}
              frequencyDevData={frequencyDevData}
              voltageData={voltageData}
              timeLabels={timeLabels}
            />
            <SystemStatusButton
              generatorFreqData={generatorFreqData}
              transformerFreqData={transformerFreqData}
              transmissionFreqData={transmissionFreqData}
              loadFreqData={loadFreqData}
              generatorVoltageData={generatorVoltageData}
              transformerVoltageData={transformerVoltageData}
              transmissionVoltageData={transmissionVoltageData}
              loadVoltageData={loadVoltageData}
            />
            {renderOriginalCharts()}
            {renderExtendedCharts()}
            <View style={styles.footer}>
              <Text style={styles.footerText}>© 2025 HV Analytics Inc.</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

// ---------- CHART KIT CONFIG FOR LINES ----------
const chartConfig = {
  backgroundGradientFrom: "#0f0f0f",
  backgroundGradientTo: "#151515",
  color: (opacity = 1) => `rgba(0, 255, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
  strokeWidth: 2,
  propsForDots: {
    r: "2",
    strokeWidth: "2",
    stroke: "#00bfff",
  },
};

// ---------- STYLES ----------
const styles = StyleSheet.create({
  gradientContainer: { flex: 1 },
  mainContainer: { flex: 1, backgroundColor: "transparent" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: "rgba(245,245,245,0.7)",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  backButton: { padding: 5, marginRight: 10 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#333" },
  scrollArea: { flex: 1, backgroundColor: "transparent" },
  scrollContent: { paddingVertical: 20, alignItems: "center" },
  sectionTitle: {
    marginTop: 10,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 6,
  },
  sectionSubtitle: {
    textAlign: "center",
    fontSize: 14,
    marginBottom: 20,
    color: "#cccccc",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 25,
    alignItems: "center",
    flexWrap: "wrap",
    width: screenWidth,
  },
  card: {
    width: screenWidth * 0.45,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 10,
    padding: 10,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
    alignItems: "center",
  },
  cardFull: {
    width: screenWidth * 0.95,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
    alignItems: "center",
  },
  chartTitle: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  },
  chartStyle: { borderRadius: 8 },
  labelSmall: { marginTop: 4, fontSize: 12, color: "#444", textAlign: "center" },
  gaugeText: { color: "#ffffff", fontSize: 16, fontWeight: "bold" },
  mergeTitle: {
    marginTop: 35,
    fontSize: 22,
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  mergeSubtitle: { textAlign: "center", fontSize: 14, marginBottom: 20, color: "#cccccc" },
  footer: { marginTop: 20, marginBottom: 10 },
  footerText: { color: "#ccc", fontSize: 12, textAlign: "center" },
  insightsButton: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 10,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  insightsButtonText: { color: "#FFD700", fontSize: 18, fontWeight: "600" },
  statusButton: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 10,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#00FF00",
  },
  statusButtonText: { color: "#00FF00", fontSize: 18, fontWeight: "600" },
  buttonContent: { flexDirection: "row", alignItems: "center" },
  buttonSubText: { color: "#ccc", fontSize: 14, marginTop: 4, textAlign: "center" },
  modalOuter: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalInner: {
    width: "90%",
    backgroundColor: "#1e1e1e",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  modalSubtitle: {
    color: "#ccc",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 10,
  },
  closeButton: {
    backgroundColor: "#ffcc00",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: "center",
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButtonText: { color: "#1a1a1a", fontSize: 16, fontWeight: "bold" },
  tableScroll: { maxHeight: 300, marginBottom: 16 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2c2c2c",
    borderRadius: 6,
    marginBottom: 4,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  tableRow: { flexDirection: "row", paddingHorizontal: 4, paddingVertical: 6 },
  tableRowEven: { backgroundColor: "rgba(0, 0, 0, 0.2)" },
  tableRowOdd: { backgroundColor: "transparent" },
  tableCell: { flex: 1, color: "#ccc", fontSize: 13, textAlign: "center" },
  headerCell: { fontWeight: "bold", color: "#ffcc00" },
  equationScroll: { maxHeight: 140, marginBottom: 10 },
  equationCard: {
    backgroundColor: "#2c2c2e",
    padding: 12,
    borderRadius: 8,
    marginBottom: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 6,
  },
  equationHeader: { fontSize: 16, fontWeight: "bold", color: "#FFD700", marginBottom: 5 },
  equationExplanation: { fontSize: 12, color: "#ddd" },
});

