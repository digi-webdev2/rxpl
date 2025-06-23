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
  TouchableOpacity,
} from 'react-native';
import React, {useLayoutEffect} from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
//   import { useFonts } from "expo-font";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {useNavigation} from '@react-navigation/native';
import Setting from './Setting';
import SupportReplay from './SupportReplay';
import DeviceInfo from 'react-native-device-info';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Tab = createMaterialTopTabNavigator();

export default function SupportTabs({navigation}) {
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

  const insets = useSafeAreaInsets(); // Get safe area insets for iOS devices with a notch

  const isTablet = DeviceInfo.getDeviceType() === 'Tablet';

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
        {DeviceInfo.getDeviceType() === 'Tablet' ? (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              position: 'absolute',
              top: DeviceInfo.getDeviceType() === 'Tablet' ? 10 : 45, // Adjust this value as per your UI (depends on status bar height)
              left: DeviceInfo.getDeviceType() === 'Tablet' ? 25 : 10,
              zIndex: 10,
              padding: 8,
              borderRadius: 20,
              marginBottom: 30,
            }}>
            <MaterialIcons name="arrow-back-ios" size={34} color="white" />
          </TouchableOpacity>
        ) : (
          ''
        )}
        <StatusBar hidden={false} backgroundColor={'black'} />
        {DeviceInfo.getDeviceType() === 'Tablet' ? "" : <TouchableOpacity onPress={() => navigation.goBack()} style={{
          position: "absolute",
          top: insets.top + 8,
          left: insets.top + 4, // Adjust left position
          zIndex: 10,
          padding: 8,
          borderRadius: 20,
          marginBottom: 30
        }}>
          <MaterialIcons name="arrow-back-ios" size={34} color="white" />

        </TouchableOpacity>}
        <SafeAreaView style={styles.container}>
          <Tab.Navigator
            screenOptions={{
              tabBarLabelStyle: {fontSize: 14},
              tabBarStyle: {
                backgroundColor: 'rgba(240, 11, 81, 0.3)',
                overflow: 'hidden',
                elevation: 0,
                // marginTop: 10,
              },
              tabBarIndicatorStyle: {
                backgroundColor: '#DE3163',
              },
            }}>
            {/* <Tab.Screen
                name="Setting"
                component={Setting}
                options={{
                  tabBarLabel: `New Query`,
                  tabBarLabelStyle: {
                    color: "white",
                    fontWeight: 500,
                    fontSize: Platform.OS === "ios" ? 12 : 14,
                    // fontFamily: "Dosis-Bold",
                  },
                }}
              /> */}
            <Tab.Screen
              name="SupportReply"
              component={SupportReplay}
              options={{
                tabBarLabel: `Query Response`,
                tabBarLabelStyle: {
                  color: 'white',
                  fontSize: Platform.OS === 'ios' ? 12 : 14,
                  fontWeight: 500,
                  // fontFamily: "Dosis-Bold",
                },
              }}
            />
          </Tab.Navigator>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? hp('5%') : hp('1%'),
    // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
    // paddingHorizontal: wp("1%"),
    paddingVertical: Platform.OS === 'ios' ? '-20%' : '0%',
    width: '95%', // Set the width to 90% to add equal spacing on both sides
    alignSelf: 'center', // Center the view horizontally
    backgroundColor: 'rgba(76, 0, 196, 0.5)',
    // backgroundColor:
    //   Platform.OS === "ios" ? "rgba(76, 0, 196, 0.5)" : "rgba(76, 0, 196, 0.5)",
    borderRadius: 10, // Optional: round corners for a cleaner look
  },
});
