import {
  View,
  Text,
  Image,
  StyleSheet,
  Platform,
  BackHandler,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

// import CreateChallenge from "@/app/CreateChallenge";
import RankingPage from './RankingPage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProfilePage from './profile/ProfilePage';
import Notification from './Notification';
import Setting from './SupportTabs/Setting';
import UploadPrescription from './UploadPrescription/UploadPrescription';
import AntdesignIcon from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import CreateChallenge from './CreateChallenges/CreateChallenge';
import SupportTabs from './SupportTabs/SupportTabs';
import axios from 'axios';

const Tab = createBottomTabNavigator();

export default function HomePage({navigation}) {
  const [userType, setUserType] = useState('');
  const [companyMonthAdmin, setCompanyMonthAdmin] = useState(false);
  
  // const [token, setToken] = useState("");

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');
        const detailsParse = JSON.parse(details);
        setUserType(detailsParse?.userType);
      } catch (error: any) {
        console.log(error.message);
      }
    };
    fetchRole();
  }, []);

  useEffect(() => {
    const fetchApiData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse?.BusinessUnit;
        const getDetails = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllCompanyMonths/${CompanyName}`,
        );
        setCompanyMonthAdmin(getDetails?.data?.data[0]?.isProvide);
      } catch (error) {
        console.log('Error', error);
      }
    };
    fetchApiData();
  }, []);

  // useEffect(() => {
  //   const fetchToken = async () => {
  //     const details = await AsyncStorage.getItem('user-details');
  //     const detailsParse = JSON.parse(details);
  //     setToken(detailsParse);
  //   };
  //   fetchToken();

  //   const backAction = () => {
  //     if (token) {
  //       navigation.navigate('SplashPage'); // Navigate to splashScreen when back button is pressed
  //       return true; // Prevent the default back action
  //     }
  //     return true;
  //   };

  //   const backHandler = BackHandler.addEventListener(
  //     "hardwareBackPress",
  //     backAction
  //   );

  //   return () => backHandler.remove(); // Cleanup the back handler
  // }, [token, navigation]);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          height: Platform.OS === 'ios' ? 65 : 45,
          elevation: 0,
          backgroundColor: 'rgba(118, 11, 95, 0.55)',
        },
        tabBarIndicatorStyle: {
          backgroundColor: '#DE3163',
        },
        tabBarShowLabel: false,
        // tabBarActiveBackgroundColor: "rgba(76, 0, 196, 0.1)"
      }}>
      <Tab.Screen
        name="ProfilePage"
        component={ProfilePage}
        options={{
          headerShown: false,
          tabBarIcon: ({color, size}) => (
            <AntdesignIcon name="home" color="white" size={30} />
          ),
        }}
      />

      {/* {userType === 'Mr' ? (
        <Tab.Screen
          name="UploadFile"
          component={UploadPrescription}
          options={{
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <AntdesignIcon name="camera" color="white" size={30}  />
            ),
            tabBarLabel: '', // Optional label for the tab
          }}
        />
      ) : (
        <Tab.Screen
          name="CreateChallenge"
          component={CreateChallenge}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              // <AntdesignIcon name="camerao" color="white" size={30} />
              <AntdesignIcon name="pluscircle" size={25} color="white" />
            ),
            tabBarLabel: "", // Optional label for the tab
          }}
        />
      )} */}

      {userType === 'Mr' && companyMonthAdmin ? null : userType === 'Mr' ? (
        <Tab.Screen
          name="UploadFile"
          component={UploadPrescription}
          options={{
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <AntdesignIcon name="camera" color="white" size={30} />
            ),
            tabBarLabel: '', // Optional label for the tab
          }}
        />
      ) : (
        <Tab.Screen
          name="CreateChallenge"
          component={CreateChallenge}
          options={{
            headerShown: false,
            tabBarIcon: ({color, size}) => (
              <AntdesignIcon name="pluscircle" size={25} color="white" />
            ),
            tabBarLabel: '', // Optional label for the tab
          }}
        />
      )}

      <Tab.Screen
        name="RankingPage"
        component={RankingPage}
        options={{
          headerShown: false,
          tabBarIcon: ({color, size}) => (
            // <AntdesignIcon name="camerao" color="white" size={30} />
            <Ionicons name="stats-chart-outline" size={25} color="white" />
          ),
          tabBarLabel: '', // Optional label for the tab
        }}
      />

      <Tab.Screen
        name="SupportTabs"
        component={SupportTabs}
        options={{
          headerShown: false,
          tabBarIcon: ({color, size}) => (
            // <AntdesignIcon name="camerao" color="white" size={30} />
            // <SimpleLineIcons name="settings" size={25} color="white" />
            <MaterialIcons name="contact-mail" size={25} color="white" />
          ),
        }}
      />

      <Tab.Screen
        name="Notification"
        component={Notification}
        options={{
          headerShown: false,
          tabBarIcon: ({color, size}) => (
            // <AntdesignIcon name="camerao" color="white" size={30} />
            // <SimpleLineIcons name="settings" size={25} color="white" />
            <Ionicons name="notifications" size={25} color="white" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
