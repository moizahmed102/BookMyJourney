import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { firebase } from "../config";
import { Picker } from "@react-native-picker/picker";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";

const HotelLocationScreen = () => {
  const [name, setName] = useState("");
  const [rating, setRating] = useState("");
  const [city, setCity] = useState("");
  const [numberOfRooms, setNumberOfRooms] = useState("1");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [pricePerNight, setPricePerNight] = useState("");
  const [location, setLocation] = useState({
    latitude: 0, // Initial latitude
    longitude: 0, // Initial longitude
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const handleCreateHotelLocation = async () => {
    if (
      name === "" ||
      rating === "" ||
      city === "" ||
      numberOfRooms === "" ||
      description === "" ||
      address === "" ||
      pricePerNight === ""
    ) {
      Alert.alert("Fill all the fields.");
      return;
    }

    if (parseInt(pricePerNight) > 40000) {
      Alert.alert(
        "Invalid price per night. Please enter a value less than Rs. 40000."
      );
      return;
    }

    try {
      const db = firebase.firestore();

      const collectionRef = db.collection("Hotel-Location");
      const querySnapshot = await collectionRef.get();
      const count = querySnapshot.size;

      const sequentialId = (count + 1).toString().padStart(2, "0");
      await collectionRef.doc(sequentialId).set({
        location,
        availableRooms: parseInt(numberOfRooms),
        bookedRooms: 0,
        id: sequentialId,
        name,
        rating,
        city,
        numberOfRooms,
        description,
        address,
        pricePerNight: parseInt(pricePerNight),
      });

      setName("");
      setRating("");
      setCity("");
      setNumberOfRooms("1");
      setDescription("");
      setAddress("");
      setPricePerNight("");

      Alert.alert("Hotel information is successfully saved.");
    } catch (error) {
      console.error("Error creating hotel location:", error);
      Alert.alert("An error occurred while creating the hotel location.");
    }
  };

  const handleMapPress = (event) => {
    const { coordinate } = event.nativeEvent;
    setLocation(coordinate);
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permission to access location was denied");
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = position.coords;
      setLocation({
        latitude,
        longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.error("Error getting current location:", error);
      Alert.alert("Error getting current location.");
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <MapView
        style={styles.map}
        region={
          location && {
            ...location,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }
        }
        onPress={handleMapPress}
      >
        {location && <Marker coordinate={location} />}
      </MapView>
      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#808080"
        />
        <TextInput
          style={styles.input}
          placeholder="Rating"
          value={rating}
          onChangeText={setRating}
          placeholderTextColor="#808080"
        />
        <TouchableOpacity
          style={styles.cityPicker}
          onPress={() =>
            Alert.alert("Select City", "", [
              { text: "Lahore", onPress: () => setCity("Lahore") },
              { text: "Islamabad", onPress: () => setCity("Islamabad") },
              { text: "Murree", onPress: () => setCity("Murree") },
            ])
          }
        >
          <Text style={styles.cityPickerText}>
            {city ? city : "Select City"}
          </Text>
        </TouchableOpacity>
        <Picker
          style={styles.picker}
          selectedValue={numberOfRooms}
          onValueChange={(value) => setNumberOfRooms(value)}
        >
          <Picker.Item label="1" value="1" />
          <Picker.Item label="2" value="2" />
          <Picker.Item label="3" value="3" />
          <Picker.Item label="4" value="4" />
          <Picker.Item label="5" value="5" />
          <Picker.Item label="6" value="6" />
          <Picker.Item label="7" value="7" />
          <Picker.Item label="8" value="8" />
          <Picker.Item label="9" value="9" />
        </Picker>

        <TextInput
          style={styles.input}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
          placeholderTextColor="#808080"
        />
        <TextInput
          style={styles.input}
          placeholder="Address"
          value={address}
          onChangeText={setAddress}
          placeholderTextColor="#808080"
        />
        <TextInput
          style={styles.input}
          placeholder="Price per Night (Rs.)"
          value={pricePerNight}
          onChangeText={setPricePerNight}
          keyboardType="numeric"
          placeholderTextColor="#808080"
        />
      </View>
      <TouchableOpacity
        style={styles.button}
        onPress={handleCreateHotelLocation}
      >
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#FFF",
  },
  formContainer: {
    width: "100%",
    marginBottom: 24,
    marginTop: 30,
  },
  input: {
    width: "100%",
    height: 48,
    backgroundColor: "#F2F2F2",
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
    color: "#000",
  },
  cityPicker: {
    width: "100%",
    height: 48,
    backgroundColor: "#F2F2F2",
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: "center",
    marginBottom: 16,
  },
  cityPickerText: {
    fontSize: 16,
    color: "#000",
  },
  picker: {
    width: "100%",
    height: 48,
    backgroundColor: "#F2F2F2",
    borderRadius: 8,
    marginBottom: 16,
  },
  button: {
    width: "100%",
    height: 48,
    backgroundColor: "#6200EE",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  map: {
    width: "100%",
    height: 400,
    marginBottom: 16,
  },
});

export default HotelLocationScreen;
