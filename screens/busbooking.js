import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from "react-native";
import { Button, Divider } from "react-native-paper";

import { firebase } from "../config";

const BusBookingScreen = ({ route }) => {
  const { selectedBus, selectedDate } = route.params;
  console.log(route.params);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [isConfirmModalVisible, setConfirmModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setTotalPrice(selectedSeats.length * selectedBus.price);
  }, [selectedSeats, selectedBus.price]);

  const generateOrderID = () => {
    const min = 1000000;
    const max = 9999999;
    return String(Math.floor(Math.random() * (max - min + 1)) + min);
  };

  const handleSeatSelection = (seatNumber) => {
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats((prevSelectedSeats) =>
        prevSelectedSeats.filter((seat) => seat !== seatNumber)
      );
    } else {
      if (selectedSeats.length < 5) {
        setSelectedSeats((prevSelectedSeats) => [
          ...prevSelectedSeats,
          seatNumber,
        ]);
      }
    }
  };

  const handleConfirmSeats = () => {
    const db = firebase.firestore();

    // Convert the selected date to the ISO string format to match the stored date format in the database
    const selectedDateISOString = selectedDate.toISOString();

    // Check if any booking with the same date and selected seats exists in the userBookings collection
    db.collection("Booking-Bus")
      .where("date", "==", selectedDateISOString)
      .where("selectedSeats", "array-contains-any", selectedSeats)
      .get()
      .then((querySnapshot) => {
        if (!querySnapshot.empty) {
          // If there is at least one existing booking with the same date and any of the selected seats
          const bookedSeats = [];
          querySnapshot.forEach((doc) => {
            const booking = doc.data();
            booking.selectedSeats.forEach((seat) => {
              if (selectedSeats.includes(seat) && !bookedSeats.includes(seat)) {
                bookedSeats.push(seat);
              }
            });
          });

          alert(
            `The following seats are already booked for ${selectedDate.toDateString()}: ${bookedSeats.join(
              ", "
            )}. Please select different seats.`
          );
        } else {
          // No conflicting booking found, proceed with the new booking
          const totalPrice = selectedSeats.length * selectedBus.price;

          const orderID = generateOrderID();

          const bookingData = {
            userId: currentUser?.uid,
            userEmail: currentUser?.email,
            busServiceId: selectedBus.id,
            selectedSeats: selectedSeats,
            date: selectedDateISOString,
            totalPrice: totalPrice,
            route: `${selectedBus.from} To ${selectedBus.to}`,
            departureTime: selectedBus.departureTime,
            busService: selectedBus.busService,
            orderID,
          };

          db.collection("Booking-Bus")
            .add(bookingData)
            .then(() => {
              // Save booked seats to the bus service document
              // const updatedBookedSeats = [...selectedSeats];
              // db.collection("busservices")
              //   .doc(selectedBus.id)
              //   .update({
              //     bookedSeats: firebase.firestore.FieldValue.arrayUnion(
              //       ...updatedBookedSeats
              //     ),
              //   });

              alert(
                `Selected seat numbers  ${selectedSeats.join(
                  ", "
                )} booked successfully!`
              );
            })
            .catch((error) => {
              console.error("Error booking seats:", error);
            });
        }
      })
      .catch((error) => {
        console.error("Error fetching user bookings:", error);
      });

    setConfirmModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.modalContainer}>
        <View style={styles.modalTitleContainer}>
          <Text style={styles.modalTitle}>Bus Details</Text>
        </View>
        <View style={styles.detailsContainer}>
          <Text style={styles.detailText}>
            <Text style={styles.boldText}>Route:</Text> {selectedBus.from} To{" "}
            {selectedBus.to}
          </Text>
          <Text style={styles.detailText}>
            <Text style={styles.boldText}>Departure Time:</Text>{" "}
            {selectedBus.departureTime}
          </Text>
          <Text style={styles.detailText}>
            <Text style={styles.boldText}>Arrival Time:</Text>{" "}
            {selectedBus.arrivalTime}
          </Text>
          <Text style={styles.detailText}>
            <Text style={styles.boldText}>Bus Service:</Text>{" "}
            {selectedBus.busService}
          </Text>
          <Text style={styles.detailText}>
            <Text style={styles.boldText}>Price:</Text> Rs.{selectedBus.price}
          </Text>
          {/* <Text style={styles.detailText}>
            <Text style={styles.boldText}>Seats Available:</Text>{" "}
            {selectedBus.seatsAvailable}
          </Text> */}
          <Text style={styles.detailText}>
            <Text style={styles.boldText}>Date:</Text>{" "}
            {selectedDate.toDateString()}
          </Text>
        </View>

        <Divider style={styles.divider} />

        <Text style={styles.seatSelectionTitle}>Select up to 5 seats:</Text>
        <View style={styles.seatContainer}>
          {[...Array(25)].map((_, index) => {
            const seatNumber = index + 1;
            const isSelected = selectedSeats.includes(seatNumber);
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.seat,
                  isSelected && styles.selectedSeat,
                  selectedSeats.length === 5 &&
                    !isSelected &&
                    styles.disabledSeat,
                ]}
                onPress={() => handleSeatSelection(seatNumber)}
                disabled={selectedSeats.length === 5 && !isSelected}
              >
                <Text style={styles.seatText}>{seatNumber}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Button
          mode="contained"
          textColor="#F0F0F5"
          style={styles.bookButton}
          onPress={() => setConfirmModalVisible(true)}
          disabled={selectedSeats.length === 0}
        >
          Book Seat
        </Button>
      </ScrollView>

      <Modal
        animationType="slide"
        visible={isConfirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.confirmModalContainer}>
          <Text style={styles.confirmModalTitle}>
            Confirm Seats and Payment
          </Text>
          <Text style={styles.confirmModalText}>
            Total Price: Rs.{totalPrice} due at departure.
          </Text>
          <Text style={styles.confirmModalText}>
            Selected Seats: {selectedSeats.join(", ")}
          </Text>
          <Text style={styles.confirmModalText}>
            Date: {selectedDate.toDateString()}
          </Text>
          <Button
            mode="contained"
            textColor="#F0F0F5"
            style={styles.confirmButton}
            onPress={handleConfirmSeats}
            disabled={selectedSeats.length === 0}
          >
            Book Now, Pay at departure
          </Button>
          <Button
            mode="outlined"
            style={styles.cancelButton}
            onPress={() => setConfirmModalVisible(false)}
          >
            Cancel
          </Button>
        </View>
      </Modal>
    </View>
  );
  // ...
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F0F5",
  },
  modalContainer: {
    padding: 20,
  },
  modalTitleContainer: {
    marginBottom: 5,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F1F29",
  },
  detailsContainer: {
    marginTop: 20,
  },
  detailText: {
    marginBottom: 12,
    fontSize: 18,
    color: "#1F1F29",
  },
  boldText: {
    fontWeight: "bold",
  },
  seatSelectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
  },
  seatContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginVertical: 10,
  },
  seat: {
    width: 40,
    height: 40,
    margin: 5,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#008080",
    backgroundColor: "#fff",
  },
  selectedSeat: {
    backgroundColor: "#008080",
  },
  disabledSeat: {
    opacity: 0.5,
  },
  divider: {
    marginVertical: 10,
  },
  seatText: {
    color: "#008080",
    fontSize: 16,
    fontWeight: "bold",
  },
  bookButton: {
    marginTop: 20,
  },
  bookButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  confirmModalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "stretch",
    backgroundColor: "#fff",
    padding: 20,
  },
  confirmModalTitle: {
    fontSize: 24,
    alignSelf: "center",
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1F1F29",
  },
  confirmModalText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#1F1F29",
  },
  confirmButton: {
    marginTop: 20,
    backgroundColor: "#008080",
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelButton: {
    marginTop: 10,
    borderColor: "#008080",
  },
  cancelButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default BusBookingScreen;
