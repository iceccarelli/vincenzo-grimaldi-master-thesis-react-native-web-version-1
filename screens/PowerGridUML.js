import React, { useState, useRef } from "react";
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView,
  PanResponder,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Line, Rect, Circle, Path, Text as SvgText, G } from "react-native-svg";

// ======== 1. STYLIZED CLOUD SHAPE ========
const CloudPath = ({ x, y, scale }) => {
  // (x, y) is the center of the cloud.
  // We apply a simple uniform scale transform if desired.
  const pathD = `
    M ${x} ${y}
    C ${x - 20} ${y - 30}, 
      ${x - 60} ${y - 30}, 
      ${x - 80} ${y}
    C ${x - 100} ${y + 30}, 
      ${x - 40} ${y + 50}, 
      ${x} ${y + 30}
    C ${x + 40} ${y + 50}, 
      ${x + 100} ${y + 30}, 
      ${x + 80} ${y}
    C ${x + 60} ${y - 30}, 
      ${x + 20} ${y - 30}, 
      ${x} ${y}
    Z
  `;
  return (
    <Path
      d={pathD}
      fill="#BBDEFB"
      stroke="#0D47A1"
      strokeWidth={2}
      opacity={scale}
    />
  );
};

// ======== 2. DATA: NODES & CONNECTIONS ========
const initialNodes = [
  // High Voltage Buses
  { id: "bus1", label: "Bus 1\n230 kV\nSCC: 10 kA", x: 80, y: 80, type: "bus" },
  { id: "bus2", label: "Bus 2\n230 kV\nSCC: 12 kA", x: 280, y: 80, type: "bus" },
  { id: "bus3", label: "Bus 3\n230 kV\nSCC: 11 kA", x: 480, y: 80, type: "bus" },

  // Medium Voltage Buses
  { id: "bus4", label: "Bus 4\n115 kV\nSCC: 8 kA", x: 80, y: 220, type: "bus" },
  { id: "bus5", label: "Bus 5\n115 kV\nSCC: 9 kA", x: 280, y: 220, type: "bus" },
  { id: "bus6", label: "Bus 6\n115 kV\nSCC: 7 kA", x: 480, y: 220, type: "bus" },

  // Lower Voltage Buses
  { id: "bus7", label: "Bus 7\n69 kV\nSCC: 6 kA", x: 80, y: 360, type: "bus" },
  { id: "bus8", label: "Bus 8\n69 kV\nSCC: 7 kA", x: 280, y: 360, type: "bus" },
  { id: "bus9", label: "Bus 9\n69 kV\nSCC: 6 kA", x: 480, y: 360, type: "bus" },

  // Generators
  { id: "gen1", label: "G1\n200 MVA", x: 0, y: 80, type: "gen" },
  { id: "gen2", label: "G2\n150 MVA", x: 280, y: 0, type: "gen" },
  { id: "gen3", label: "G3\n100 MVA", x: 600, y: 80, type: "gen" },
  { id: "gen4", label: "G4\n100 MVA", x: 600, y: 220, type: "gen" },

  // Loads
  { id: "load1", label: "Load 1\n80 MW\n40 MVar", x: 0, y: 360, type: "load" },
  { id: "load2", label: "Load 2\n100 MW\n50 MVar", x: 280, y: 460, type: "load" },
  { id: "load3", label: "Load 3\n120 MW\n60 MVar", x: 600, y: 360, type: "load" },

  // Transformers
  { id: "tf1", label: "T1\n150 MVA", x: 180, y: 150, type: "tf" },
  { id: "tf2", label: "T2\n120 MVA", x: 380, y: 150, type: "tf" },
  { id: "tf3", label: "T3\n90 MVA", x: 180, y: 290, type: "tf" },
  { id: "tf4", label: "T4\n100 MVA", x: 380, y: 290, type: "tf" },

  // Cloud Node
  { id: "comp1", label: "Comp1\nWLAN", x: -30, y: 220, type: "cloud" },
];

// Main power connections
const connections = [
  // High-Voltage
  { from: "bus1", to: "bus2", label: "Line 1-2\n50 km" },
  { from: "bus2", to: "bus3", label: "Line 2-3\n60 km" },

  // Medium-Voltage
  { from: "bus4", to: "bus5", label: "Line 4-5\n40 km" },
  { from: "bus5", to: "bus6", label: "Line 5-6\n30 km" },

  // Lower-Voltage
  { from: "bus7", to: "bus8", label: "Line 7-8\n35 km" },
  { from: "bus8", to: "bus9", label: "Line 8-9\n30 km" },

  // Transformers
  { from: "bus1", to: "tf1", label: "Line 1-T1\n15 km" },
  { from: "tf1", to: "bus4", label: "Line T1-4\n15 km" },
  { from: "bus2", to: "tf2", label: "Line 2-T2\n15 km" },
  { from: "tf2", to: "bus5", label: "Line T2-5\n15 km" },
  { from: "bus4", to: "tf3", label: "Line 4-T3\n10 km" },
  { from: "tf3", to: "bus7", label: "Line T3-7\n10 km" },
  { from: "bus5", to: "tf4", label: "Line 5-T4\n10 km" },
  { from: "tf4", to: "bus8", label: "Line T4-8\n10 km" },

  // Generator-Bus
  { from: "gen1", to: "bus1", label: "Line G1-1\n10 km" },
  { from: "gen2", to: "bus2", label: "Line G2-2\n10 km" },
  { from: "gen3", to: "bus3", label: "Line G3-3\n10 km" },
  { from: "gen4", to: "bus6", label: "Line G4-6\n10 km" },

  // Load-Bus
  { from: "bus7", to: "load1", label: "Line 7-L1\n10 km" },
  { from: "bus8", to: "load2", label: "Line 8-L2\n10 km" },
  { from: "bus9", to: "load3", label: "Line 9-L3\n10 km" },
];

// Each node also connects to the cloud
const cloudConnections = initialNodes
  .map((n) => n.id)
  .filter((id) => id !== "comp1")
  .map((id) => ({ from: id, to: "comp1", label: "WLAN" }));

const ALL_CONNECTIONS = [...connections, ...cloudConnections];

// ======== 3. MAIN MODAL COMPONENT ========
export default function IncredibleIeee9BusModal({ navigation }) {
  // State for controlling node positions
  const [nodes, setNodes] = useState(initialNodes);
  // Track which node is currently being dragged (for highlight effect)
  const [draggingNodeId, setDraggingNodeId] = useState(null);

  // Dictionary for quickly accessing node (x, y)
  const nodePositions = {};
  nodes.forEach((n) => {
    nodePositions[n.id] = { x: n.x, y: n.y };
  });

  // Update node positions in state
  const updateNodePosition = (id, newX, newY) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, x: newX, y: newY } : n))
    );
  };

  // ======== RENDER LINES (Edges) ========
  const renderConnection = (conn, idx) => {
    const { from, to, label } = conn;
    const start = nodePositions[from];
    const end = nodePositions[to];
    if (!start || !end) return null; // missing data

    // Each node's (x, y) is the center of that node
    const x1 = start.x;
    const y1 = start.y;
    const x2 = end.x;
    const y2 = end.y;

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;

    const isCloudLine = label === "WLAN";

    return (
      <React.Fragment key={`conn-${idx}`}>
        <Line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={isCloudLine ? "#BDBDBD" : "#444"}
          strokeWidth={isCloudLine ? 1.5 : 2}
          strokeDasharray={isCloudLine ? "4,2" : undefined}
        />
        {/* Display label on normal lines (not for WLAN) */}
        {!isCloudLine && (
          <SvgText
            x={midX}
            y={midY - 5}
            fontSize={8}
            fill="#333"
            textAnchor="middle"
          >
            {label}
          </SvgText>
        )}
      </React.Fragment>
    );
  };

  // ======== RENDER DRAGGABLE NODES ========
  const panResponderRefs = useRef({});

  const renderNode = (node) => {
    const { id, x, y, type, label } = node;

    // Create a PanResponder for this node if not yet created
    if (!panResponderRefs.current[id]) {
      panResponderRefs.current[id] = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          setDraggingNodeId(id);
        },
        onPanResponderMove: (_, gestureState) => {
          // This ensures real-time movement as the user drags
          const newX = x + gestureState.dx;
          const newY = y + gestureState.dy;
          updateNodePosition(id, newX, newY);
        },
        onPanResponderRelease: () => {
          setDraggingNodeId(null);
        },
      });
    }
    const panHandlers = panResponderRefs.current[id].panHandlers;

    // Visual highlight if this node is actively dragged
    const isDragging = draggingNodeId === id;
    const highlightScale = isDragging ? 1.15 : 1.0;

    // Default shape sizes
    let shapeWidth = 60;
    let shapeHeight = 30;
    let fillColor = "#90CAF9"; // default bus color
    let strokeColor = isDragging ? "#F44336" : "#000";

    // Different color scheme for each type
    switch (type) {
      case "gen":
        fillColor = "#EF9A9A";
        break;
      case "load":
        fillColor = "#FFF59D";
        break;
      case "tf":
        fillColor = "#C8E6C9";
        break;
      case "cloud":
        fillColor = "transparent";
        break;
      default:
        // bus or unknown
        break;
    }

    // If generator, draw a circle
    if (type === "gen") {
      const radius = 16 * highlightScale;
      // (x, y) is the node center, so we shift left/top by radius
      return (
        <View key={id} {...panHandlers}>
          <Svg
            style={{
              position: "absolute",
              left: x - radius,
              top: y - radius,
              width: shapeWidth * highlightScale,
              height: shapeHeight * highlightScale,
            }}
          >
            <Circle
              cx={radius}
              cy={radius}
              r={radius}
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={2}
            />
            {/* Split label lines (e.g. "G1\n200 MVA") */}
            <SvgText
              x={radius}
              y={radius * 0.8}
              fontSize={8 * highlightScale}
              fill="#000"
              textAnchor="middle"
            >
              {label.split("\n")[0]}
            </SvgText>
            <SvgText
              x={radius}
              y={radius * 1.35}
              fontSize={7 * highlightScale}
              fill="#333"
              textAnchor="middle"
            >
              {label.split("\n")[1] || ""}
            </SvgText>
          </Svg>
        </View>
      );
    }

    // If cloud, draw the custom cloud shape
    if (type === "cloud") {
      return (
        <View key={id} {...panHandlers}>
          <Svg
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              height: "100%",
            }}
          >
            <G scale={highlightScale}>
              <CloudPath x={x} y={y} scale={highlightScale} />
              <SvgText
                x={x}
                y={y + 5}
                fontSize={10 * highlightScale}
                fill="#0D47A1"
                textAnchor="middle"
              >
                {label}
              </SvgText>
            </G>
          </Svg>
        </View>
      );
    }

    // Otherwise (bus, load, tf) -> rectangle
    return (
      <View key={id} {...panHandlers}>
        <Svg
          style={{
            position: "absolute",
            left: x - (shapeWidth * highlightScale) / 2,
            top: y - (shapeHeight * highlightScale) / 2,
            width: shapeWidth * highlightScale,
            height: shapeHeight * highlightScale,
          }}
        >
          <Rect
            x={0}
            y={0}
            width={shapeWidth * highlightScale}
            height={shapeHeight * highlightScale}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={2}
            rx={4}
            ry={4}
          />
          {label.split("\n").map((line, idx) => (
            <SvgText
              key={idx}
              x={(shapeWidth * highlightScale) / 2}
              y={10 * highlightScale + idx * (10 * highlightScale)}
              fontSize={8 * highlightScale}
              fill="#000"
              textAnchor="middle"
            >
              {line}
            </SvgText>
          ))}
        </Svg>
      </View>
    );
  };

  // ======== LAYOUT & UI ========
  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;
  const viewBoxWidth = 800;
  const viewBoxHeight = 600;

  return (
    <Modal visible={true} animationType="slide" transparent={false}>
      {/* Full-screen gradient background */}
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.mainContainer}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.topButton}
              onPress={() => {
                // Attempt to go back if "navigation" is provided
                navigation?.goBack?.();
              }}
            >
              <Text style={styles.topButtonText}>Back</Text>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.topTitle}>Incredible IEEE 9-Bus</Text>
            </View>
          </View>

          {/* Scrollable Content */}
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {/* Diagram Container */}
            <View style={styles.diagramOuter}>
              <Text style={styles.diagramHeader}>
                Drag the Nodes to Reshape the Grid
              </Text>
              <View style={styles.diagramWrapper}>
                {/* Draw Lines in SVG first */}
                <Svg
                  width={screenWidth}
                  height={screenHeight * 0.7}
                  viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
                >
                  {ALL_CONNECTIONS.map(renderConnection)}
                </Svg>

                {/* Then place draggable nodes "on top" */}
                {nodes.map(renderNode)}
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

// ======== STYLES ========
const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
    paddingHorizontal: 10,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  topButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 8,
    marginRight: 8,
  },
  topButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  topTitle: {
    textAlign: "center",
    fontSize: 18,
    color: "#fff",
    fontWeight: "700",
  },
  scrollContainer: {
    alignItems: "center",
    paddingBottom: 30,
  },
  diagramOuter: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    marginVertical: 10,
    paddingVertical: 10,
  },
  diagramHeader: {
    textAlign: "center",
    fontSize: 16,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 6,
  },
  diagramWrapper: {
    // This wrapper is critical for absolutely-positioned node elements
    width: "100%",
    height: 500,
    alignItems: "center",
    justifyContent: "center",
  },
});
