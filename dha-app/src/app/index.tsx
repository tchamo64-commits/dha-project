import React, { useEffect } from "react";
import HomeScreenContent from '../components/HomeScreenContent';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Image,
} from "react-native";



export default function SplashScreen() {
  const [isSplashVisible, setSplashVisible] = React.useState(true);
  // Opacity starts at 1 (fully visible)
  const [fadeAnim] = React.useState(() => new Animated.Value(1));
  // Translate to move the logo slightly up as it fades
  const [slideAnim] = React.useState(() => new Animated.Value(0));

  useEffect(() => {
    // Start animation after a short pause
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -50,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start(() => setSplashVisible(false));
    }, 1500);
  }, []);

   return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Splash Layer */}
      {isSplashVisible && (
        <Animated.View
          style={[
            styles.splashLayer,
            {
              opacity: fadeAnim as any,
              transform: [{ translateY: slideAnim as any }],
            },
          ]}
        >
          <Image
            source={require("../../assets/images/dhaLogo green.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>
      )}

      {/* Main Content Layer */}
      <View style={styles.contentLayer}>
        <HomeScreenContent />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF", // Clean white background
  },
  splashLayer: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F0F7F4", // Soft, minty neutral
    zIndex: 1,
  },
  logoImage: {
    width: 500,
    height: 500,
    marginBottom: 20,
  },
  logoText: {
    fontSize: 56,
    fontWeight: "800",
    color: "#2D6A4F", // Deep vibrant green
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 14,
    color: "#52B788", // Soft vitality green
    textTransform: "uppercase",
    marginTop: 8,
    letterSpacing: 1.5,
  },
  contentLayer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  welcomeText: {
    fontSize: 24,
    color: "#1B4332",
    fontWeight: "500",
  },
});
