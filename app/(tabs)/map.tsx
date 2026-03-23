/**
 * References used:
 * - Expo location:
 *   https://docs.expo.dev/versions/latest/sdk/location/
 *
 * - Haversine formula:
 *   https://medium.com/@gega.abzianidze.1/haversine-formula-in-react-native-abda04843888
 *
 * - shadowOffset:
 *   https://reactnative.dev/docs/shadow-props
 */

import * as Location from "expo-location";
import { Fragment, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Circle, Marker } from "react-native-maps";

type Disaster = {
  id: string;
  latitude: number;
  longitude: number;
  radius: number;
  status: "ongoing" | "potential";
  category: "earthquake" | "tsunami" | "hurricane" | "wildfire" | "flood";
};

export default function Map() {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [mapReady, setMapReady] = useState(false);
  const [showPrompt, setShowPrompt] = useState(true);

  const [disasters] = useState<Disaster[]>([
    {
      id: "1",
      latitude: 1.399488,
      longitude: 103.7935,
      radius: 1000, // meters
      status: "ongoing",
      category: "tsunami",
    },
    {
      id: "3",
      latitude: 1.391424,
      longitude: 103.809717,
      radius: 400, // meters
      status: "ongoing",
      category: "earthquake",
    },
    {
      id: "2",
      latitude: 1.391061,
      longitude: 103.799079,
      radius: 500, // meters
      status: "potential",
      category: "flood",
    },
    {
      id: "4",
      latitude: 1.396428,
      longitude: 103.823218,
      radius: 1500, // meters
      status: "potential",
      category: "wildfire",
    },
  ]);

  const getAbbreviation = (category: Disaster["category"]) => {
    switch (category) {
      case "earthquake":
        return "EQ";
      case "tsunami":
        return "TS";
      case "hurricane":
        return "HU";
      case "wildfire":
        return "WF";
      case "flood":
        return "FL";
      default:
        return "?";
    }
  };

  // Simulated location for demonstration purposes
  const USE_SIMULATED_LOCATION = true;
  const simulatedLocation = {
    latitude: 1.393076,
    longitude: 103.80396,
  };

  // Request permission after user agrees to prompt
  const requestLocationAccess = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission denied",
        "Location is required to use this feature.",
      );
      return;
    }

    const userLocation = await Location.getCurrentPositionAsync({});
    setLocation(userLocation);
  };

  // Check distance after location access is granted
  useEffect(() => {
    if (!location || !mapReady) return;

    const { latitude, longitude } = USE_SIMULATED_LOCATION
      ? simulatedLocation
      : location.coords;

    checkDistanceWarnings(latitude, longitude);
  }, [location, mapReady]);

  // Haversine formula
  const getDistance = (
    latitude1: number,
    longitude1: number,
    latitude2: number,
    longitude2: number,
  ) => {
    const r = 6371000; // Earth's radius in meters
    const toRad = (deg: number) => deg * (Math.PI / 180);
    const dLatitude = toRad(latitude2 - latitude1);
    const dLongitude = toRad(longitude2 - longitude1);
    const a =
      Math.sin(dLatitude / 2) * Math.sin(dLatitude / 2) +
      Math.cos(toRad(latitude1)) *
        Math.cos(toRad(latitude2)) *
        Math.sin(dLongitude / 2) *
        Math.sin(dLongitude / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return r * c;
  };

  // Distance warning logic
  const checkDistanceWarnings = (
    userLatitude: number,
    userLongitude: number,
  ) => {
    for (const d of disasters) {
      const distance = getDistance(
        userLatitude,
        userLongitude,
        d.latitude,
        d.longitude,
      );

      if (distance <= d.radius) {
        Alert.alert(
          "⚠️ Disaster Warning",
          "You are inside a disaster zone. Please evacuate immediately.",
          [{ text: "OK" }],
        );
        return; // Prevent multiple alerts
      } else if (distance <= d.radius + 200) {
        Alert.alert(
          "⚠️ Disaster Nearby",
          "You are approaching a disaster zone.",
          [{ text: "OK" }],
        );
        return;
      }
    }
  };

  // Show permission modal first
  if (showPrompt) {
    return (
      <View style={styles.modalContainer}>
        <View style={styles.modalBox}>
          <Text style={styles.title}>Location Usage</Text>
          <Text style={styles.text}>This app uses your location only to:</Text>
          <Text style={styles.text}>- Show nearby disaster alerts</Text>
          <Text style={styles.text}>- Display local emergency resources</Text>
          <Text style={styles.text}>- Notify you during emergencies</Text>
          <Text style={[styles.text, { marginTop: 20 }]}>
            Your location data will not be stored, tracked or shared.
          </Text>
          <Text style={[styles.text, { marginTop: 10 }]}>
            By continuing, it would mean that you have understood and accepted
            the location usage terms.
          </Text>
          <View style={styles.button}>
            <Button
              title="Continue"
              onPress={() => {
                setShowPrompt(false);
                requestLocationAccess();
              }}
            />
          </View>
        </View>
      </View>
    );
  }

  // Loading state
  if (!location) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const { latitude, longitude } = USE_SIMULATED_LOCATION
    ? simulatedLocation
    : location.coords;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation
        onMapReady={() => setMapReady(true)}
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {/* User marker */}
        <Marker coordinate={{ latitude, longitude }} title="You are here" />

        {/* Disaster zones */}
        {disasters.map((d) => (
          <Fragment key={d.id}>
            <Circle
              center={{ latitude: d.latitude, longitude: d.longitude }}
              radius={d.radius}
              strokeColor={d.status === "ongoing" ? "red" : "orange"}
              fillColor={
                d.status === "ongoing"
                  ? "rgba(255,0,0,0.3)"
                  : "rgba(255,165,0,0.3)"
              }
            />
            {/* Category label */}
            <Marker
              coordinate={{ latitude: d.latitude, longitude: d.longitude }}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={styles.labelContainer}>
                <Text style={styles.labelText}>
                  {getAbbreviation(d.category)}
                </Text>
              </View>
            </Marker>
          </Fragment>
        ))}
      </MapView>

      {/* Floating bottom note */}
      <View style={styles.bottomNote}>
        <Text style={styles.bottomText}>
          Location is used only to provide nearby disaster alerts and local
          resources.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalBox: {
    width: "85%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  text: {
    fontSize: 14,
    marginBottom: 5,
  },
  button: {
    marginTop: 15,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  labelContainer: {
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    width: 28,
    height: 28,
  },
  labelText: {
    color: "black",
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
  },
  bottomNote: {
    position: "absolute",
    bottom: 10,
    left: 20,
    right: 20,
    backgroundColor: "rgba(255,255,255,0.7)",
    padding: 8,
    borderRadius: 12,
    shadowColor: "black",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  bottomText: {
    color: "#666666",
    fontSize: 10,
    textAlign: "center",
  },
});
