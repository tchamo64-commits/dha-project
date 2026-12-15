import React, { useState } from "react";
import { View, Text, Button } from "react-native";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db, auth } from "../../firebase";

export default function HomeScreen() {
  const [status, setStatus] = useState("Tap to test Firebase");

  async function testConnection() {
    try {
      setStatus("Checking...");
      const projectId = auth.app.options.projectId;
      // Replace "users" with an existing collection name if needed
      const snap = await getDocs(query(collection(db, "users"), limit(1)));
      setStatus(`Connected to ${projectId} (docs: ${snap.size})`);
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    }
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <Text style={{ marginBottom: 16, textAlign: "center" }}>{status}</Text>
      <Button title="Test Firebase" onPress={testConnection} />
    </View>
  );
}
