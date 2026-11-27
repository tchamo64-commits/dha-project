import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export default function App() {
  useEffect(() => {
    async function testFirebase() {
      try {
        // Just testing a read from Firestore
        const docRef = doc(db, "healthData", "test");
        await getDoc(docRef);
        console.log("✅ Successfully connected to Firebase Firestore!");
      } catch (error) {
        console.error("❌ Firebase connection error: ", error);
      }
    }
    testFirebase();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Daily Health Assistant (DHA)</Text>
      <Text style={styles.subText}>
        Check your console for Firebase connection status.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  text: { fontSize: 20, fontWeight: "bold" },
  subText: { fontSize: 14, color: "#666", marginTop: 10 },
});

testConnection();
