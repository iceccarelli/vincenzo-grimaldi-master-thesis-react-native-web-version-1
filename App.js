/**
 * App.js
 *
 * --------------------------- 1) DOCKERFILE ---------------------------
 *
 * // Dockerfile
 * ----------------------------------------------------------------------------
 * FROM node:16
 *
 * # Create app directory
 * WORKDIR /usr/src/app
 *
 * # Copy package.json and package-lock.json
 * COPY package*.json ./
 *
 * # Install dependencies
 * RUN npm install
 *
 * # Copy the rest of the application code
 * COPY . .
 *
 * # Expose the Metro Bundler port (default is 8081)
 * EXPOSE 8081
 *
 * # Start the Metro bundler for React Native
 * CMD [ "npm", "start" ]
 *
 * Usage:
 * 1. Build the image: 
 *    docker build -t your-dockerhub-username/react-native-app:latest .
 * 2. Run the container locally:
 *    docker run -p 8081:8081 --name my-react-native-app your-dockerhub-username/react-native-app:latest
 *
 * ------------------------ 2) DOCKER-COMPOSE EXAMPLE -------------------------
 *
 * // docker-compose.yml
 * ----------------------------------------------------------------------------
 * version: "3.8"
 * services:
 *   react-native-app:
 *     build: .
 *     ports:
 *       - "8081:8081"
 *     volumes:
 *       - .:/usr/src/app
 *     command: npm start
 *
 * Usage:
 * 1. In the same folder as your Dockerfile, run:
 *    docker-compose up --build
 * 2. Access the Metro bundler on localhost:8081 (if needed).
 *
 * --------------------------- 3) KUBERNETES ---------------------------
 *
 * // deployment.yaml
 * ----------------------------------------------------------------------------
 * apiVersion: apps/v1
 * kind: Deployment
 * metadata:
 *   name: react-native-app-deployment
 * spec:
 *   replicas: 1
 *   selector:
 *     matchLabels:
 *       app: react-native-app
 *   template:
 *     metadata:
 *       labels:
 *         app: react-native-app
 *     spec:
 *       containers:
 *       - name: react-native-app
 *         # Make sure this image is pushed to Docker Hub or another container registry
 *         image: your-dockerhub-username/react-native-app:latest
 *         ports:
 *         - containerPort: 8081
 *
 * // service.yaml
 * ----------------------------------------------------------------------------
 * apiVersion: v1
 * kind: Service
 * metadata:
 *   name: react-native-app-service
 * spec:
 *   selector:
 *     app: react-native-app
 *   type: LoadBalancer
 *   ports:
 *     - protocol: TCP
 *       port: 80
 *       targetPort: 8081
 *
 * Usage:
 * 1. Make sure your Docker image is pushed to your container registry.
 * 2. kubectl apply -f deployment.yaml
 * 3. kubectl apply -f service.yaml
 * 4. Once the LoadBalancer is ready, it will expose a publicly accessible IP or DNS
 *    where the service is running.
 *
 * Note:
 * - If you are using Auth0 or any other auth service, you can supply environment variables 
 *   via Kubernetes config maps or secrets to avoid committing secrets into your code.
 * - For a React Native mobile project, the container approach typically applies to 
 *   hosting the development/bundler environment or a web build (if using React Native for web).
 * - Ensure that your local machine or CI/CD environment is set up to handle native
 *   mobile builds if you intend to build actual .apk or .ipa files.
 * ------------------------------------------------------------------------------------
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// ========================================================================
// Auth0 Integration (Optional)
// ========================================================================
// import Auth0 from 'react-native-auth0';
// const auth0 = new Auth0({
//   domain: 'YOUR_AUTH0_DOMAIN',
//   clientId: 'YOUR_AUTH0_CLIENT_ID'
// });
//
// // Example function to initiate Auth0 login
// async function loginWithAuth0() {
//   try {
//     const credentials = await auth0.webAuth.authorize({
//       scope: 'openid profile email'
//     });
//     console.log('Access Token:', credentials.accessToken);
//   } catch (error) {
//     console.error('Login Error:', error);
//   }
// }

// ========================================================================
// Screen Components
// ========================================================================
import LoginScreen from './screens/LoginScreen';
import DataGeneratorStoragePage from './screens/DataGeneratorStoragePage';
import Bus_Voltage_Impact_Analysis from './screens/Bus_Voltage_Impact_Analysis';
import Regression_Residuals from './screens/Regression_Residuals';
import NotificationsScreen from './screens/NotificationsScreen';
import Multi_Core_Resource_Monitor from './screens/Multi_Core_Resource_Monitor';
import LQM_Live_Data_Chart from './screens/LQM_Live_Data_Chart';
import DeviceConfigScreen from './screens/DeviceConfigScreen';
import DataVisualizationScreen from './screens/DataVisualizationScreen';
import DashboardScreen from './screens/DashboardScreen';
import PowerGridUMLScreen from './screens/PowerGridUML';
import AIFaultDetection_1 from './screens/AIFaultDetection_1';
import Live_Synchrophasor_Data_Visualization from './screens/Live_Synchrophasor_Data_Visualization';
import Comparative_Anomaly_Detection_Methods from './screens/Comparative_Anomaly_Detection_Methods';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen
          name="AIFaultDetection_1"
          component={AIFaultDetection_1}
          options={{ title: 'HV Fault Detection' }}
        />
        <Stack.Screen name="PowerGridUML" component={PowerGridUMLScreen} />
        <Stack.Screen
          name="Comparative_Anomaly_Detection_Methods"
          component={Comparative_Anomaly_Detection_Methods}
        />
        <Stack.Screen
          name="Bus_Voltage_Impact_Analysis"
          component={Bus_Voltage_Impact_Analysis}
        />
        <Stack.Screen
          name="Live_Synchrophasor_Data_Visualization"
          component={Live_Synchrophasor_Data_Visualization}
        />
        <Stack.Screen name="Regression_Residuals" component={Regression_Residuals} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen
          name="Multi_Core_Resource_Monitor"
          component={Multi_Core_Resource_Monitor}
        />
        <Stack.Screen name="LQM_Live_Data_Chart" component={LQM_Live_Data_Chart} />
        <Stack.Screen
          name="DataGeneratorStoragePage"
          component={DataGeneratorStoragePage}
        />
        <Stack.Screen name="DeviceConfig" component={DeviceConfigScreen} />
        <Stack.Screen name="DataVisualization" component={DataVisualizationScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}