import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  SectionList,
  ActivityIndicator,
} from "react-native";
import { Button, Card, List } from "react-native-paper";
import { firebase } from "../config";

const MyBookingsScreen = () => {
  const [bookings, setBookings] = useState([]);
  const [selectedBookingType, setSelectedBookingType] = useState("hotel");
  const [isLoading, setIsLoading] = useState(false); // New state for loading indicator

  useEffect(() => {
    const unsubscribeBookings = subscribeToBookings(selectedBookingType);

    return () => {
      unsubscribeBookings();
    };
  }, [selectedBookingType]);

  const subscribeToBookings = (bookingType) => {
    try {
      setIsLoading(true); // Start loading

      let bookingsRef;
      if (bookingType === "hotel") {
        bookingsRef = firebase.firestore().collection("Booking-Hotels");
      } else if (bookingType === "bus") {
        bookingsRef = firebase.firestore().collection("Booking-Bus");
      } else if (bookingType === "guide") {
        bookingsRef = firebase.firestore().collection("Booking-Guide");
      } else {
        return; // Invalid booking type, do nothing
      }

      return bookingsRef.onSnapshot((snapshot) => {
        const bookingsData = snapshot.docs.map(async (doc) => {
          const booking = doc.data();
          try {
            if (bookingType === "hotel") {
              // For hotel bookings, directly fetch user information using 'uid'
              const { uid } = booking;
              const userDoc = await firebase
                .firestore()
                .collection("users")
                .doc(uid)
                .get();
              if (userDoc.exists) {
                const user = userDoc.data();
                booking.userEmail = user.email;
                booking.phone = user.phone;
              }
            } else if (bookingType === "bus") {
              // For bus bookings, use 'userId' to fetch user information
              const { userId } = booking;
              const userDoc = await firebase
                .firestore()
                .collection("users")
                .doc(userId)
                .get();
              if (userDoc.exists) {
                const user = userDoc.data();
                booking.userEmail = user.email;
                booking.phone = user.phone;
              }
            } else if (bookingType === "guide") {
              // For guide bookings, use 'userEmail' to fetch user information
              const { userEmail } = booking;
              const userQuerySnapshot = await firebase
                .firestore()
                .collection("users")
                .where("email", "==", userEmail)
                .get();
              if (!userQuerySnapshot.empty) {
                const user = userQuerySnapshot.docs[0].data();
                booking.userEmail = user.email;
                booking.phone = user.phone;
              }
            }
          } catch (error) {
            console.error("Error fetching user data:", error);
            booking.userEmail = ""; // Set default value in case of an error
            booking.phone = ""; // Set default value in case of an error
          }
          return booking;
        });

        Promise.all(bookingsData).then((completedBookingsData) => {
          setBookings(completedBookingsData);
          setIsLoading(false); // Stop loading
        });
      });
    } catch (error) {
      console.error("Error subscribing to bookings:", error);
      setIsLoading(false); // Stop loading in case of an error
      Alert.alert(
        "Error",
        "An error occurred while subscribing to bookings. Please try again."
      );
    }
  };

  const renderBookingItem = ({ item }) => {
    const isHotelBooking = selectedBookingType === "hotel";
    const isBusBooking = selectedBookingType === "bus";
    const isGuideBooking = selectedBookingType === "guide";

    return (
      <Card style={[styles.bookingCard, { backgroundColor: "#f0f9fa" }]}>
        <View>
          {/* Show userEmail and phone fields for all booking types */}
          <Text style={styles.bookingText}>User Email: {item.userEmail}</Text>
          <Text style={styles.bookingText}>Phone: {item.phone}</Text>

          {isHotelBooking && (
            <View>
              <Text style={styles.bookingText}>Order ID: {item.orderID}</Text>
              <Text style={styles.bookingText}>
                Hotel Name: {item.hotelName}
              </Text>
              <Text style={styles.bookingText}>
                Check-In Date: {item.checkInDate}
              </Text>
              <Text style={styles.bookingText}>
                Check-Out Date: {item.checkOutDate}
              </Text>
              <Text style={styles.bookingText}>
                Room Count: {item.roomCount}
              </Text>
              <Text style={styles.bookingText}>
                Total Payment: {item.totalPayment}
              </Text>
            </View>
          )}

          {isBusBooking && (
            <View>
              <Text style={styles.bookingText}>Order ID: {item.orderID}</Text>
              <Text style={styles.bookingText}>
                Departure Time: {item.departureTime}
              </Text>
              <Text style={styles.bookingText}>
                Bus Service: {item.busService}
              </Text>
              <Text style={styles.bookingText}>
                Arrival Time: {item.arrivalTime}
              </Text>
              <Text style={styles.bookingText}>Price: {item.totalPrice}</Text>
              <Text style={styles.bookingText}>Route: {item.route}</Text>
              <Text style={styles.bookingText}>Date: {item.date}</Text>
              {item.selectedSeats && (
                <Text style={styles.bookingText}>
                  Selected Seats: {item.selectedSeats.join(", ")}
                </Text>
              )}
            </View>
          )}

          {isGuideBooking && (
            <View>
              <Text style={styles.bookingText}>Order ID: {item.orderID}</Text>
              <Text style={styles.bookingText}>Days: {item.days}</Text>
              <Text style={styles.bookingText}>Guide ID: {item.guideId}</Text>
              <Text style={styles.bookingText}>Price: {item.price}</Text>
              <Text style={styles.bookingText}>Route: {item.route}</Text>
              <Text style={styles.bookingText}>
                Selected Date: {item.selectedDate}
              </Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>

      <View style={styles.buttonContainer}>
        <Button
          mode={selectedBookingType === "hotel" ? "contained" : "outlined"}
          onPress={() => setSelectedBookingType("hotel")}
          style={[
            styles.bookingButton,
            {
              backgroundColor:
                selectedBookingType === "hotel" ? "#008080" : "#fff",
            },
          ]}
          labelStyle={{
            ...styles.buttonText,
            color: selectedBookingType === "hotel" ? "#fff" : "#008080",
          }}
        >
          Hotels
        </Button>

        <Button
          mode={selectedBookingType === "bus" ? "contained" : "outlined"}
          onPress={() => setSelectedBookingType("bus")}
          style={[
            styles.bookingButton,
            {
              backgroundColor:
                selectedBookingType === "bus" ? "#008080" : "#fff",
            },
          ]}
          labelStyle={{
            ...styles.buttonText,
            color: selectedBookingType === "bus" ? "#fff" : "#008080",
          }}
        >
          Busses
        </Button>

        <Button
          mode={selectedBookingType === "guide" ? "contained" : "outlined"}
          onPress={() => setSelectedBookingType("guide")}
          style={[
            styles.bookingButton,
            {
              backgroundColor:
                selectedBookingType === "guide" ? "#008080" : "#fff",
            },
          ]}
          labelStyle={{
            ...styles.buttonText,
            color: selectedBookingType === "guide" ? "#fff" : "#008080",
          }}
        >
          Guides
        </Button>
      </View>

      {isLoading ? (
        <ActivityIndicator
          size="large"
          color="#008080"
          style={{ marginTop: 20 }}
        />
      ) : bookings.length > 0 ? (
        <SectionList
          sections={[{ data: bookings }]}
          renderItem={renderBookingItem}
          keyExtractor={(item, index) => index.toString()}
          renderSectionHeader={({ section: { data } }) => (
            <List.Section
              title={`${data.length} ${selectedBookingType} bookings`}
            />
          )}
          stickySectionHeadersEnabled={false}
        />
      ) : (
        <Text style={styles.noBookingsText}>No bookings found.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  bookingButton: {
    paddingHorizontal: 10,
    paddingVertical: 1,
    borderRadius: 5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  bookingCard: {
    marginBottom: 10,
    borderRadius: 5,
  },
  bookingText: {
    marginBottom: 5,
  },
  noBookingsText: {
    fontSize: 16,
    textAlign: "center",
  },
});

export default MyBookingsScreen;
