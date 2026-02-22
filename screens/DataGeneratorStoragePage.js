import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  FlatList,
  StyleSheet,
  Alert,
  Platform,
  SafeAreaView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

// --------------------------------------------------------------------
// 1) Utility Functions
// --------------------------------------------------------------------
const randomInRange = (min, max) => Math.random() * (max - min) + min;
const getTimestamp = () => new Date().toLocaleString();

// --------------------------------------------------------------------
// 2) Equation Data Generation (Equations A - H) & Node/Cable Data
//    - identical to your original logic
// --------------------------------------------------------------------
// Equation A: I_fault = V_preFault / Z_th
const generateEquationAData = () => {
  const V_preFault = randomInRange(220, 240);
  const Z_th = randomInRange(0.1, 2);
  const I_fault = V_preFault / Z_th;
  return {
    id: "A",
    title: "Short-Circuit Fault Current",
    equation: "I_fault = V_preFault / Z_th",
    description:
      "Estimates the fault current by dividing the pre-fault voltage by the Thevenin impedance. Critical for fault analysis and protection coordination.",
    units: "kA",
    input: {
      V_preFault: Number(V_preFault.toFixed(3)),
      Z_th: Number(Z_th.toFixed(3)),
    },
    output: {
      I_fault: Number(I_fault.toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation B: f(x) = Σ(w_k * x^k)
const generateEquationBData = () => {
  const n = Math.floor(randomInRange(1, 5));
  const x = randomInRange(0, 10);
  let f_x = 0;
  let w_k = [];
  for (let k = 0; k <= n; k++) {
    const w = randomInRange(-2, 2);
    w_k.push(Number(w.toFixed(3)));
    f_x += w * Math.pow(x, k);
  }
  return {
    id: "B",
    title: "Polynomial Regression Model",
    equation: "f(x) = Σ(w_k * x^k) for k = 0 to n",
    description:
      "A regression-based predictor for loads or voltages. The residual (r = V_measured - f(x)) helps in detecting anomalies.",
    units: "unitless",
    input: {
      n,
      x: Number(x.toFixed(3)),
      w_k,
    },
    output: {
      f_x: Number(f_x.toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation C: y_corrupted = y_true + Δy
const generateEquationCData = () => {
  const y_true = randomInRange(50, 100);
  const delta_y = randomInRange(-5, 5);
  return {
    id: "C",
    title: "Corrupted Measurement Model",
    equation: "y_corrupted = y_true + Δy",
    description:
      "Simulates sensor noise or malicious data injections, enabling testing of anomaly detection systems.",
    units: "varies",
    input: {
      y_true: Number(y_true.toFixed(3)),
      delta_y: Number(delta_y.toFixed(3)),
    },
    output: {
      y_corrupted: Number((y_true + delta_y).toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation D: ŷ = σ(W * x + b)
const generateEquationDData = () => {
  const x = randomInRange(0, 1);
  const W = randomInRange(0, 2);
  const b = randomInRange(-1, 1);
  const sigma = (val) => 1 / (1 + Math.exp(-val));
  const y_hat = sigma(W * x + b);
  return {
    id: "D",
    title: "Deep Feed-Forward Neural Network",
    equation: "ŷ = σ(W * x + b)",
    description:
      "Uses a non-linear activation function to predict or classify system states, capturing complex dynamics.",
    units: "probability",
    input: {
      x: Number(x.toFixed(3)),
      W: Number(W.toFixed(3)),
      b: Number(b.toFixed(3)),
    },
    output: {
      y_hat: Number(y_hat.toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation E: Q(s,a) update rule
const generateEquationEData = () => {
  const alpha = randomInRange(0.01, 0.2);
  const gamma = randomInRange(0.5, 0.99);
  const Q_sa = randomInRange(0, 10);
  const max_Q_sprime_aprime = randomInRange(0, 10);
  const r = randomInRange(-1, 1);
  const newQ_sa = Q_sa + alpha * (r + gamma * max_Q_sprime_aprime - Q_sa);
  return {
    id: "E",
    title: "Q-Learning Update Rule",
    equation:
      "Q(s,a) ← Q(s,a) + α [ r + γ max₍ₐ′₎ Q(s′,a′) - Q(s,a) ]",
    description:
      "Iteratively updates the action-value function, refining grid control strategies.",
    units: "varies",
    input: {
      alpha: Number(alpha.toFixed(3)),
      gamma: Number(gamma.toFixed(3)),
      Q_sa: Number(Q_sa.toFixed(3)),
      max_Q_sprime_aprime: Number(max_Q_sprime_aprime.toFixed(3)),
      r: Number(r.toFixed(3)),
    },
    output: {
      newQ_sa: Number(newQ_sa.toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation F: r(t) = - [Σ(λ_i (V_i - V_ref)²) + Σ(μ_j (P_line_j - P_max)²)]
const generateEquationFData = () => {
  const lambda_count = 2;
  const mu_count = 2;
  let sumVolt = 0;
  for (let i = 0; i < lambda_count; i++) {
    const lambda_i = randomInRange(0.5, 2);
    const V_i = randomInRange(0.8, 1.2);
    sumVolt += lambda_i * Math.pow(V_i - 1.0, 2);
  }
  let sumLine = 0;
  for (let j = 0; j < mu_count; j++) {
    const mu_j = randomInRange(0.5, 2);
    const P_line_j = randomInRange(80, 120);
    sumLine += mu_j * Math.pow(P_line_j - 100, 2);
  }
  const reward = -(sumVolt + sumLine);
  return {
    id: "F",
    title: "Reward Function for Security-Constrained Dispatch",
    equation:
      "r(t) = - [ Σ(λᵢ (Vᵢ - V_ref)²) + Σ(μⱼ (P_lineⱼ - P_max)²) ]",
    description:
      "Penalizes voltage and power deviations to guide the RL agent toward secure, efficient operation.",
    units: "negative score",
    input: {
      sumVolt: Number(sumVolt.toFixed(3)),
      sumLine: Number(sumLine.toFixed(3)),
    },
    output: {
      r_t: Number(reward.toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation G: A(t; t_a, σ) = A₀ exp( - (t – t_a)² / (2σ²) )
const generateEquationGData = () => {
  const A0 = randomInRange(0.5, 2.0);
  const t = randomInRange(0, 50);
  const t_a = randomInRange(10, 40);
  const sigma = randomInRange(1, 5);
  const exponent = -Math.pow(t - t_a, 2) / (2 * Math.pow(sigma, 2));
  const A_value = A0 * Math.exp(exponent);
  return {
    id: "G",
    title: "Anomaly Function",
    equation:
      "A(t; t_a, σ) = A₀ exp( - (t – t_a)² / (2σ²) )",
    description:
      "Models transient disturbances with a Gaussian function, useful for detecting sudden anomalies.",
    units: "unitless",
    input: {
      A0: Number(A0.toFixed(3)),
      t: Number(t.toFixed(3)),
      t_a: Number(t_a.toFixed(3)),
      sigma: Number(sigma.toFixed(3)),
    },
    output: {
      A_value: Number(A_value.toFixed(6)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation H: LQM(t) = ε(t) * I_fault(t) * [1 + α * |r(t)/r_ref|]
const generateEquationHData = () => {
  const epsilon_t = randomInRange(0, 1);
  const I_fault_t = randomInRange(5, 20);
  const alpha = randomInRange(0.1, 0.5);
  const r_t = randomInRange(-2, 2);
  const r_ref = 1.0;
  const LQM =
    epsilon_t *
    I_fault_t *
    (1 + alpha * Math.abs(r_t / r_ref));
  return {
    id: "H",
    title: "Large Quantitative Model (LQM)",
    equation:
      "LQM(t) = ε(t) * I_fault(t) * [1 + α * |r(t)/r_ref|]",
    description:
      "Consolidates forecasting error, fault current, and RL penalties into a unified metric for assessing grid risk.",
    units: "risk metric",
    input: {
      epsilon_t: Number(epsilon_t.toFixed(3)),
      I_fault_t: Number(I_fault_t.toFixed(3)),
      alpha: Number(alpha.toFixed(3)),
      r_t: Number(r_t.toFixed(3)),
      r_ref: Number(r_ref.toFixed(3)),
    },
    output: {
      LQM: Number(LQM.toFixed(3)),
    },
    timestamp: getTimestamp(),
  };
};

// Equation meta array
const equations = [
  {
    id: "A",
    title: "Short-Circuit Fault Current",
    equation: "I_fault = V_preFault / Z_th",
    explanation:
      "Estimates the fault current by dividing pre-fault voltage by Thevenin impedance.",
    generator: generateEquationAData,
  },
  {
    id: "B",
    title: "Polynomial Regression Model",
    equation: "f(x) = Σ(w_k * x^k) for k = 0 to n",
    explanation:
      "Provides a regression predictor for loads or voltages. The residual helps in anomaly detection.",
    generator: generateEquationBData,
  },
  {
    id: "C",
    title: "Corrupted Measurement Model",
    equation: "y_corrupted = y_true + Δy",
    explanation:
      "Simulates sensor noise or malicious data injections, essential for testing anomaly detection.",
    generator: generateEquationCData,
  },
  {
    id: "D",
    title: "Deep Feed-Forward Neural Network",
    equation: "ŷ = σ(W * x + b)",
    explanation:
      "Predicts or classifies system states with a non-linear activation function.",
    generator: generateEquationDData,
  },
  {
    id: "E",
    title: "Q-Learning Update Rule",
    equation:
      "Q(s,a) ← Q(s,a) + α [ r + γ max₍ₐ′₎ Q(s′,a′) - Q(s,a) ]",
    explanation:
      "Updates the action-value function for refining grid control strategies.",
    generator: generateEquationEData,
  },
  {
    id: "F",
    title: "Reward Function (Security-Constrained Dispatch)",
    equation:
      "r(t) = - [ Σ(λᵢ (Vᵢ - V_ref)²) + Σ(μⱼ (P_lineⱼ - P_max)²) ]",
    explanation:
      "Penalizes voltage and power deviations, promoting secure grid operation.",
    generator: generateEquationFData,
  },
  {
    id: "G",
    title: "Anomaly Function",
    equation:
      "A(t; t_a, σ) = A₀ exp( - (t – t_a)² / (2σ²) )",
    explanation:
      "Models transient disturbances with a Gaussian curve for anomaly detection.",
    generator: generateEquationGData,
  },
  {
    id: "H",
    title: "Large Quantitative Model (LQM)",
    equation:
      "LQM(t) = ε(t) * I_fault(t) * [1 + α * |r(t)/r_ref|]",
    explanation:
      "Combines error, fault current, and RL penalties into a composite risk metric.",
    generator: generateEquationHData,
  },
];

// Node & Cable data generators
const generateVoltageData = () => {
  const HV = Number(randomInRange(220, 250).toFixed(2));
  const MV = Number(randomInRange(100, 120).toFixed(2));
  const LV = Number(randomInRange(60, 80).toFixed(2));
  return {
    category: "Voltage Readings",
    HV_kV: HV,
    MV_kV: MV,
    LV_kV: LV,
    timestamp: getTimestamp(),
  };
};

const generateLoadData = () => {
  const load1_MW = Number(randomInRange(70, 90).toFixed(2));
  const load1_MVar = Number(randomInRange(35, 45).toFixed(2));
  const load2_MW = Number(randomInRange(90, 110).toFixed(2));
  const load2_MVar = Number(randomInRange(45, 55).toFixed(2));
  const load3_MW = Number(randomInRange(110, 130).toFixed(2));
  const load3_MVar = Number(randomInRange(55, 65).toFixed(2));
  return {
    category: "Load Readings",
    load1: { MW: load1_MW, MVar: load1_MVar },
    load2: { MW: load2_MW, MVar: load2_MVar },
    load3: { MW: load3_MW, MVar: load3_MVar },
    timestamp: getTimestamp(),
  };
};

const generateTransformerData = () => {
  const tf1_MVA = Number(randomInRange(140, 160).toFixed(2));
  const tf2_MVA = Number(randomInRange(110, 130).toFixed(2));
  const tf3_MVA = Number(randomInRange(80, 100).toFixed(2));
  const tf4_MVA = Number(randomInRange(90, 110).toFixed(2));
  const tf1_tap = Number(randomInRange(-5, 5).toFixed(2));
  const tf2_tap = Number(randomInRange(-5, 5).toFixed(2));
  const tf3_tap = Number(randomInRange(-5, 5).toFixed(2));
  const tf4_tap = Number(randomInRange(-5, 5).toFixed(2));
  return {
    category: "Transformer Readings",
    T1: { MVA: tf1_MVA, tapPositionPercent: tf1_tap },
    T2: { MVA: tf2_MVA, tapPositionPercent: tf2_tap },
    T3: { MVA: tf3_MVA, tapPositionPercent: tf3_tap },
    T4: { MVA: tf4_MVA, tapPositionPercent: tf4_tap },
    timestamp: getTimestamp(),
  };
};

const generateCableDistanceData = () => {
  const line1_2 = Number(randomInRange(45, 55).toFixed(1));
  const line2_3 = Number(randomInRange(55, 65).toFixed(1));
  const line4_5 = Number(randomInRange(35, 45).toFixed(1));
  const line5_6 = Number(randomInRange(25, 35).toFixed(1));
  const line7_8 = Number(randomInRange(30, 40).toFixed(1));
  const line8_9 = Number(randomInRange(25, 35).toFixed(1));
  return {
    category: "Cable Distances (km)",
    HV_Lines: {
      "Line 1-2": line1_2,
      "Line 2-3": line2_3,
    },
    MV_Lines: {
      "Line 4-5": line4_5,
      "Line 5-6": line5_6,
    },
    LV_Lines: {
      "Line 7-8": line7_8,
      "Line 8-9": line8_9,
    },
    timestamp: getTimestamp(),
  };
};

const generateBusData = () => {
  const busData = [
    { name: "Bus 1", voltage: "230 kV", scc_kA: 10 },
    { name: "Bus 2", voltage: "230 kV", scc_kA: 12 },
    { name: "Bus 3", voltage: "230 kV", scc_kA: 11 },
    { name: "Bus 4", voltage: "115 kV", scc_kA: 8 },
    { name: "Bus 5", voltage: "115 kV", scc_kA: 9 },
    { name: "Bus 6", voltage: "115 kV", scc_kA: 7 },
    { name: "Bus 7", voltage: "69 kV", scc_kA: 6 },
    { name: "Bus 8", voltage: "69 kV", scc_kA: 7 },
    { name: "Bus 9", voltage: "69 kV", scc_kA: 6 },
  ];
  return {
    category: "Bus Readings",
    data: busData,
    timestamp: getTimestamp(),
  };
};

const nodeAndCableItems = [
  {
    id: "VoltageReadings",
    title: "Voltage Readings",
    explanation: "High, Medium, and Low voltage levels across grid buses.",
    generator: generateVoltageData,
  },
  {
    id: "LoadReadings",
    title: "Load Readings",
    explanation: "Realistic load (MW/MVar) data for three primary loads.",
    generator: generateLoadData,
  },
  {
    id: "TransformerReadings",
    title: "Transformer Readings",
    explanation: "MVA ratings and tap positions for transformers.",
    generator: generateTransformerData,
  },
  {
    id: "CableDistanceReadings",
    title: "Cable Distance Readings",
    explanation: "Approximate distances for HV, MV, and LV lines.",
    generator: generateCableDistanceData,
  },
  {
    id: "BusReadings",
    title: "Bus Readings",
    explanation: "Nominal voltage and short-circuit capacities for each bus.",
    generator: generateBusData,
  },
];

// --------------------------------------------------------------------
// 3) Custom Hooks for Live Equation Data & Node/Cable Data
// --------------------------------------------------------------------
const useLiveEquationData = (intervalMs = 3000) => {
  const [data, setData] = useState(
    equations.reduce((acc, eq) => ({ ...acc, [eq.id]: [] }), {})
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prevData) => {
        const newData = { ...prevData };
        equations.forEach((eq) => {
          newData[eq.id] = [...newData[eq.id], eq.generator()];
        });
        return newData;
      });
    }, intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return data;
};

const useLiveNodeCableData = (intervalMs = 4000) => {
  const [data, setData] = useState(
    nodeAndCableItems.reduce((acc, item) => ({ ...acc, [item.id]: [] }), {})
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prevData) => {
        const newData = { ...prevData };
        nodeAndCableItems.forEach((item) => {
          newData[item.id] = [...newData[item.id], item.generator()];
        });
        return newData;
      });
    }, intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return data;
};

// --------------------------------------------------------------------
// 4) UI Components: EquationCard, EquationModal, NodeCableCard, NodeCableModal
// --------------------------------------------------------------------
const EquationCard = ({ eq, onPress }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{`Equation ${eq.id}: ${eq.title}`}</Text>
    <Text style={styles.equationText}>{eq.equation}</Text>
    <Text style={styles.explanationText}>{eq.explanation}</Text>
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>View Live Data</Text>
    </TouchableOpacity>
  </View>
);

const EquationModal = ({ visible, onClose, eq, data }) => {
  const handleDownload = useCallback(async () => {
    const fileName = `Equation_${eq.id}_Data.txt`;
    const fileContent = data
      .map(
        (item, index) =>
          `Equation ${eq.id}: ${eq.title}\nData Point ${
            index + 1
          } (Generated on ${item.timestamp}):\n${JSON.stringify(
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
      try {
        const directory =
          Platform.OS === "android"
            ? FileSystem.cacheDirectory
            : FileSystem.documentDirectory;
        const fileUri = directory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, fileContent, {
          encoding: FileSystem.EncodingType.UTF8,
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
            dialogTitle: `Download Data for Equation ${eq.id}`,
          });
        } else {
          Alert.alert("File Saved", `File saved to ${fileUri}`);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to download file: " + error.message);
      }
    }
  }, [data, eq.id, eq.title]);

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.modalContainer}>
        <Text style={styles.modalTitle}>{`Live Data for Equation ${eq.id}`}</Text>
        <Text style={styles.modalSubtitle}>{eq.title}</Text>
        <Text style={styles.modalEquation}>{eq.equation}</Text>
        <Text style={styles.modalExplanation}>{eq.explanation}</Text>
        <FlatList
          data={data}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.dataCard}>
              <Text style={styles.dataText}>
                {JSON.stringify(item, null, 2)}
              </Text>
            </View>
          )}
          contentContainerStyle={styles.flatListContainer}
        />
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.downloadButton} onPress={handleDownload}>
            <Text style={styles.buttonText}>Download TXT</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const NodeCableCard = ({ info, onPress }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{info.title}</Text>
    <Text style={styles.explanationText}>{info.explanation}</Text>
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>View Live Data</Text>
    </TouchableOpacity>
  </View>
);

const NodeCableModal = ({ visible, onClose, info, data }) => {
  const handleDownload = useCallback(async () => {
    const fileName = `${info.id}_Data.txt`;
    const fileContent = data
      .map(
        (item, index) =>
          `${info.title}\nData Point ${index + 1} (Generated on ${
            item.timestamp
          }):\n${JSON.stringify(item, null, 2)}\n`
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
      try {
        const directory =
          Platform.OS === "android"
            ? FileSystem.cacheDirectory
            : FileSystem.documentDirectory;
        const fileUri = directory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, fileContent, {
          encoding: FileSystem.EncodingType.UTF8,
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
            dialogTitle: `Download Data for ${info.title}`,
          });
        } else {
          Alert.alert("File Saved", `File saved to ${fileUri}`);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to download file: " + error.message);
      }
    }
  }, [data, info.id, info.title]);

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.modalContainer}>
        <Text style={styles.modalTitle}>Live Data for {info.title}</Text>
        <Text style={styles.modalExplanation}>{info.explanation}</Text>
        <FlatList
          data={data}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.dataCard}>
              <Text style={styles.dataText}>
                {JSON.stringify(item, null, 2)}
              </Text>
            </View>
          )}
          contentContainerStyle={styles.flatListContainer}
        />
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.downloadButton} onPress={handleDownload}>
            <Text style={styles.buttonText}>Download TXT</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

// --------------------------------------------------------------------
// 5) EquationDataScreen with a top-level Modal + SafeAreaView + Back Button
// --------------------------------------------------------------------
const EquationDataScreen = () => {
  const navigation = useNavigation();

  // Top-level modal visible state
  const [visible, setVisible] = useState(true);

  // Live data from custom hooks
  const liveData = useLiveEquationData(3000);
  const nodeCableData = useLiveNodeCableData(4000);

  // Equation modals state
  const [visibleEq, setVisibleEq] = useState(
    equations.reduce((acc, eq) => ({ ...acc, [eq.id]: false }), {})
  );

  // Node & cable modals state
  const [visibleNC, setVisibleNC] = useState(
    nodeAndCableItems.reduce((acc, item) => ({ ...acc, [item.id]: false }), {})
  );

  // Handlers to open/close sub-modals for each equation
  const openEquationModal = useCallback((id) => {
    setVisibleEq((prev) => ({ ...prev, [id]: true }));
  }, []);
  const closeEquationModal = useCallback((id) => {
    setVisibleEq((prev) => ({ ...prev, [id]: false }));
  }, []);

  // Handlers to open/close sub-modals for each node/cable item
  const openNodeCableModal = useCallback((id) => {
    setVisibleNC((prev) => ({ ...prev, [id]: true }));
  }, []);
  const closeNodeCableModal = useCallback((id) => {
    setVisibleNC((prev) => ({ ...prev, [id]: false }));
  }, []);

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.modalScreenContainer}>
        {/* Custom Header with a Back Button */}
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
          <Text style={styles.headerTitle}>Grid Readings &amp; Equations</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.subHeader}>
            Live data is generated continuously in the background for both equations and grid readings.
          </Text>

          {/* Node & Cable Section */}
          <Text style={styles.sectionHeader}>Node & Cable Readings</Text>
          {nodeAndCableItems.map((item) => (
            <NodeCableCard
              key={item.id}
              info={item}
              onPress={() => openNodeCableModal(item.id)}
            />
          ))}
          {nodeAndCableItems.map((item) => (
            <NodeCableModal
              key={item.id}
              visible={visibleNC[item.id]}
              onClose={() => closeNodeCableModal(item.id)}
              info={item}
              data={nodeCableData[item.id]}
            />
          ))}

          {/* Equation Section */}
          <Text style={styles.sectionHeader}>Equations Data Generator</Text>
          {equations.map((eq) => (
            <EquationCard
              key={eq.id}
              eq={eq}
              onPress={() => openEquationModal(eq.id)}
            />
          ))}
          {equations.map((eq) => (
            <EquationModal
              key={eq.id}
              visible={visibleEq[eq.id]}
              onClose={() => closeEquationModal(eq.id)}
              eq={eq}
              data={liveData[eq.id]}
            />
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

// --------------------------------------------------------------------
// 6) Styles
// --------------------------------------------------------------------
const styles = StyleSheet.create({
  modalScreenContainer: {
    flex: 1,
    backgroundColor: "#F0F4F8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  backButton: {
    padding: 5,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
  },
  scrollContainer: {
    paddingBottom: 20,
    paddingHorizontal: 15,
  },
  subHeader: {
    fontSize: 16,
    textAlign: "center",
    marginVertical: 20,
    color: "#555",
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
    marginTop: 5,
    color: "#424242",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E88E5",
    marginBottom: 8,
  },
  equationText: {
    fontSize: 18,
    fontFamily: "Courier",
    color: "#333",
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 15,
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#1E88E5",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F9F9F9",
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 10,
    color: "#1E88E5",
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 15,
    textAlign: "center",
    color: "#333",
  },
  modalEquation: {
    fontSize: 18,
    fontFamily: "Courier",
    marginBottom: 8,
    color: "#444",
    textAlign: "center",
  },
  modalExplanation: {
    fontSize: 16,
    marginBottom: 20,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
  },
  flatListContainer: {
    paddingBottom: 20,
  },
  dataCard: {
    backgroundColor: "#E0F7FA",
    padding: 12,
    borderRadius: 8,
    marginVertical: 6,
    marginHorizontal: 10,
  },
  dataText: {
    fontFamily: "Courier",
    fontSize: 14,
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 20,
  },
  closeButton: {
    backgroundColor: "#D32F2F",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    alignItems: "center",
  },
  downloadButton: {
    backgroundColor: "#1976D2",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    alignItems: "center",
  },
});

export default EquationDataScreen;
