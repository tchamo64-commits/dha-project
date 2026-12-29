import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router"; // This is our "GPS" tool

export default function AdviceScreen() {
  const router = useRouter(); // Initialize the GPS

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Health Advice</Text>
      <Text style={styles.tip}>• Drink 8 glasses of water daily.</Text>
      <Text style={styles.tip}>• Walk for 30 minutes every morning.</Text>
      <Text style={styles.tip}>• Eat more green vegetables.</Text>

      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => router.back()} // Go back to the previous screen
      >
        <Text style={styles.backButtonText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F4F7F6",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1B4332",
    marginBottom: 20,
  },
  tip: {
    fontSize: 18,
    color: "#2D6A4F",
    marginBottom: 15,
  },
  backButton: {
    marginTop: 40,
    padding: 15,
    backgroundColor: "#2D6A4F",
    borderRadius: 10,
    alignItems: "center",
  },
  backButtonText: {
    color: "white",
    fontWeight: "bold",
  }
});