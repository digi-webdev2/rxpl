import React from "react";
import { StyleSheet, Text, TouchableOpacity, Platform  } from "react-native";
import LinearGradient from "react-native-linear-gradient";

const SubmitBtn = ({ btnTitle, handleSubmit,btnState }) => {
  return (
    <TouchableOpacity style={[styles.submitBtn,btnState && styles.disabledBtn]} onPress={handleSubmit} disabled={btnState}>
      <LinearGradient
        colors={["rgba(76, 0, 196, 1)", "rgba(240, 11, 81, 1)"]}
        start={{ x: 0, y: 0 }} // Starting from the left
        end={{ x: 1, y: 0 }} // Ending on the right
        style={styles.gradient}
      >
        <Text style={[styles.btnText,btnState && styles.disabledText]}>
          {btnTitle} 
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  submitBtn: {
    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
    overflow: 'hidden',
    borderColor: 'gray',
    borderWidth: 2,
    width: Platform.OS === 'ios' ? 180 : 'auto',
  },
  gradient: {
    height: Platform.OS === 'ios' ? 45 : 40,
    paddingVertical: Platform.OS === 'ios' ? 10 : 10, // Adjust padding based on platform
    paddingHorizontal: Platform.OS === 'ios' ? 30 : 30, // Adjust padding based on platform
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different radius for gradient on Android
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 18 : 14,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
  disabledBtn: {
    opacity: 0.7, // Dims the button when disabled
  },
  disabledText: {
    color: '#bdbdbd', // Adjust text color for disabled state
  },
});

export default SubmitBtn;
