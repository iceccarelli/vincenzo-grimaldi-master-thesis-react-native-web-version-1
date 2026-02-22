import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import axios from 'axios';
import styles from './styles'; // Assuming styles are imported from a centralized stylesheet

const DeviceConfigScreen = () => {
  const [deviceConfig, setDeviceConfig] = useState('');
  const [loading, setLoading] = useState(false); // To handle loading states for saving/fetching

  useEffect(() => {
    setLoading(true); // Start loading indicator when fetching data
    // Mock API call to fetch device configuration
    axios.get('https://your-backend-api/device-config')
      .then((response) => {
        setDeviceConfig(response.data.config);
        setLoading(false); // Stop loading after fetching the data
      })
      .catch((error) => {
        console.error('Error fetching device config:', error);
        setLoading(false);
        Alert.alert('Error', 'Failed to fetch device configuration.');
      });
  }, []);

  const handleSave = () => {
    setLoading(true); // Show loading indicator when saving
    // Save the configuration back to the server
    axios.post('https://your-backend-api/device-config', { config: deviceConfig })
      .then(() => {
        setLoading(false); // Hide loading indicator after save
        Alert.alert('Success', 'Configuration Saved!');
      })
      .catch((error) => {
        setLoading(false);
        console.error('Error saving config:', error);
        Alert.alert('Error', 'Failed to save configuration.');
      });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Device Configuration</Text>
        <TextInput
          value={deviceConfig}
          onChangeText={setDeviceConfig}
          placeholder="Enter device configuration"
          style={styles.input}
          placeholderTextColor="#aaa"
        />
        
        {/* Show loading spinner when saving or fetching data */}
        {loading ? (
          <ActivityIndicator size="large" color="#3498db" style={styles.spinner} />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>Save Configuration</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default DeviceConfigScreen;
