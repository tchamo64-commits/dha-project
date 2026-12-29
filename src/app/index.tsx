import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import React, { useState } from "react";
import { useRouter } from "expo-router";

export default function HealthApp() {
  const router = useRouter();
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bmi, setBmi] = useState<string | null>(null);
  const [category, setCategory] = useState("");

  const calculateBMI = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);

    if (w > 0 && h > 0) {
      const result = w / (h * h);
      setBmi(result.toFixed(1));

      // NEW LOGIC START
      if (result < 18.5) {
        setCategory("Underweight");
      } else if (result >= 18.5 && result < 25) {
        setCategory("Normal Weight");
      } else if (result >= 25 && result < 30) {
        setCategory("Overweight");
      } else {
        setCategory("Obese");
      }
      // NEW LOGIC END
    } else {
      alert("Please enter valid numbers!");
    }
  };
  return (
    <View style={styles.container}>
      {/* Header Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Digital Health Assistant</Text>
        <Text style={styles.subtitle}>Track your BMI & Nutrition</Text>
      </View>

      {/* Input Section */}

      {/*weight input*/}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Enter your Weight (kg):</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 70"
          keyboardType="numeric"
          value={weight}
          onChangeText={(text) => setWeight(text)}
        />
      </View>
      {/*height input*/}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Enter your Height (m):</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 1.75"
          keyboardType="numeric"
          value={height}
          onChangeText={(text) => setHeight(text)}
        />
      </View>

      {/* Calculate Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={calculateBMI} // When clicked, run the math!
      >
        <Text style={styles.buttonText}>Calculate BMI</Text>
      </TouchableOpacity>

      {/* Show the result only if BMI exists */}
      {bmi && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>Your BMI is:</Text>
          <Text style={styles.resultValue}>{bmi}</Text>
          <Text style={styles.categoryText}>{category}</Text>
        </View>
      )}

      {/* Navigation Button */}
      <TouchableOpacity
        onPress={() => router.push("/advice")}
        style={{ marginTop: 20, alignItems: "center" }}
      >
        <Text style={{ color: "#2D6A4F", textDecorationLine: "underline" }}>
          Need health advice? Click here.
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7F6",
    padding: 20,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#2D6A4F",
    padding: 20,
    borderRadius: 15,
    elevation: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 14,
    color: "#D8F3DC",
    marginTop: 5,
  },
  inputGroup: {
    marginTop: 20,
  },
  label: {
    fontSize: 16,
    color: "#1B4332",
    marginBottom: 5,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    padding: 15,
    borderRadius: 10,
    fontSize: 18,
  },
  button: {
    backgroundColor: "#1B4332",
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  resultContainer: {
    marginTop: 30,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#D8F3DC",
    borderRadius: 15,
  },
  resultLabel: {
    fontSize: 18,
    color: "#2D6A4F",
  },
  resultValue: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#1B4332",
  },
  categoryText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2D6A4F",
    marginTop: 10,
    textTransform: "uppercase",
  },
});
