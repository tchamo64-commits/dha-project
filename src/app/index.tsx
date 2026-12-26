import { View, Text, StyleSheet } from "react-native";

export default function HealthApp() {
  return (
    <View style={styles.container}>
      {/* Header Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Digital Health Assistant</Text>
        <Text style={styles.subtitle}>Track your BMI & Nutrition</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F6", // Light greyish background
    padding: 20, // Adds space around the edges
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#2D6A4F", // Green card background
    padding: 20,
    borderRadius: 15, // Rounds the corners of the box
    elevation: 4, // Adds a shadow (Android)
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 14,
    color: "#D8F3DC", // Soft light green text
    marginTop: 5,
  },
});
