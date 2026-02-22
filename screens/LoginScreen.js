// LoginScreen.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

// Mock credentials for demonstration
const mockUsername = "";
const mockPassword = "";

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Animated value for welcome text
  const welcomeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate the welcome text in a spring-like manner
    Animated.spring(welcomeAnim, {
      toValue: 1,
      speed: 1,
      bounciness: 15,
      useNativeDriver: true,
    }).start();
  }, [welcomeAnim]);

  const handleLogin = () => {
    setLoading(true); // Show loading indicator
    setTimeout(() => {
      // Simulate an API call delay (1.5s)
      if (username === mockUsername && password === mockPassword) {
        setLoading(false);
        Alert.alert("Login Successful", "Welcome to the Dashboard!");
        navigation.navigate("Dashboard");
      } else {
        setLoading(false);
        Alert.alert("Invalid Credentials", "Please check your username or password.");
      }
    }, 1500);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient
        colors={["#5B86E5", "#36D1DC"]} // Soft gradient from top to bottom
        style={styles.gradientContainer}
      >
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {/* Animated “Welcome” message */}
          <Animated.View
            style={[
              styles.animatedHeader,
              {
                transform: [
                  {
                    scale: welcomeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ],
                opacity: welcomeAnim,
              },
            ]}
          >
            <Text style={styles.title}>Welcome Back to Grimaldi Engineering</Text>
          </Animated.View>

          {/* Input container with icons */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={22} color="#fff" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#cccccc"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                editable={true}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={22} color="#fff" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#cccccc"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                editable={true}
              />
            </View>
          </View>

          {/* Login Button or Loading Spinner */}
          {loading ? (
            <ActivityIndicator size="large" color="#fff" style={{ marginTop: 30 }} />
          ) : (
            <TouchableOpacity style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>Log In</Text>
            </TouchableOpacity>
          )}

          {/* Sign Up link */}
          <TouchableOpacity
            style={styles.signupContainer}
            onPress={() => Alert.alert("Sign Up", "Redirecting to Sign Up...")}
          >
            <Text style={styles.signupText}>
              Don’t have an account?{" "}
              <Text style={{ fontWeight: "700", color: "#fff" }}>Sign Up</Text>
            </Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 25,
  },
  animatedHeader: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: 30,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 10,
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 48,
    color: "#fff",
    fontSize: 16,
  },
  button: {
    backgroundColor: "rgba(0,0,0,0.25)",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
    marginHorizontal: 20,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  signupContainer: {
    marginTop: 30,
    alignSelf: "center",
  },
  signupText: {
    fontSize: 16,
    color: "#fff",
  },
});

export default LoginScreen;
