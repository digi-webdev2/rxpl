import {
  View,
  Text,
  Image,
  StyleSheet,
  Platform,
  BackHandler,
  TouchableOpacity,
  Modal,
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
import Fontisto from 'react-native-vector-icons/Fontisto';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import CreateChallenge from './CreateChallenges/CreateChallenge';
import SupportTabs from './SupportTabs/SupportTabs';
import axios from 'axios';
import ZonalTopper from './ZonalTopper';
import RegionTopper from './RegionTopper';
import {firebase} from '@react-native-firebase/messaging';
import LinearGradient from 'react-native-linear-gradient';
import DeviceInfo from 'react-native-device-info';

const Tab = createBottomTabNavigator();

export default function HomePage({navigation}) {
  const [userType, setUserType] = useState('');
  const [companyMonthAdmin, setCompanyMonthAdmin] = useState(false);
  const [comapnyName, setCompanyName] = useState('');
  const [modalVisibleLogout, setModalVisibleLogout] = useState(false);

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
        setCompanyName(CompanyName);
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

  const handleLogout = async () => {
  try {
    setModalVisibleLogout(false); // Close modal first
    const details = await AsyncStorage.getItem('user-details');
    const detailsParse = JSON.parse(details);
    const mrId = detailsParse.MRID;
    const db = firebase.firestore();
    await db.collection('users').doc(mrId).delete();
    await AsyncStorage.clear();
    await axios.post('https://dev.admin.rxpl.digilateral.com/api/removeCountLiveUser');
    navigation.navigate('SplashPage'); // Navigate to splash/login screen
  } catch (error) {
    console.log(error);
  }
};

  const closeModalNew = () => {
    setModalVisibleLogout(false);
    // navigation.dispatch(
    //   CommonActions.reset({
    //     index: 0,
    //     routes: [{ name: 'SplashPage' }], // Only the SplashPage route remains in the stack
    //   }),
    // );
    // navigation.navigate('SplashPage');
  };
  const openModalNew = () => {
    setModalVisibleLogout(true);
    // navigation.dispatch(
    //   CommonActions.reset({
    //     index: 0,
    //     routes: [{ name: 'SplashPage' }], // Only the SplashPage route remains in the stack
    //   }),
    // );
    // navigation.navigate('SplashPage');
  };

  const EmptyScreen = () => null;

  return (
    <>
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
          tabBarActiveBackgroundColor: "pink"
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

        {comapnyName === 'NPL' ? (
          <Tab.Screen
            name="ZonalTopper"
            component={ZonalTopper}
            options={{
              headerShown: false,
              tabBarIcon: ({color, size}) => (
                <Ionicons name="bar-chart-outline" color="white" size={30} />
                // <SimpleLineIcons name="settings" size={25} color="white" />
              ),
            }}
          />
        ) : (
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
        )}

        {comapnyName === 'NPL' ? (
          <Tab.Screen
            name="RegionTopper"
            component={RegionTopper}
            options={{
              headerShown: false,
              tabBarIcon: ({color, size}) => (
                // <AntdesignIcon name="camerao" color="white" size={30} />
                // <SimpleLineIcons name="settings" size={25} color="white" />
                <Fontisto name="line-chart" size={25} color="white" />
              ),
            }}
          />
        ) : (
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
        )}

        {comapnyName === 'NPL' && (
          <Tab.Screen
            name="Logout"
            component={EmptyScreen} // Create an empty screen component
            listeners={({navigation}) => ({
              tabPress: e => {
                e.preventDefault(); // Prevent default navigation
                setModalVisibleLogout(true); // Show confirmation modal
              },
            })}
            options={{
              headerShown: false,
              tabBarIcon: ({color, size}) => (
                <Ionicons name="log-out" size={25} color="white" />
              ),
            }}
          />
        )}
      </Tab.Navigator>
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisibleLogout}
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={closeModalNew}>
        <View style={styles.modalOverlay1}>
          <View>
            <LinearGradient
              colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}} // Ending on the right
              style={styles.modalContent1}>
              <Text style={styles.modalText1}>Are you Sure You Want To Logout</Text>
              <View style={styles.buttonContainer1}>
                <TouchableOpacity
                  style={[styles.modalButton1]}
                  onPress={handleLogout}>
                  <Text style={styles.btnText1}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton1]}
                  onPress={closeModalNew}>
                  <Text style={styles.btnText1}>No</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  text: {
    color: 'white',
    fontSize: 15,
    fontWeight: 200,
    fontFamily: 'Dosis-SemiBold',
  },
  details: {
    fontSize: 12,
  },
  circle: {
    width: DeviceInfo.getDeviceType() === 'Tablet' ? 40 : 30,
    height: DeviceInfo.getDeviceType() === 'Tablet' ? 40 : 30,
    // borderColor: "white",
    // borderWidth: 1,
    // borderRadius: 25,
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  image: {
    width:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? 160
        : Platform.OS === 'ios'
        ? 80
        : 90, // Adjust width
    height:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? 180
        : Platform.OS === 'ios'
        ? 110
        : 110, // Adjust height
    // borderWidth: 1,
    // width: 90,
    // height: 110,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
    // marginTop: Platform.OS === "ios" ? 50 : 40,
  },
  formContainer: {
    padding: Platform.OS === 'ios' ? 0 : 20,
    paddingRight: Platform.OS === 'ios' ? 0 : 12,
    maxHeight: Platform.OS === 'ios' ? 345 : 345,
    shadowOpacity: 0.1,
    borderWidth: 1,
    borderColor: 'rgba(76, 0, 196, 0.1)',
    borderRadius: 20,
    // marginTop: -10
    // marginLeft: 10,
    // marginRight: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: 'lightgray',
    // padding: 10,
  },
  flatListContent: {
    justifyContent: 'flex-start',
    flexDirection: 'row',
    marginLeft: 5,
    // flexWrap: "wrap", // Allows wrapping rows
    marginTop: Platform.OS === 'ios' ? 10 : 11,
  },
  flatListContentIpad: {
    justifyContent: 'flex-start',
    flexDirection: 'row',
    gap: 2,
    marginLeft: 20,
    // flexWrap: "wrap", // Allows wrapping rows
    marginTop: Platform.OS === 'ios' ? 10 : 11,
  },
  headerText: {
    flex: 1, // Equal width for each column
    color: 'black', // White text for header
    fontWeight: '400',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1, // Add border between rows
    borderColor: '#ccc',
    // padding: 8,
  },
  tableCell: {
    width: Platform.OS === 'ios' ? 75 : 85,
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 16 : 14,
    textAlign: 'center', // Center align text
    // fontWeight: 300,
    marginLeft: 10,
    fontFamily: 'Dosis-Bold',
  },
  rowContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: "space-between",
    // backgroundColor: "rgba(76, 0, 196, 0.3)",
    // marginTop: 10,
    // marginLeft: -10
    // padding: 4,
    marginRight: DeviceInfo.getDeviceType() === 'Tablet' ? -100 : 10,
  },
  playerInfoContainer: {
    alignItems: 'center',
    borderColor: 'rgba(76, 0, 196, 0.4)',
    borderWidth: 0.4,
    elevation: 0.7,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // imagePreview: {
  //   borderWidth: 1,
  //   width: 90,
  //   height: 110,
  //   borderTopLeftRadius: 20,
  //   borderBottomRightRadius: 20,
  // },
  modalBackground: {
    flex: 1,
    // backgroundColor: 'rgba(0, 0, 0, 0.7)', // Semi-transparent background
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    backgroundColor: 'lightgray',
    // width: 350,
    padding: 20,
    alignItems: 'center',
    borderRadius: 10,
  },
  modalContainer1: {
    backgroundColor: 'transparent',
    // width: 350,
    padding: 20,
    alignItems: 'center',
    borderRadius: 10,
  },
  profilePhoto: {
    width: 300,
    height: 310,
    borderRadius: 10,
  },
  closeButton: {
    marginTop: 20,
    borderRadius: 5,
  },
  closeButton1: {
    // marginTop: 20,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 200,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    borderRadius: 10,
  },
  modalContent: {
    // backgroundColor: "white",
    padding: Platform.OS === 'ios' ? 8 : 20,
    borderRadius: 10,
    alignItems: 'center',
    width: Platform.OS === 'ios' ? 330 : 310,
    height: Platform.OS === 'ios' ? 110 : 110,
  },
  modalText: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
    color: 'white',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '30%',
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 12 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },

  logoContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  teamLogo: {
    width: 50,
    height: 50,
    marginHorizontal: 10,
  },
  vsText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  matchInfo: {
    position: 'absolute',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold',
    color: 'white',
    top: 80,
    left: 180,
    fontSize: 14,
  },
  matchInfo1: {
    position: 'absolute',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold',
    color: 'white',
    fontSize: 12,
    top: 60,
    left: 190,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'gray',
    marginHorizontal: 5,
  },
  activeDot: {
    width: 10,
    height: 10,
    backgroundColor: 'purple',
  },
  modalOverlay1: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    borderRadius: 10,
  },
  modalContent1: {
    padding: Platform.OS === 'ios' ? 8 : 20,
    borderRadius: 10,
    alignItems: 'center',
    width: Platform.OS === 'ios' ? 330 : 310,
    height: Platform.OS === 'ios' ? 110 : 110,
  },
  modalText1: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
    color: 'white',
  },
  buttonContainer1: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '30%',
  },
  modalButton1: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText1: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 12 : 12,
    textAlign: 'center',
    width: 20,
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});
