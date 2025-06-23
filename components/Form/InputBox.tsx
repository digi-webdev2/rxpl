import React from "react";
import { View, Text, StyleSheet, TextInput, Image, Platform, Dimensions } from "react-native";

import DeviceInfo from 'react-native-device-info';

const screenWidth = Dimensions.get('window').width;

const InputBox = ({
  inputLabel,
  keyboardType,
  autoComplete,
  secureTextEntry = false,
  value,
  setValue,
}) => {
  return (
    <View>
      {/* <Text style={styles.label}>{inputLabel}</Text> */}
      <TextInput
        style={styles.inputBox}
        autoCorrect={false}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoComplete={autoComplete}
        placeholder={inputLabel}
        placeholderTextColor="gray"
        value={value}
        onChangeText={(text) => setValue(text)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputBox: {
    height: 40,
    // width: Platform.OS === 'ios' ? screenWidth * 0.8 : 330, // 90% width on iOS, fixed 330 on Android
    width: DeviceInfo.getDeviceType() === 'Tablet' ? screenWidth * 0.5 : Platform.OS === 'ios' ? screenWidth * 0.8 : 330,
    marginBottom: 20,
    backgroundColor: "rgba(255,255,255, 0.5)",
    marginTop: 30,
    borderColor: "gray", // Set the border color
    borderWidth: 1, // Define the border width
    paddingLeft: 20,
    color: "black",
  },
  label: {
    fontSize: 18,
    color: "black"
  },
});

export default InputBox