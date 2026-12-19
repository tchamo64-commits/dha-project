import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";

export default function HomeScreenContent() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Good Morning,</Text>
        <Text style={styles.userName}>Tchamo Pierre</Text>
      </View>

      {/* Summary Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Daily Progress</Text>
        <View style={styles.progressPlaceholder} />
        <Text style={styles.cardText}>
          You are 70% towards your health goal today!
        </Text>
      </View>

      {/* Action Button */}
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Check My Stats</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  greeting: {
    fontSize: 16,
    color: "#52B788",
    fontWeight: "500",
  },
  userName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1B4332",
  },
  card: {
    backgroundColor: "#F0F7F4",
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#D8F3DC",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D6A4F",
    marginBottom: 12,
  },
  progressPlaceholder: {
    height: 8,
    backgroundColor: "#D8F3DC",
    borderRadius: 4,
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: "#40916C",
    lineHeight: 20,
  },
  button: {
    backgroundColor: "#2D6A4F",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#2D6A4F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
