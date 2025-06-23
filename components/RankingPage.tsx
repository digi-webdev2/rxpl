import {
  View,
  Text,
  Platform,
  ActivityIndicator,
  StyleSheet,
  ImageBackground,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import React, { useLayoutEffect, useState } from "react";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
//   import { useFonts } from "expo-font";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import RankMr from "./RankMr";
import RankTeam from "./RankTeam";
import PlayersCompare from "./PlayersCompare";
import { useNavigation } from "@react-navigation/native";
import AntdesignIcon from "react-native-vector-icons/AntDesign";
import DeviceInfo from 'react-native-device-info';
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import PlayersCompare1 from "./PlayersCompare1";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Tab = createMaterialTopTabNavigator();
const { width: SCREEN_WIDTH } = Dimensions.get('window'); // For layout calculation

export default function RankingPage({ navigation }) {
  // const [fontsLoaded] = useFonts({
  //   "Dosis-SemiBold": require("../Dosis/Dosis-SemiBold.ttf"),
  //   "Dosis-Bold": require("../Dosis/Dosis-Bold.ttf"),
  //   "Dosis-Medium": require("../Dosis/Dosis-Medium.ttf"),
  // });

  // if (!fontsLoaded) {
  //   // Show a loading spinner while fonts are being loaded
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }
  const [tabIndex, setTabIndex] = useState(0); // Track active tab index

  const insets = useSafeAreaInsets(); // Get safe area insets for iOS devices with a notch

  const isTablet = DeviceInfo.getDeviceType() === 'Tablet';
  console.log('Device Modal',DeviceInfo.getModel())

  const getIndicatorStyle = () => ({
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: SCREEN_WIDTH / 3, // Divide by the number of tabs
    backgroundColor: '#DE3163',
    left: (SCREEN_WIDTH / 3) * tabIndex, // Position indicator
  });

  return (
    <View style={{ flex: 1 }}>
      <ImageBackground
        source={require("../assets/bgImage1.png")} // Replace with your background image path
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        {DeviceInfo.getDeviceType() === 'Tablet' ? <TouchableOpacity onPress={() => navigation.goBack()} style={{
          position: "absolute",
          top: DeviceInfo.getDeviceType() === 'Tablet' ? 40 : 45,
          left: DeviceInfo.getDeviceType() === 'Tablet' ? 25 : 0,
          zIndex: 10,
          padding: 8,
          borderRadius: 20,
          marginBottom: 30
        }}>
          <MaterialIcons name="arrow-back-ios" size={34} color="white" />

        </TouchableOpacity> : ""}
        <StatusBar hidden={false} backgroundColor={"black"} />
        {DeviceInfo.getDeviceType() === 'Tablet' ? "" : <TouchableOpacity onPress={() => navigation.goBack()} style={{
          position: "absolute",
          top: insets.top + 10,
          left: insets.top + 2, // Adjust left position
          zIndex: 10,
          padding: 8,
          borderRadius: 20,
          marginBottom: 30
        }}>
          <MaterialIcons name="arrow-back-ios" size={34} color="white" />

        </TouchableOpacity>}
        <SafeAreaView style={styles.container}>
          <Tab.Navigator
            //  screenListeners={{
            //   state: (e) => setTabIndex(e.data.state.index),
            // }}
            screenListeners={{
              state: (e) => {
                const index = e.data.state.index;
                setTabIndex(index); // Update active tab index
              },
            }}
            screenOptions={{
              tabBarStyle: {
                backgroundColor: 'rgba(240, 11, 81, 0.3)',
                overflow: 'hidden',
                elevation: 0
              },
              tabBarLabelStyle: {
                fontSize: Platform.OS === 'ios' ? 15 : 14,
                fontFamily: 'Dosis-Bold',
                color: '#FFFFFF',
              },
              tabBarIndicatorStyle: {
                backgroundColor: '#DE3163',
                height: 4,
                width: SCREEN_WIDTH / 3, // Adjust for the number of tabs
                left: (SCREEN_WIDTH / 3) * tabIndex, // Position dynamically
              },
              tabBarIndicator: () => <View style={getIndicatorStyle()} />, // Custom indicator
            }}
          >
            <Tab.Screen
              name="RankMr"
              component={RankMr}
              options={{
                tabBarLabel: `Player Rank`,
                tabBarLabelStyle: {
                  color: "white",
                  fontWeight: 500,
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 17 : Platform.OS === "ios" ? 11 : 12,
                  // fontFamily: "Dosis-Bold",
                },
              }}
            />
            <Tab.Screen
              name="RankTeam"
              component={RankTeam}
              options={{
                tabBarLabel: `Team Rank`,
                tabBarLabelStyle: {
                  color: "white",
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 17 : Platform.OS === "ios" ? 11 : 12,
                  fontWeight: 500,
                  // fontFamily: "Dosis-Bold",
                },
              }}
            />

            {DeviceInfo.getDeviceType() === 'Tablet' ? <Tab.Screen
              name="PlayersCompare1"
              component={PlayersCompare1}
              options={{
                tabBarLabel: `Compare Players`,
                tabBarLabelStyle: {
                  color: "white",
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 17 : Platform.OS === "ios" ? 11 : 12,
                  fontWeight: 500,
                  // fontFamily: "Dosis-Bold",
                },
              }}
            /> :
              <Tab.Screen
                name="PlayersCompare"
                component={PlayersCompare}
                options={{
                  tabBarLabel: `Compare Players`,
                  tabBarLabelStyle: {
                    color: "white",
                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 17 : Platform.OS === "ios" ? 11 : 11,
                    fontWeight: 500,
                    // fontFamily: "Dosis-Bold",
                  },
                }}
              />}
          </Tab.Navigator>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    marginTop: Platform.OS === "ios" ? hp("5%") : hp("1%"),
    // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
    // paddingHorizontal: wp("1%"),
    paddingVertical: Platform.OS === "ios" ? "-20%" : "1%",
    width: Platform.OS === 'ios' ? "97%" : "95%", // Set the width to 90% to add equal spacing on both sides
    alignSelf: "center", // Center the view horizontally
    backgroundColor: "rgba(76, 0, 196, 0.5)",
    // backgroundColor:
    //   Platform.OS === "ios" ? "rgba(76, 0, 196, 0.5)" : "rgba(76, 0, 196, 0.5)",
    borderRadius: 10, // Optional: round corners for a cleaner look
  },
});