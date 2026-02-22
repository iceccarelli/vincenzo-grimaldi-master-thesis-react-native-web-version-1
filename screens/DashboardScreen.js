import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Modal,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { LinearGradient } from "expo-linear-gradient";

export default function DashboardScreen({ navigation }) {
  // Example dashboard card data
  const cardData = [
    {
      title: "Data Visualization",
      description: "View real-time data visualizations of your devices.",
      route: "DataVisualization",
    },
    {
      title: "Bus Voltage Impact Analysis",
      description: "Detailed analysis of bus voltage impacts.",
      route: "Bus_Voltage_Impact_Analysis",
    },
    {
      title: "Live Synchrophasor Data Visualization",
      description: "Real-time synchrophasor data monitoring.",
      route: "Live_Synchrophasor_Data_Visualization",
    },
    {
      title: "Comparative Anomaly Detection Methods",
      description: "Analyze and compare multiple anomaly detection strategies.",
      route: "Comparative_Anomaly_Detection_Methods",
    },
    {
      title: "AI Fault Detection",
      description: "Monitor real-time anomalies with advanced AI analytics.",
      route: "AIFaultDetection_1",
    },
    {
      title: "UML Visualizations",
      description: "Access comprehensive UML diagrams for device configurations.",
      route: "PowerGridUML",
    },
    {
      title: "Regression Residuals",
      description: "Monitor regression residuals in real time.",
      route: "Regression_Residuals",
    },
    {
      title: "Notifications",
      description: "Stay updated with system alerts and notifications.",
      route: "Notifications",
    },
    {
      title: "Multi-Core Resource Monitor",
      description: "Monitor and manage multi-core system resources.",
      route: "Multi_Core_Resource_Monitor",
    },
    {
      title: "LQM Live Data Chart",
      description: "Visualize live data charts for your devices.",
      route: "LQM_Live_Data_Chart",
    },
    {
      title: "Data Generation & Storage",
      description: "Visualize generated data stored as JSON.",
      route: "DataGeneratorStoragePage",
    },
  ];

  // Create an array of Animated.Value objects (one for each card)
  const animValues = useRef(cardData.map(() => new Animated.Value(0))).current;
  const [visible, setVisible] = useState(true);

  // Reset animations each time screen is focused
  useFocusEffect(
    React.useCallback(() => {
      setVisible(true);
      animValues.forEach((animValue) => animValue.setValue(0));

      // Stagger the animations for each card
      Animated.stagger(
        350,
        animValues.map((animValue) =>
          Animated.timing(animValue, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          })
        )
      ).start();

      return () => {};
    }, [animValues])
  );

  return (
    /**
     * For web/Expo Snack: a Modal may or may not work as you expect.
     * If you run into web issues with Modal, remove the Modal and just
     * return the LinearGradient container.
     */
    <Modal visible={visible} animationType="slide" transparent={false}>
      <LinearGradient
        // You can tweak these colors to any gradient you like
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.modalContainer}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.innerContainer, { paddingBottom: 40 }]}
            showsVerticalScrollIndicator
          >
            <Text style={styles.title}>Welcome to Your Dashboard!</Text>

            {cardData.map((card, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.card,
                  {
                    opacity: animValues[index],
                    transform: [
                      {
                        translateY: animValues[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardDescription}>{card.description}</Text>
                <TouchableOpacity
                  style={styles.cardButton}
                  onPress={() => {
                    // Hide the modal, then navigate
                    setVisible(false);
                    navigation.navigate?.(card.route);
                  }}
                >
                  <Text style={styles.cardButtonText}>Go to {card.title}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

// Inline styles
const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },
  innerContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },
  cardDescription: {
    fontSize: 14,
    color: "#555",
    marginBottom: 10,
  },
  cardButton: {
    backgroundColor: "#007bff",
    paddingVertical: 8,
    borderRadius: 5,
  },
  cardButtonText: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "600",
  },
});
