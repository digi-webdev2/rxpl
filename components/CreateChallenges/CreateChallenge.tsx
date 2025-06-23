import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ImageBackground,
  StatusBar,
  Platform,
  Dimensions,
} from 'react-native';
import React, {useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import CreateRoom from './CreateRoom';
import ChallengeRoom from './ChallengeRoom';
import AcceptChallenge from './AcceptChallenge';

const Tab = createMaterialTopTabNavigator();
const {width: SCREEN_WIDTH} = Dimensions.get('window'); // For layout calculation

export default function CreateChallenge() {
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

  const getIndicatorStyle = () => ({
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: SCREEN_WIDTH / 3, // Divide by the number of tabs
    backgroundColor: '#DE3163',
    left: (SCREEN_WIDTH / 3) * tabIndex, // Position indicator
  });

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={styles.container}>
          <Tab.Navigator
            // screenOptions={{
            //   tabBarLabelStyle: { fontSize: 14 },
            //   tabBarStyle: {
            //     backgroundColor: "rgba(240, 11, 81, 0.3)",
            //     overflow: "hidden",
            //     elevation: 0,
            //     // marginTop: 20,
            //   },
            //   tabBarIndicatorStyle:{
            //     backgroundColor:"#DE3163"
            //   }
            // }}
            screenListeners={{
              state: e => {
                const index = e.data.state.index;
                setTabIndex(index); // Update active tab index
              },
            }}
            screenOptions={{
              tabBarStyle: {
                backgroundColor: 'rgba(240, 11, 81, 0.3)',
                overflow: 'hidden',
                borderTopEndRadius: 10,
                borderTopLeftRadius: 10,
                elevation: 0,
              },
              tabBarLabelStyle: {
                fontSize: Platform.OS === 'ios' ? 17 : 14,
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
            }}>
            <Tab.Screen
              name="CreateRoom"
              component={CreateRoom}
              options={{
                tabBarLabel: `Create ODI`,
                tabBarLabelStyle: {
                  color: 'white',
                  fontSize: Platform.OS === 'ios' ? 15 : 12,
                  fontFamily: 'Dosis-Bold',
                },
              }}
            />
            <Tab.Screen
              name="ChallengeRoom"
              component={ChallengeRoom}
              options={{
                tabBarLabel: `ODI List`,
                tabBarLabelStyle: {
                  color: 'white',
                  fontSize: Platform.OS === 'ios' ? 15 : 12,
                  fontFamily: 'Dosis-Bold',
                },
              }}
            />

            <Tab.Screen
              name="AcceptChallenge"
              component={AcceptChallenge}
              options={{
                tabBarLabel: `Accepted`,
                tabBarLabelStyle: {
                  color: 'white',
                  fontSize: Platform.OS === 'ios' ? 15 : 12,
                  fontFamily: 'Dosis-Bold',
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
    paddingVertical: Platform.OS === 'ios' ? '-40%' : '2%',
    width: '95%', // Set the width to 90% to add equal spacing on both sides
    alignSelf: 'center', // Center the view horizontally
    backgroundColor: 'rgba(76, 0, 196, 0.5)',
    // backgroundColor:
    //   Platform.OS === "ios" ? "rgba(76, 0, 196, 0.5)" : "rgba(76, 0, 196, 0.5)",
    borderRadius: 10, // Optional: round corners for a cleaner look
  },
});
