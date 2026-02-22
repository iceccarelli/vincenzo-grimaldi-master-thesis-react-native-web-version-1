import React, { useState, useEffect, useRef } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Dimensions,
  Platform,
  SafeAreaView,
  Modal,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Svg from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";

// Victory imports
const Victory = Platform.OS === "web" ? require("victory") : require("victory-native");
const {
  VictoryChart,
  VictoryAxis,
  VictoryLine,
  VictoryScatter,
  VictoryLabel,
  VictoryLegend,
  VictoryPolarAxis,
  VictoryGroup,
  VictoryBar
} = Victory;

const screenWidth = Dimensions.get("window").width;
const chartHeight = 220;


const Card = ({ title, children }) => (
  <View style={styles.card}>
    {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
    {children}
  </View>
);


function generatePhasorData(magnitude, basePhase, name) {
  // ±3% magnitude variation
  const magDeviation = magnitude * 0.03;
  const newMagnitude = magnitude + (Math.random() * 2 - 1) * magDeviation;

  // ±4% phase variation or ±2° min
  const angleDeviation = Math.max(Math.abs(basePhase * 0.04), 2);
  const newPhase = basePhase + (Math.random() * 2 - 1) * angleDeviation;

  return {
    name,
    magnitude: newMagnitude,
    phase: newPhase
  };
}

function getAnomalyFactor() {
  const chance = Math.random();
  if (chance < 0.1) {
    return Math.random() < 0.5
      ? 1 + Math.random() * 0.3
      : 1 - Math.random() * 0.3;
  }
  return 1.0;
}


function generateLiveData() {
  const bus1 = generatePhasorData(230, 0, "Bus 1 Voltage");
  const bus2 = generatePhasorData(220, -20, "Bus 2 Voltage");
  const bus3 = generatePhasorData(215, -40, "Bus 3 Voltage");

  const bus5 = generatePhasorData(200, -80, "Bus 5 Voltage");
  const bus6 = generatePhasorData(195, -90, "Bus 6 Voltage");

  // Bus4 depends on Bus5 & Bus6
  const baseBus4 = 210;
  const reduction = ( (230 - bus5.magnitude) + (230 - bus6.magnitude) ) / 2;
  let bus4Mag = baseBus4 - reduction;
  bus4Mag *= getAnomalyFactor();

  // Base angle for Bus4 is around -60
  const bus4AngleDev = Math.max(Math.abs(-60 * 0.04), 2);
  const bus4Angle =
    -60 + (Math.random() * 2 - 1) * bus4AngleDev;

  const bus4 = {
    name: "Bus 4 Voltage",
    magnitude: bus4Mag,
    phase: bus4Angle
  };

  return [bus1, bus2, bus3, bus4, bus5, bus6];
}

export default function BusVoltageImpactAnalysis() {
  const navigation = useNavigation();

  // Show entire screen in a modal
  const [visible, setVisible] = useState(true);

  // phasor data array
  const [phasorData, setPhasorData] = useState([]);
  const [voltageWaveform, setVoltageWaveform] = useState([]);

  // fade for entire screen
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 3 separate animations for the chart sections
  const chartAnimValues = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0)
  ]).current;

  // update every second, keep last 300 points
  const updateInterval = 1000;
  const maxPoints = 300;

  useFocusEffect(
    React.useCallback(() => {
      // reset on focus
      setVisible(true);
      fadeAnim.setValue(0);
      chartAnimValues.forEach(anim => anim.setValue(0));
      setPhasorData([]);
      setVoltageWaveform([]);

      const intervalId = setInterval(() => {
        const newData = generateLiveData();
        setPhasorData(newData);

        // bus4, bus5, bus6 from the array
        const bus4 = newData.find(p => p.name === "Bus 4 Voltage");
        const bus5 = newData.find(p => p.name === "Bus 5 Voltage");
        const bus6 = newData.find(p => p.name === "Bus 6 Voltage");

        setVoltageWaveform(prev => {
          const next = [
            ...prev,
            {
              time: prev.length,
              bus4: bus4.magnitude,
              bus5: bus5.magnitude,
              bus6: bus6.magnitude
            }
          ];
          return next.slice(-maxPoints);
        });
      }, updateInterval);

      // fade entire container
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }).start();

      // stagger chart animations
      Animated.stagger(
        300,
        chartAnimValues.map(anim =>
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true
          })
        )
      ).start();

      return () => {
        clearInterval(intervalId);
        setVisible(false);
        fadeAnim.setValue(0);
        chartAnimValues.forEach(anim => anim.setValue(0));
        setPhasorData([]);
        setVoltageWaveform([]);
      };
    }, [fadeAnim, chartAnimValues])
  );

  // latest reading
  const latestVoltage = voltageWaveform[voltageWaveform.length - 1] || {
    bus4: 0, bus5: 0, bus6: 0
  };

  /** Now we read the angles from phasorData for Bus4, Bus5, Bus6 
   *  so we do not revolve 360°, we only show the ±4% range from base angles.
   */
  const bus4Phasor = phasorData.find(p => p.name === "Bus 4 Voltage") || { magnitude: 0, phase: -60 };
  const bus5Phasor = phasorData.find(p => p.name === "Bus 5 Voltage") || { magnitude: 0, phase: -80 };
  const bus6Phasor = phasorData.find(p => p.name === "Bus 6 Voltage") || { magnitude: 0, phase: -90 };

  /** Renders a single rotating phasor from magnitude & angle. */
  const RotatingPhasor = ({ title, magnitude, angle }) => {
    // We'll keep domain y=0..300, x=0..360, 
    // but we only pass `angle` around the nominal ±4%. 
    const phasorData = [
      { x: angle, y: 0 },
      { x: angle + 0.01, y: magnitude }
    ];
    return (
      <View style={styles.phasorContainer}>
        <Text style={styles.subheader}>{title}</Text>
        <Svg width={screenWidth * 0.28} height={chartHeight}>
          <VictoryChart
            polar
            standalone={false}
            width={screenWidth * 0.28}
            height={chartHeight}
            domain={{ x: [0, 360], y: [0, 300] }}
            padding={{ top: 20, bottom: 20, left: 20, right: 20 }}
          >
            <VictoryPolarAxis
              dependentAxis
              tickFormat={(t) => `${t}`}
              style={{
                axis: { stroke: "#666" },
                tickLabels: { fontSize: 8, fill: "#333" },
                grid: { stroke: "#ddd", strokeDasharray: "4,8" }
              }}
            />
            <VictoryPolarAxis
              style={{ tickLabels: { fontSize: 8, fill: "#333" }, axis: { stroke: "#666" } }}
            />
            <VictoryLine
              data={phasorData}
              x="x"
              y="y"
              style={{ data: { stroke: "red", strokeWidth: 3 } }}
            />
          </VictoryChart>
        </Svg>
      </View>
    );
  };

  /** A row of the 3 bus phasors. */
  const VoltageImpactRow = () => (
    <Card title="Rotating Phasor Diagrams">
      <View style={styles.phasorRow}>
        <RotatingPhasor
          title="Bus 4 Voltage"
          magnitude={bus4Phasor.magnitude}
          angle={bus4Phasor.phase}
        />
        <RotatingPhasor
          title="Bus 5 Voltage"
          magnitude={bus5Phasor.magnitude}
          angle={bus5Phasor.phase}
        />
        <RotatingPhasor
          title="Bus 6 Voltage"
          magnitude={bus6Phasor.magnitude}
          angle={bus6Phasor.phase}
        />
      </View>
    </Card>
  );

  /** Overal bar chart for latest bus voltages. */
  const OverallVoltageBarChart = () => (
    <Card title="Latest Voltage Levels">
      <View style={styles.centerContent}>
        <Svg width={screenWidth} height={250}>
          <VictoryChart
            standalone={false}
            width={screenWidth}
            height={250}
            domain={{ y: [0, 300] }}
            domainPadding={{ x: 60 }}
            padding={{ top: 30, bottom: 40, left: 80, right: 20 }}
          >
            <VictoryAxis
              tickValues={["Bus 4", "Bus 5", "Bus 6"]}
              style={{ tickLabels: { fontSize: 12, fill: "#333" } }}
            />
            <VictoryAxis
              dependentAxis
              label="Voltage (V)"
              style={{
                axisLabel: { padding: 45, fontSize: 10, fill: "#333" },
                tickLabels: { fontSize: 10, fill: "#333" },
                axis: { stroke: "#666" }
              }}
            />
            <VictoryGroup offset={20} colorScale={["#1E90FF", "#FF6347", "#3CB371"]}>
              <VictoryBar
                data={[
                  { x: "Bus 4", y: latestVoltage.bus4 },
                  { x: "Bus 5", y: latestVoltage.bus5 },
                  { x: "Bus 6", y: latestVoltage.bus6 }
                ]}
                barWidth={15}
                labels={({ datum }) => `${datum.y.toFixed(1)} V`}
                labelComponent={<VictoryLabel dy={-10} style={{ fontSize: 10, fill: "#333" }} />}
              />
            </VictoryGroup>
          </VictoryChart>
        </Svg>
      </View>
    </Card>
  );

  /** Amplitude over time chart for Bus4/5/6 */
  const AmplitudeChart = ({ data }) => {
    const endTime = data.length ? data[data.length - 1].time : 0;
    const startTime = endTime - 30;
    const dataBus4 = data.map(p => ({ x: p.time, y: p.bus4 }));
    const dataBus5 = data.map(p => ({ x: p.time, y: p.bus5 }));
    const dataBus6 = data.map(p => ({ x: p.time, y: p.bus6 }));

    return (
      <Card title="Voltage Over Time (Bus 4, 5, 6)">
        <View style={styles.centerContent}>
          <Svg width={screenWidth * 0.9} height={chartHeight}>
            <VictoryChart
              standalone={false}
              width={screenWidth * 0.9}
              height={chartHeight}
              domain={{ x: [startTime, endTime], y: [0, 300] }}
              domainPadding={{ x: 60 }}
              padding={{ top: 40, bottom: 40, left: 80, right: 20 }}
            >
              <VictoryAxis
                label="Time (s)"
                style={{
                  axisLabel: { padding: 35, fontSize: 10, fill: "#333" },
                  tickLabels: { fontSize: 8, fill: "#333" },
                  axis: { stroke: "#666" }
                }}
              />
              <VictoryAxis
                dependentAxis
                label="Voltage (V)"
                style={{
                  axisLabel: { padding: 45, fontSize: 10, fill: "#333" },
                  tickLabels: { fontSize: 8, fill: "#333" },
                  axis: { stroke: "#666" }
                }}
              />
              <VictoryLine
                data={dataBus4}
                style={{ data: { stroke: "#1E90FF", strokeWidth: 2 } }}
              />
              <VictoryLine
                data={dataBus5}
                style={{ data: { stroke: "#FF6347", strokeWidth: 2 } }}
              />
              <VictoryLine
                data={dataBus6}
                style={{ data: { stroke: "#3CB371", strokeWidth: 2 } }}
              />
              <VictoryLegend
                x={screenWidth * 0.9 - 150}
                y={10}
                orientation="horizontal"
                gutter={20}
                data={[
                  { name: "Bus 4", symbol: { fill: "#1E90FF" } },
                  { name: "Bus 5", symbol: { fill: "#FF6347" } },
                  { name: "Bus 6", symbol: { fill: "#3CB371" } }
                ]}
                style={{ labels: { fontSize: 9, fill: "#333" } }}
              />
              {/** current reading label at top left */}
              <VictoryLabel
                textAnchor="start"
                x={80}
                y={20}
                text={
                  `Current: B4 ${latestVoltage.bus4?.toFixed(1) || 0} V ` +
                  `| B5 ${latestVoltage.bus5?.toFixed(1) || 0} V ` +
                  `| B6 ${latestVoltage.bus6?.toFixed(1) || 0} V`
                }
                style={{ fontSize: 10, fill: "#333" }}
              />
            </VictoryChart>
          </Svg>
        </View>
      </Card>
    );
  };

  /** Chart fade style (for each section) */
  const fadeStyle = (animValue) => ({
    opacity: animValue,
    transform: [
      {
        translateY: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0]
        })
      }
    ]
  });

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
          {/* Header with a Back Button */}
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
            <Text style={styles.headerTitle}>Bus Voltage Impact Analysis</Text>
          </View>

          {/* fade entire area */}
          <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
            <ScrollView style={styles.scrollArea}>
              <Text style={styles.screenHeader}>Bus Voltage Impact Analysis</Text>
              <Text style={styles.description}>
                This analysis visualizes the voltage over time for Bus 4, Bus 5, and Bus 6.
                The chart displays a sliding window of the last 30 seconds of data,
                updating in real time. The Rotating Phasor Diagrams and Latest Voltage Levels
                remain consistent with realistic ±4% phase variations.
              </Text>

              {/* Overall Bar Chart */}
              <Animated.View style={fadeStyle(chartAnimValues[0])}>
                <Card title="Latest Voltage Levels">
                  <View style={styles.centerContent}>
                    <Svg width={screenWidth} height={250}>
                      <VictoryChart
                        standalone={false}
                        width={screenWidth}
                        height={250}
                        domain={{ y: [0, 300] }}
                        domainPadding={{ x: 60 }}
                        padding={{ top: 30, bottom: 40, left: 80, right: 20 }}
                      >
                        <VictoryAxis
                          tickValues={["Bus 4", "Bus 5", "Bus 6"]}
                          style={{ tickLabels: { fontSize: 12, fill: "#333" } }}
                        />
                        <VictoryAxis
                          dependentAxis
                          label="Voltage (V)"
                          style={{
                            axisLabel: { padding: 45, fontSize: 10, fill: "#333" },
                            tickLabels: { fontSize: 10, fill: "#333" },
                            axis: { stroke: "#666" }
                          }}
                        />
                        <VictoryGroup offset={20} colorScale={["#1E90FF", "#FF6347", "#3CB371"]}>
                          <VictoryBar
                            data={[
                              { x: "Bus 4", y: latestVoltage.bus4 },
                              { x: "Bus 5", y: latestVoltage.bus5 },
                              { x: "Bus 6", y: latestVoltage.bus6 }
                            ]}
                            barWidth={15}
                            labels={({ datum }) => `${datum.y.toFixed(1)} V`}
                            labelComponent={
                              <VictoryLabel dy={-10} style={{ fontSize: 10, fill: "#333" }} />
                            }
                          />
                        </VictoryGroup>
                      </VictoryChart>
                    </Svg>
                  </View>
                </Card>
              </Animated.View>

              {/* Rotating Phasors */}
              <Animated.View style={fadeStyle(chartAnimValues[1])}>
                <VoltageImpactRow />
              </Animated.View>

              {/* Amplitude chart (waveform of bus4,5,6) */}
              <Animated.View style={fadeStyle(chartAnimValues[2])}>
                <AmplitudeChart
                  data={voltageWaveform}
                  latestVoltage={latestVoltage}
                />
              </Animated.View>

              <Text style={[styles.description, { marginBottom: 30 }]}>
                Notice that each bus's phasor angle only varies by about ±4% from its nominal
                base, and voltages remain within about ±3% for realistic HV engineering data.
              </Text>
            </ScrollView>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // The entire screen is the gradient
  gradientContainer: {
    flex: 1
  },
  // The main container is transparent so the gradient shows behind it
  mainContainer: {
    flex: 1,
    backgroundColor: "transparent"
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: "rgba(245,245,245,0.7)",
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
    paddingTop: 20,
    paddingHorizontal: 16
  },
  screenHeader: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 12,
    textAlign: "center"
  },
  description: {
    fontSize: 16,
    color: "#fff",
    lineHeight: 22,
    marginBottom: 16,
    textAlign: "center"
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#222",
    marginBottom: 8,
    textAlign: "center"
  },
  subheader: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333333",
    marginVertical: 10,
    textAlign: "center"
  },
  phasorRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10
  },
  phasorContainer: {
    alignItems: "center"
  },
  centerContent: {
    alignItems: "center"
  }
});
