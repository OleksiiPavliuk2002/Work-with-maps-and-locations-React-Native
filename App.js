import { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, TextInput, Button } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";

const ZOOM_LEVEL = 15;
const ANIMATION_DURATION = 2000;

const MOCK_LOCATION = {
  coords: {
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  },
};

export default function App() {
  const [location, setLocation] = useState(MOCK_LOCATION);
  const [errorMsg, setErrorMsg] = useState(null);
  const [address, setAddress] = useState("");
  const [marker, setMarker] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const getLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          if (mounted) setErrorMsg("Permission to access location was denied");
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({});
        if (mounted) {
          setLocation(currentLocation);
          centerMapOnMarker({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          });
        }
      } catch (error) {
        console.error("Error getting location:", error);
      }
    };

    getLocation();

    return () => {
      mounted = false;
    };
  }, []);

  const handleAddMarker = async () => {
    if (!address.trim()) return;

    try {
      const geocode = await Location.geocodeAsync(address);
      if (geocode && geocode.length > 0) {
        const newMarker = {
          coordinate: {
            latitude: geocode[0].latitude,
            longitude: geocode[0].longitude,
          },
        };
        setMarker(newMarker);
        setErrorMsg(null);
        centerMapOnMarker(newMarker.coordinate);
      } else {
        setErrorMsg("Address not found");
      }
    } catch (error) {
      setErrorMsg("Address not found");
    }
  };

  const centerMapOnMarker = (coordinate) => {
    if (mapRef.current && coordinate) {
      mapRef.current.animateCamera(
        {
          center: {
            latitude: coordinate.latitude,
            longitude: coordinate.longitude,
          },
          zoom: ZOOM_LEVEL,
        },
        { duration: ANIMATION_DURATION }
      );
    }
  };

  const centerOnUserLocation = () => {
    if (location) {
      centerMapOnMarker({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    }
  };

  const coordinates = [];
  if (location && marker) {
    coordinates.push(
      {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      },
      marker.coordinate
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
        onMapReady={centerOnUserLocation}
        testID="map-view"
      >
        {marker && (
          <>
            <Marker
              coordinate={marker.coordinate}
              title="Selected Location"
              description={address}
              testID="marker"
            />
            {coordinates.length > 1 && (
              <Polyline
                coordinates={coordinates}
                strokeColor="#FF0000"
                strokeWidth={3}
                testID="polyline"
              />
            )}
          </>
        )}
      </MapView>
      <TextInput
        style={styles.input}
        placeholder="Enter the address"
        value={address}
        onChangeText={setAddress}
        testID="address-input"
      />
      <View style={styles.buttonContainer}>
        <Button
          title="Add marker"
          onPress={handleAddMarker}
          testID="add-marker-button"
        />
        {marker && (
          <Button
            title="Center the marker"
            onPress={() => centerMapOnMarker(marker.coordinate)}
            testID="center-marker-button"
          />
        )}
      </View>
      {errorMsg && (
        <View testID="error-message" style={styles.errorMessage}>
          <Text>{errorMsg}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  map: {
    flex: 1,
    width: '100%',
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 5,
    marginLeft: 10,
    marginRight: 10,
  },
  errorMessage: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: "white",
    padding: 10,
    borderRadius: 5,
    zIndex: 1000,
    elevation: 3,
  },
});
