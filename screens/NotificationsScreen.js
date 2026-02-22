import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  TextInput,
  Switch,
  Platform
} from "react-native";
// For dropdown selection
import { Picker } from "@react-native-picker/picker";
import { LinearGradient } from "expo-linear-gradient";

const SCADASettingsScreen = ({ navigation }) => {
  /**************************************************************************
   * 1) STATE FOR MAIN MODAL VISIBILITY
   **************************************************************************/
  // If you'd like this screen itself to be a modal, you can do so; else keep it
  const [screenVisible, setScreenVisible] = useState(true);

  /**************************************************************************
   * 2) STATE FOR SUB-MODALS (POPUPS)
   **************************************************************************/
  const [realTimeModalVisible, setRealTimeModalVisible] = useState(false);
  const [historicalModalVisible, setHistoricalModalVisible] = useState(false);
  const [alarmModalVisible, setAlarmModalVisible] = useState(false);
  const [controlModalVisible, setControlModalVisible] = useState(false);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [securityModalVisible, setSecurityModalVisible] = useState(false);
  const [reportingModalVisible, setReportingModalVisible] = useState(false);
  const [healthModalVisible, setHealthModalVisible] = useState(false);
  const [maintenanceModalVisible, setMaintenanceModalVisible] = useState(false);
  const [notificationsModalVisible, setNotificationsModalVisible] = useState(false);
  const [localizationModalVisible, setLocalizationModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  /**************************************************************************
   * 3) SCADA FORM DATA (5 TEXT INPUTS, 5 TOGGLES, 5 PICKERS) PER POPUP
   **************************************************************************/
  // Real-Time Monitoring
  const [realTimeData, setRealTimeData] = useState({
    text1: "20",
    text2: "5",
    text3: "6",
    text4: "Main Dashboard",
    text5: "75",
    toggle1: true,
    toggle2: false,
    toggle3: true,
    toggle4: true,
    toggle5: false,
    picker1: "Standard",
    picker2: "OPC",
    picker3: "24h",
    picker4: "Line",
    picker5: "Blue"
  });

  // Historical Data & Trends
  const [historicalData, setHistoricalData] = useState({
    text1: "15",
    text2: "100000",
    text3: "/data/backup",
    text4: "Weekly",
    text5: "Server-1",
    toggle1: true,
    toggle2: true,
    toggle3: true,
    toggle4: false,
    toggle5: false,
    picker1: "30 Days",
    picker2: "Daily",
    picker3: "Detailed",
    picker4: "Auto-Archive",
    picker5: "Extended Logs"
  });

  // Alarm Management
  const [alarmData, setAlarmData] = useState({
    text1: "50",
    text2: "80",
    text3: "https://alarm.com",
    text4: "https://backup.com",
    text5: "CriticalAlarms",
    toggle1: true,
    toggle2: false,
    toggle3: true,
    toggle4: false,
    toggle5: true,
    picker1: "High",
    picker2: "Email",
    picker3: "Immediate Escalation",
    picker4: "SMS Backup",
    picker5: "24/7 Coverage"
  });

  // Control & Commands
  const [controlData, setControlData] = useState({
    text1: "10",
    text2: "192.168.0.10",
    text3: "30",
    text4: "operator123",
    text5: "OVERRIDE42",
    toggle1: true,
    toggle2: true,
    toggle3: true,
    toggle4: false,
    toggle5: true,
    picker1: "Manual",
    picker2: "Interlocked",
    picker3: "Operator Only",
    picker4: "Remote Override",
    picker5: "Fail-Safe"
  });

  // User Management
  const [userData, setUserData] = useState({
    text1: "100",
    text2: "60 Days",
    text3: "High",
    text4: "Google Auth",
    text5: "SiteAdmins",
    toggle1: true,
    toggle2: false,
    toggle3: true,
    toggle4: false,
    toggle5: true,
    picker1: "Operator",
    picker2: "Viewer",
    picker3: "Administrator",
    picker4: "MFA Enabled",
    picker5: "2FA Required"
  });

  // Security & Network
  const [securityData, setSecurityData] = useState({
    text1: "10",
    text2: "vpn.mycompany.com",
    text3: "192.168.0.0/24",
    text4: "LetsEncrypt",
    text5: "8080,443",
    toggle1: true,
    toggle2: true,
    toggle3: true,
    toggle4: false,
    toggle5: false,
    picker1: "AES-256",
    picker2: "VPN On",
    picker3: "Firewall Strict",
    picker4: "IDPS Enabled",
    picker5: "TLS 1.3"
  });

  // Reporting & Analytics
  const [reportingData, setReportingData] = useState({
    text1: "7",
    text2: "Weekly Summary",
    text3: "20",
    text4: "https://analytics.mycompany.com",
    text5: "reports@mycompany.com",
    toggle1: true,
    toggle2: true,
    toggle3: true,
    toggle4: true,
    toggle5: false,
    picker1: "Weekly",
    picker2: "Predictive Analytics",
    picker3: "Corporate Template",
    picker4: "Industrial Template",
    picker5: "CSV Export"
  });

  // System Health & Diagnostics
  const [healthData, setHealthData] = useState({
    text1: "30",
    text2: "https://health.myco.com",
    text3: "200",
    text4: "health@myco.com",
    text5: "5",
    toggle1: true,
    toggle2: true,
    toggle3: false,
    toggle4: false,
    toggle5: true,
    picker1: "24/7 Monitoring",
    picker2: "Performance Mode",
    picker3: "Diagnostic Mode",
    picker4: "CPU & Memory Logs",
    picker5: "Network Health"
  });

  // Maintenance Scheduling
  const [maintenanceData, setMaintenanceData] = useState({
    text1: "14",
    text2: "https://maintenance.myco.com",
    text3: "50",
    text4: "SPARE-INV-001",
    text5: "2",
    toggle1: true,
    toggle2: true,
    toggle3: false,
    toggle4: true,
    toggle5: false,
    picker1: "Daily",
    picker2: "Bi-Weekly",
    picker3: "Monthly",
    picker4: "Predictive",
    picker5: "Critical Spares"
  });

  // Notifications & Alerts
  const [notificationsData, setNotificationsData] = useState({
    text1: "100",
    text2: "admin@myco.com",
    text3: "+123456789",
    text4: "#alerts",
    text5: "pd_key_xyz",
    toggle1: true,
    toggle2: false,
    toggle3: true,
    toggle4: true,
    toggle5: false,
    picker1: "PagerDuty",
    picker2: "Slack",
    picker3: "Email",
    picker4: "SMS",
    picker5: "Microsoft Teams"
  });

  // Localization & Language
  const [localizationData, setLocalizationData] = useState({
    text1: "English",
    text2: "Spanish",
    text3: "UTC",
    text4: "YYYY-MM-DD",
    text5: "1,234.56",
    toggle1: true,
    toggle2: true,
    toggle3: false,
    toggle4: true,
    toggle5: false,
    picker1: "English",
    picker2: "Metric",
    picker3: "EU Format",
    picker4: "APAC Format",
    picker5: "Global Format"
  });

  // Theme & Display
  const [themeData, setThemeData] = useState({
    text1: "16",
    text2: "SCADA Dashboard",
    text3: "Powered by MyCompany",
    text4: "https://myco.com/logo.png",
    text5: "0.5",
    toggle1: false,
    toggle2: false,
    toggle3: true,
    toggle4: true,
    toggle5: false,
    picker1: "Light Mode",
    picker2: "Dark Mode",
    picker3: "High Contrast",
    picker4: "Blue Theme",
    picker5: "Large Fonts"
  });

  /**************************************************************************
   * 4) HELPER FUNCTION: "SAVE & CLOSE" OR CANCEL
   **************************************************************************/
  const closeModal = (setModalVisible) => {
    setModalVisible(false);
  };
  const cancelModal = (setModalVisible) => {
    setModalVisible(false);
  };

  /**************************************************************************
   * 5) RENDERING HELPERS (5 TEXT, 5 TOGGLES, 5 PICKERS)
   **************************************************************************/
  const renderFiveTextInputs = (dataObject, setDataObject, labels) => {
    return labels.map((label, index) => (
      <View key={`text-${index}`}>
        <Text style={styles.formLabel}>{label}</Text>
        <TextInput
          style={styles.input}
          value={dataObject[`text${index + 1}`]}
          onChangeText={(val) =>
            setDataObject({
              ...dataObject,
              [`text${index + 1}`]: val
            })
          }
          placeholder={`Enter ${label}`}
        />
      </View>
    ));
  };

  const renderFiveToggles = (dataObject, setDataObject, labels) => {
    return labels.map((label, index) => (
      <View style={styles.switchContainer} key={`toggle-${index}`}>
        <Text style={styles.formLabel}>{label}</Text>
        <Switch
          value={dataObject[`toggle${index + 1}`]}
          onValueChange={(val) =>
            setDataObject({
              ...dataObject,
              [`toggle${index + 1}`]: val
            })
          }
        />
      </View>
    ));
  };

  const renderFivePickers = (dataObject, setDataObject, labels, pickerOptions) => {
    return labels.map((label, index) => (
      <View key={`picker-${index}`}>
        <Text style={styles.formLabel}>{label}</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={dataObject[`picker${index + 1}`]}
            onValueChange={(itemValue) =>
              setDataObject({
                ...dataObject,
                [`picker${index + 1}`]: itemValue
              })
            }
          >
            {pickerOptions[index].map((opt) => (
              <Picker.Item label={opt} value={opt} key={opt} />
            ))}
          </Picker>
        </View>
      </View>
    ));
  };

  /**************************************************************************
   * 6) MAIN RENDER
   **************************************************************************/
  return (
    <Modal visible={screenVisible} animationType="slide" transparent={false}>
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]}
        style={styles.gradientContainer}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => {
                setScreenVisible(false);
                navigation?.goBack?.();
              }}
            >
              <Text style={styles.backButtonText}>&lt; Back</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.container}>
            <Text style={styles.header}>SCADA System Settings</Text>

            {/** Real-Time Monitoring Popup */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setRealTimeModalVisible(true)}
            >
              <Text style={styles.buttonText}>Real-Time Monitoring</Text>
            </TouchableOpacity>
            <Modal
              visible={realTimeModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Real-Time Monitoring</Text>
                  <Text style={styles.bulletText}>
                    - Monitor live data & process values.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Graphical real-time trends & anomaly detection.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Configurable dashboards for key metrics.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Automatic & manual refresh options.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Protocol-based data flow (OPC, MQTT, etc.).
                  </Text>

                  {/* 5 Text Inputs */}
                  {renderFiveTextInputs(realTimeData, setRealTimeData, [
                    "Number of Sensors",
                    "Refresh Interval (secs)",
                    "Max Charts",
                    "Dashboard Title",
                    "Warning Threshold"
                  ])}

                  {/* 5 Toggles */}
                  {renderFiveToggles(realTimeData, setRealTimeData, [
                    "Enable Alerts",
                    "Enable Trend Analysis",
                    "Enable Auto-Scaling",
                    "Enable Caching",
                    "Enable Data Backup"
                  ])}

                  {/* 5 Pickers */}
                  {renderFivePickers(
                    realTimeData,
                    setRealTimeData,
                    [
                      "Service Tier",
                      "Data Protocol",
                      "Time Format",
                      "Chart Style",
                      "Color Scheme"
                    ],
                    [
                      ["Standard", "Professional", "Enterprise", "Platinum", "Ultimate"],
                      ["OPC", "MQTT", "Modbus", "Profinet", "EtherNet/IP"],
                      ["12h", "24h", "ISO8601"],
                      ["Line", "Bar", "Pie", "Radar", "Gauge"],
                      ["Blue", "Dark", "Pastel", "Neon", "Monochrome"]
                    ]
                  )}

                  {/* Symmetrical Button Row (Cancel / Save & Close) */}
                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setRealTimeModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setRealTimeModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/** Historical Data Popup */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setHistoricalModalVisible(true)}
            >
              <Text style={styles.buttonText}>Historical Data & Trends</Text>
            </TouchableOpacity>
            <Modal
              visible={historicalModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Historical Data & Trends</Text>
                  <Text style={styles.bulletText}>
                    - Long-term data logging & archival.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Trend analysis for performance insights.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Filtering by sensor, time frame, or tag groups.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Automated/manual data exports.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Retention policies for large datasets.
                  </Text>

                  {renderFiveTextInputs(historicalData, setHistoricalData, [
                    "Logging Interval (mins)",
                    "Max Data Points",
                    "Data Backup Path",
                    "Archive Frequency",
                    "Archive Server"
                  ])}

                  {renderFiveToggles(historicalData, setHistoricalData, [
                    "Enable Auto-Archiving",
                    "Enable Trend Overlays",
                    "Enable Compression",
                    "Enable Data Validation",
                    "Enable Offline Sync"
                  ])}

                  {renderFivePickers(
                    historicalData,
                    setHistoricalData,
                    [
                      "Retention Policy",
                      "Archival Schedule",
                      "Trend Resolution",
                      "Archival Method",
                      "Logging Mode"
                    ],
                    [
                      ["30 Days", "90 Days", "1 Year", "Indefinite"],
                      ["Hourly", "Daily", "Weekly", "Monthly"],
                      ["High", "Medium", "Low"],
                      ["Auto-Archive", "Manual", "Hybrid"],
                      ["Continuous", "Event-Based", "Scheduled", "On-Demand"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setHistoricalModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setHistoricalModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/** Alarm Management Popup */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setAlarmModalVisible(true)}
            >
              <Text style={styles.buttonText}>Alarm Management</Text>
            </TouchableOpacity>
            <Modal visible={alarmModalVisible} animationType="slide" transparent>
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Alarm Management</Text>
                  <Text style={styles.bulletText}>
                    - Configure thresholds & priorities.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Acknowledgment workflows & escalation rules.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Integration with notifications (SMS, email).
                  </Text>
                  <Text style={styles.bulletText}>
                    - Historical logs for compliance/audit.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Operator notes & auto-ack options.
                  </Text>

                  {renderFiveTextInputs(alarmData, setAlarmData, [
                    "Number of Alarms",
                    "Default Threshold",
                    "Alarm Server URL",
                    "Backup Alarm Server",
                    "Alarm Group"
                  ])}

                  {renderFiveToggles(alarmData, setAlarmData, [
                    "Enable Escalations",
                    "Enable Auto-Ack",
                    "Enable Alarm Logging",
                    "Enable Operator Notes",
                    "Enable Historical Alerts"
                  ])}

                  {renderFivePickers(
                    alarmData,
                    setAlarmData,
                    [
                      "Default Priority",
                      "Notification Method",
                      "Escalation Mode",
                      "Backup Method",
                      "Coverage Type"
                    ],
                    [
                      ["Low", "Medium", "High", "Critical"],
                      ["Email", "SMS", "PagerDuty", "Slack"],
                      ["Immediate", "Staged", "Time-Based"],
                      ["SMS Backup", "Email Backup", "Push Only"],
                      ["24/7 Coverage", "Business Hours", "Custom Hours"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setAlarmModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setAlarmModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/** Control & Commands Popup */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setControlModalVisible(true)}
            >
              <Text style={styles.buttonText}>Control & Commands</Text>
            </TouchableOpacity>
            <Modal visible={controlModalVisible} animationType="slide" transparent>
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Control & Commands</Text>
                  <Text style={styles.bulletText}>
                    - Remotely start/stop critical equipment.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Role-based permissions & interlocks.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Logs of operator commands for compliance.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Fail-safe & fallback routines recommended.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Real-time feedback on success/fail states.
                  </Text>

                  {renderFiveTextInputs(controlData, setControlData, [
                    "Max Controlled Units",
                    "Command Server IP",
                    "Fail-Safe Timeout",
                    "Operator Password",
                    "Override Code"
                  ])}

                  {renderFiveToggles(controlData, setControlData, [
                    "Enable Interlocks",
                    "Enable Manual Override",
                    "Enable Command Logging",
                    "Enable Command Queues",
                    "Enable Safety Checks"
                  ])}

                  {renderFivePickers(
                    controlData,
                    setControlData,
                    [
                      "Control Mode",
                      "Interlock Scheme",
                      "Access Level",
                      "Override Mechanism",
                      "Safety Mode"
                    ],
                    [
                      ["Manual", "Auto", "Semi-Auto"],
                      ["Interlocked", "Independent", "Hybrid"],
                      ["Operator Only", "Admin Only", "Any User"],
                      ["Remote Override", "Local Override", "None"],
                      ["Fail-Safe", "Fail-Open", "Fail-Closed"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setControlModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setControlModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/** ... (Repeat the same symmetrical button row approach for other popups) */}

            {/** 5. USER MANAGEMENT */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setUserModalVisible(true)}
            >
              <Text style={styles.buttonText}>User Management</Text>
            </TouchableOpacity>
            <Modal visible={userModalVisible} animationType="slide" transparent>
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>User Management</Text>
                  <Text style={styles.bulletText}>
                    - Add/remove users & define roles.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Password & MFA policies for security.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Activity logs for audits & compliance.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Hierarchical roles & multi-site management.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Auto-provisioning or user expiry for contractors.
                  </Text>

                  {renderFiveTextInputs(userData, setUserData, [
                    "Max Users",
                    "Default Password Expiry",
                    "Password Complexity",
                    "MFA Provider",
                    "User Groups"
                  ])}

                  {renderFiveToggles(userData, setUserData, [
                    "Enable MFA",
                    "Enable Guest Access",
                    "Enable Password Recovery",
                    "Enable Auto-Provisioning",
                    "Enable User Expiry"
                  ])}

                  {renderFivePickers(
                    userData,
                    setUserData,
                    [
                      "Role Template 1",
                      "Role Template 2",
                      "Role Template 3",
                      "MFA Setting",
                      "Permission Level"
                    ],
                    [
                      ["Viewer", "Operator", "Admin"],
                      ["Viewer", "Operator", "Admin"],
                      ["Viewer", "Operator", "Admin"],
                      ["MFA Enabled", "MFA Disabled", "2FA SMS"],
                      ["Low", "Medium", "High", "Full"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setUserModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setUserModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/** 6. SECURITY & NETWORK SETTINGS */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setSecurityModalVisible(true)}
            >
              <Text style={styles.buttonText}>Security & Network Settings</Text>
            </TouchableOpacity>
            <Modal visible={securityModalVisible} animationType="slide" transparent>
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Security & Network Settings</Text>
                  <Text style={styles.bulletText}>
                    - Manage firewalls, VPN, encryption levels.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Certificates & intrusion detection systems.
                  </Text>
                  <Text style={styles.bulletText}>
                    - IP whitelisting or zero-trust approach.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Compliant with ISA/IEC, NIST, etc.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Role-based network segmentation recommended.
                  </Text>

                  {renderFiveTextInputs(securityData, setSecurityData, [
                    "Firewall Rules Count",
                    "VPN Server Address",
                    "Allowed IP Range",
                    "Certificate Authority",
                    "Port Restrictions"
                  ])}

                  {renderFiveToggles(securityData, setSecurityData, [
                    "Enable VPN",
                    "Enable Firewall",
                    "Enable IDPS",
                    "Enable Secure Boot",
                    "Enable Whitelisting"
                  ])}

                  {renderFivePickers(
                    securityData,
                    setSecurityData,
                    [
                      "Encryption Level",
                      "VPN Mode",
                      "Firewall Profile",
                      "IDPS Mode",
                      "TLS/SSL Version"
                    ],
                    [
                      ["AES-128", "AES-256", "RSA-2048", "ECC"],
                      ["VPN On", "VPN Off", "Split Tunneling"],
                      ["Firewall Strict", "Firewall Moderate", "Firewall Off"],
                      ["IDPS Enabled", "IDPS Alert Only", "IDPS Off"],
                      ["TLS 1.2", "TLS 1.3", "SSL 3.0"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setSecurityModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setSecurityModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/** Repeat the same symmetrical approach for the remaining popups */}
            {/* Reporting & Analytics */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setReportingModalVisible(true)}
            >
              <Text style={styles.buttonText}>Reporting & Analytics</Text>
            </TouchableOpacity>
            <Modal
              visible={reportingModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Reporting & Analytics</Text>
                  <Text style={styles.bulletText}>
                    - Scheduled/on-demand performance reports.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Predictive analytics & root cause analysis.
                  </Text>
                  <Text style={styles.bulletText}>
                    - KPI dashboards (OEE, uptime, efficiency).
                  </Text>
                  <Text style={styles.bulletText}>
                    - Customizable templates & branding.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Exports: PDF, CSV, Excel, or auto-email.
                  </Text>

                  {renderFiveTextInputs(reportingData, setReportingData, [
                    "Report Frequency (days)",
                    "Custom Report Title",
                    "Max Report Pages",
                    "Analytics Server URL",
                    "Email Distribution List"
                  ])}

                  {renderFiveToggles(reportingData, setReportingData, [
                    "Enable Advanced Analytics",
                    "Enable Auto-Scheduling",
                    "Enable Graphical Charts",
                    "Enable PDF Export",
                    "Enable Email Notifications"
                  ])}

                  {renderFivePickers(
                    reportingData,
                    setReportingData,
                    [
                      "Report Interval",
                      "Analytics Type",
                      "Template Option 1",
                      "Template Option 2",
                      "Export Format"
                    ],
                    [
                      ["Daily", "Weekly", "Monthly", "Quarterly"],
                      ["Predictive Analytics", "Descriptive", "Diagnostic", "Prescriptive"],
                      ["Corporate Template", "Industrial Template", "Minimal Template"],
                      ["Extended Layout", "Compact Layout"],
                      ["CSV", "PDF", "Excel", "All"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setReportingModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setReportingModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/* System Health & Diagnostics */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setHealthModalVisible(true)}
            >
              <Text style={styles.buttonText}>System Health & Diagnostics</Text>
            </TouchableOpacity>
            <Modal
              visible={healthModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>System Health & Diagnostics</Text>
                  <Text style={styles.bulletText}>
                    - Monitor CPU/memory usage & device connectivity.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Redundancy & failover checks recommended.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Diagnostic logs for error/warning events.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Performance metrics for real-time data flow.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Automated error reporting & alerts.
                  </Text>

                  {renderFiveTextInputs(healthData, setHealthData, [
                    "Polling Frequency (sec)",
                    "Health Server URL",
                    "Max Log Size (MB)",
                    "Diagnostic Email",
                    "Failover Threshold"
                  ])}

                  {renderFiveToggles(healthData, setHealthData, [
                    "Enable Detailed Diagnostics",
                    "Enable Memory Logging",
                    "Enable CPU Profiling",
                    "Enable Network Watch",
                    "Enable Automatic Failover"
                  ])}

                  {renderFivePickers(
                    healthData,
                    setHealthData,
                    [
                      "Monitoring Mode",
                      "Performance Mode",
                      "Diagnostic Mode",
                      "Log Detail Level",
                      "Network Health Check"
                    ],
                    [
                      ["24/7 Monitoring", "Business Hours", "Manual Trigger"],
                      ["Performance Mode", "Energy Saver", "Normal"],
                      ["Diagnostic Mode", "Alert Mode", "Silent Mode"],
                      ["Low", "Medium", "High", "Verbose"],
                      ["ICMP Only", "SNMP", "TCP/UDP Checks"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setHealthModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setHealthModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/* Maintenance Scheduling */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setMaintenanceModalVisible(true)}
            >
              <Text style={styles.buttonText}>Maintenance Scheduling</Text>
            </TouchableOpacity>
            <Modal
              visible={maintenanceModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Maintenance Scheduling</Text>
                  <Text style={styles.bulletText}>
                    - Plan tasks for equipment upkeep & intervals.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Set reminders by runtime hours/calendar.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Predictive or reactive approach supported.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Track spare parts & critical spares usage.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Approvals & logs for compliance or audits.
                  </Text>

                  {renderFiveTextInputs(maintenanceData, setMaintenanceData, [
                    "Schedule Interval (days)",
                    "Maintenance Server URL",
                    "Max Tasks Allowed",
                    "Spare Parts Inventory",
                    "Notification Lead Time"
                  ])}

                  {renderFiveToggles(maintenanceData, setMaintenanceData, [
                    "Enable Predictive Maintenance",
                    "Enable Task Auto-Close",
                    "Enable Maintenance Alerts",
                    "Enable Work Order Approvals",
                    "Enable Spare Parts Auto-Order"
                  ])}

                  {renderFivePickers(
                    maintenanceData,
                    setMaintenanceData,
                    [
                      "Interval 1",
                      "Interval 2",
                      "Interval 3",
                      "Maintenance Type",
                      "Spare Parts Policy"
                    ],
                    [
                      ["Daily", "Weekly", "Bi-Weekly", "Monthly"],
                      ["Bi-Weekly", "Monthly", "Quarterly"],
                      ["Monthly", "Quarterly", "Yearly"],
                      ["Predictive", "Reactive", "Preventive"],
                      ["Critical Spares", "All Spares", "On-Demand"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setMaintenanceModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setMaintenanceModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/* Notifications & Alerts */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setNotificationsModalVisible(true)}
            >
              <Text style={styles.buttonText}>Notifications & Alerts</Text>
            </TouchableOpacity>
            <Modal
              visible={notificationsModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Notifications & Alerts</Text>
                  <Text style={styles.bulletText}>
                    - Push, email, SMS for critical events.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Group by severity or system area.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Quiet hours to minimize alert fatigue.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Alert logs with timestamps & statuses.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Slack, Teams, PagerDuty integrations.
                  </Text>

                  {renderFiveTextInputs(notificationsData, setNotificationsData, [
                    "Notification Volume (max/day)",
                    "Email Recipients",
                    "SMS Gateway",
                    "Slack Channel",
                    "PagerDuty Key"
                  ])}

                  {renderFiveToggles(notificationsData, setNotificationsData, [
                    "Enable Quiet Hours",
                    "Enable Urgent Alerts",
                    "Enable Daily Summary",
                    "Enable Escalations",
                    "Enable Read Receipts"
                  ])}

                  {renderFivePickers(
                    notificationsData,
                    setNotificationsData,
                    [
                      "Integration 1",
                      "Integration 2",
                      "Integration 3",
                      "Integration 4",
                      "Integration 5"
                    ],
                    [
                      ["PagerDuty", "Slack", "Teams", "Email"],
                      ["Slack", "Teams", "SMS", "None"],
                      ["Email", "Mobile App", "Fax", "None"],
                      ["SMS", "Push Notification", "Call", "None"],
                      ["Microsoft Teams", "Zoom Chat", "Hangouts", "None"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setNotificationsModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setNotificationsModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/* Localization & Language */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setLocalizationModalVisible(true)}
            >
              <Text style={styles.buttonText}>Localization & Language Settings</Text>
            </TouchableOpacity>
            <Modal
              visible={localizationModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>
                    Localization & Language Settings
                  </Text>
                  <Text style={styles.bulletText}>
                    - Multiple languages for global teams.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Adjust measurement units & time zones.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Automatic or manual locale override.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Translate alarms, notifications, UI text.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Region-specific date/number formatting.
                  </Text>

                  {renderFiveTextInputs(localizationData, setLocalizationData, [
                    "Default Language",
                    "Fallback Language",
                    "Time Zone",
                    "Date Format",
                    "Number Format"
                  ])}

                  {renderFiveToggles(localizationData, setLocalizationData, [
                    "Use Metric System",
                    "Enable Localized Alarms",
                    "Enable Localized Dashboards",
                    "Enable Auto-Detect",
                    "Enable Regional Holidays"
                  ])}

                  {renderFivePickers(
                    localizationData,
                    setLocalizationData,
                    [
                      "Language 1",
                      "Language 2",
                      "Language 3",
                      "Region 1",
                      "Region 2"
                    ],
                    [
                      ["English", "Spanish", "French", "Chinese", "German"],
                      ["Metric", "Imperial", "Hybrid"],
                      ["EU Format", "US Format", "APAC Format", "Global Format"],
                      ["America/New_York", "Europe/Berlin", "Asia/Shanghai"],
                      ["Global", "Regional", "Local"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setLocalizationModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setLocalizationModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>

            {/* Theme & Display */}
            <TouchableOpacity
              style={styles.button}
              onPress={() => setThemeModalVisible(true)}
            >
              <Text style={styles.buttonText}>Theme & Display Preferences</Text>
            </TouchableOpacity>
            <Modal
              visible={themeModalVisible}
              animationType="slide"
              transparent
            >
              <View style={styles.modalOverlay}>
                <ScrollView style={styles.popupContainer}>
                  <Text style={styles.modalHeader}>Theme & Display Preferences</Text>
                  <Text style={styles.bulletText}>
                    - Switch between light/dark modes.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Customize chart colors, widget layouts.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Personalize dashboards per user.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Adjust animation speed & refresh rates.
                  </Text>
                  <Text style={styles.bulletText}>
                    - Accessibility options like high contrast.
                  </Text>

                  {renderFiveTextInputs(themeData, setThemeData, [
                    "Custom Font Size (px)",
                    "Header Title",
                    "Footer Message",
                    "Logo URL",
                    "Animation Speed"
                  ])}

                  {renderFiveToggles(themeData, setThemeData, [
                    "Enable Dark Mode",
                    "Enable High Contrast",
                    "Enable Large Icons",
                    "Enable Animations",
                    "Enable Auto-Night Mode"
                  ])}

                  {renderFivePickers(
                    themeData,
                    setThemeData,
                    [
                      "Base Mode",
                      "Alternate Mode",
                      "Contrast Mode",
                      "Color Theme",
                      "Font Size Preset"
                    ],
                    [
                      ["Light Mode", "Dark Mode", "System Default"],
                      ["Dark Mode", "Light Mode", "System"],
                      ["High Contrast", "Normal"],
                      ["Blue Theme", "Gray Theme", "Green Theme", "Custom"],
                      ["Small", "Medium", "Large", "Huge"]
                    ]
                  )}

                  <View style={styles.popupButtonRow}>
                    <TouchableOpacity
                      style={[styles.popupButton, { backgroundColor: "#ccc" }]}
                      onPress={() => cancelModal(setThemeModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.popupButton}
                      onPress={() => closeModal(setThemeModalVisible)}
                    >
                      <Text style={styles.popupButtonText}>Save & Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </Modal>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
};

export default SCADASettingsScreen;

/**************************************************************************
 * STYLES
 **************************************************************************/
const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "transparent"
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "rgba(245,245,245,0.7)"
  },
  backButtonText: {
    fontSize: 16,
    color: "#007BFF"
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "transparent"
  },
  header: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
    color: "#333"
  },
  button: {
    backgroundColor: "#007BFF",
    padding: 15,
    borderRadius: 8,
    marginVertical: 8
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    textAlign: "center"
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center"
  },
  popupContainer: {
    marginTop: 50,
    marginBottom: 50,
    alignSelf: "center",
    width: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 20
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333"
  },
  bulletText: {
    fontSize: 14,
    marginBottom: 3,
    color: "#444"
  },
  formLabel: {
    fontSize: 16,
    marginTop: 15,
    marginBottom: 5,
    color: "#333",
    fontWeight: "500"
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    color: "#333"
  },
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 10
  },
  popupButtonRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 20
  },
  popupButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8
  },
  popupButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600"
  }
});
