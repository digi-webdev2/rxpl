import React from "react";
import { StyleSheet, Text, TouchableOpacity, Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";

const LoginBtn = ({ btnTitle, loading, handleSubmit }) => {
  return (
    <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
      <LinearGradient
        colors={["rgba(76, 0, 196, 1)", "rgba(240, 11, 81, 1)"]}
        start={{ x: 0, y: 0 }} // Starting from the left
        end={{ x: 1, y: 0 }} // Ending on the right
        style={styles.gradient}
      >
        <Text style={styles.btnText}>
          {loading ? "Loading..." : btnTitle}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  submitBtn: {
    overflow: "hidden", // Ensure that the gradient does not overflow the button
    borderColor: "gray",
    borderRadius: 10
  },
  gradient: {
    height: Platform.OS === 'ios' ? 45 : 40,
    paddingVertical: 10, // Adjust as necessary for your design
    paddingHorizontal: 30, // Adjust as necessary for your design
    alignItems: "center", // Center the text horizontally
    justifyContent: "center", // Center the text vertically
    borderRadius: 0, // No border radius
  },
  btnText: {
    color: "white",
    fontSize: Platform.OS === 'ios' ? 18 : 16,
    width: Platform.OS === 'ios' ? 'auto' : 100,
    textAlign: "center", // Center the text
  },
});

export default LoginBtn;
