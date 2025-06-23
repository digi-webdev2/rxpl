import {
  View,
  Text,
  ImageBackground,
  StatusBar,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Platform,
  Dimensions,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import LinearGradient from 'react-native-linear-gradient';
import DeviceInfo from 'react-native-device-info';
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Notification({navigation}) {
  const [notification, setNotification] = useState([]);
  const [mrName, setMrName] = useState(null);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');

  const [companyMonthAdmin, setCompanyMonthAdmin] = useState(false);

  // Responsive dimensions
  const {width} = Dimensions.get('window');
  const columnWidth = width / 6;

  // const fetchData = async () => {
  //   try {
  //     const response = await axios.get(
  //       'https://dev.admin.rxpl.digilateral.com/api/getAllNotification',
  //     );

  //     const today = new Date();
  //     const formattedToday = today
  //       .toLocaleDateString('en-GB')
  //       .replace(/\//g, '-');
  //     const filteredData = response.data.data.filter(
  //       item => item.DateOfCreation === selectedDate,
  //       // && item.roomPlayers.includes(mrId) // Uncomment if required
  //     );

  //     setNotification(filteredData.slice().reverse());
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };
  const fetchData = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
  
      const response = await axios.get(
        `https://dev.admin.rxpl.digilateral.com/api/getAllNotification/${CompanyName}`,
      );
      if (companyMonthAdmin) {
        // If true, set all data without filtering
        setNotification(response?.data?.data?.slice().reverse());
      } else {
        // If false, filter based on selectedDate
        const filteredData = response?.data?.data?.filter(
          item => item.DateOfCreation === selectedDate
        );
        setNotification(filteredData?.slice().reverse());
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchApiData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse?.BusinessUnit;
        const getDetails = await axios.get(`https://dev.admin.rxpl.digilateral.com/api/getAllCompanyMonths/${CompanyName}`);
        setCompanyMonthAdmin(getDetails?.data?.data[0]?.isProvide)
      } catch (error) {
        console.log("Error", error)
      }
    }
    fetchApiData()
  }, [])
  

  useEffect(() => {
    // Fetch initial notifications
    fetchData();
    const socket = io("https://dev.admin.rxpl.digilateral.com");

    // Listen for live notifications
    socket.on('Notification_Send', newNotification => {
      const today = new Date();
      const formattedToday = today
        .toLocaleDateString('en-GB')
        .replace(/\//g, '-');

        console.log('Checck',newNotification.DateOfCreation === formattedToday)

      // Check if the new notification is for today
      if (newNotification.DateOfCreation === formattedToday) {
        setNotification(prev => [newNotification, ...prev]);
      }
    });

    // Cleanup socket connection
    return () => {
      socket.off('Notification_Send');
    };
  }, [selectedDate,companyMonthAdmin,notification]);

  const onRefresh = useCallback(() => {
    // const getFormattedDate = () => {
    //   const today = new Date();
    //   const day = String(today.getDate()).padStart(2, "0"); // Add leading zero if needed
    //   const month = String(today.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
    //   const year = today.getFullYear();
    //   return `${day}-${month}-${year}`;
    // };

    // // Example usage
    // setSelectedDate(getFormattedDate());
    setRefreshing(true);
    fetchData();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, [companyMonthAdmin,notification]);

  useEffect(() => {
    setTimeout(() => {
      setSpinner(true);
    }, 0);
    fetchData();
  }, [companyMonthAdmin,notification]);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (details) {
          const detailsParse = JSON.parse(details);
          setMrName(detailsParse.mrName); // Set mrName to state
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchUserDetails();
  }, []);

  // const [fontsLoaded] = useFonts({
  //   "Dosis-SemiBold": require("../Dosis/Dosis-Medium.ttf"),
  //   "Dosis-Bold": require("../Dosis/Dosis-Bold.ttf"),
  // });

  // if (!fontsLoaded) {
  //   // Show a loading spinner while fonts are being loaded
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }

  const renderItem = ({item, index}) => {
    const backgroundColor =
      item.USERNAME === mrName ? '#c11c84' : 'rgba(236, 240, 241,0.6)';

    const color = item.USERNAME === mrName ? 'black' : 'black';

    return (
      <View style={[styles.row, {backgroundColor}]}>
        {/* <Text
            style={[
              styles.cell,
              {
                width: wp("10%"),
                fontFamily: "Dosis-SemiBold",
                fontWeight: 500,
                color,
              },
            ]}
          >
            {index < 9 ? `0${index + 1}` : `${index + 1}`}
          </Text> */}
        {/* <Text
            style={[
              styles.cell,
              {
                width: wp("20%"),
                textAlign: "center",
                fontFamily: "Dosis-SemiBold",
                fontWeight: 500,
                textTransform: "capitalize",
                color,
              },
            ]}
          >
            {item.DateOfCreation}
          </Text> */}
        {item.Message ? (
          <Text
            style={[
              styles.cell,
              {
                width: wp('98%'),
                fontFamily: 'Dosis-SemiBold',
                fontWeight: 200,
                color,
                textAlign: 'left',
                textTransform: 'capitalize',
                fontSize: 13,
                flexWrap: 'wrap',
              },
            ]}>
            {item.Message}
          </Text>
        ) : (
          <Text
            style={[
              styles.cell,
              {
                width: wp('100%'),
                fontFamily: 'Dosis-SemiBold',
                fontWeight: 500,
                color,
                textAlign: 'left',
                textTransform: 'capitalize',
                fontSize: 13,
              },
            ]}>
            Message Not Availabel
          </Text>
        )}
      </View>
    );
  };

  useEffect(() => {
    const getFormattedDate = () => {
      const today = new Date();
      const day = String(today.getDate()).padStart(2, '0'); // Add leading zero if needed
      const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
      const year = today.getFullYear();
      return `${day}-${month}-${year}`;
    };

    // Example usage
    setSelectedDate(getFormattedDate());
  }, []);

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirm = date => {
    const formattedDate = `${date.getDate().toString().padStart(2, '0')}-${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, '0')}-${date.getFullYear()}`;
    setSelectedDate(formattedDate);
    hideDatePicker();

    // Schedule update after 10 minutes
    setTimeout(() => {
      const getFormattedDate = () => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const year = today.getFullYear();
        return `${day}-${month}-${year}`;
      };

      setSelectedDate(getFormattedDate());
    }, 600000); // 10 minutes in milliseconds 600000
  };

  const insets = useSafeAreaInsets(); // Get safe area insets for iOS devices with a notch

  const isTablet = DeviceInfo.getDeviceType() === 'Tablet';

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
           <TouchableOpacity onPress={() => navigation.goBack()} style={{
          position: "absolute",
          top: insets.top + 8,
          left: DeviceInfo.getDeviceType() === 'Tablet' ?  insets.top + 30  : insets.top + 4,
          zIndex: 10,
          padding: 8,
          borderRadius: 20,
          marginBottom: 30
        }}>
          {/* <AntdesignIcon name="arrowleft" size={34} color="white" /> */}
          <MaterialIcons name="arrow-back-ios" size={34} color="white" />

        </TouchableOpacity>
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={styles.container}>
          <ScrollView
            // refreshControl={
            //   <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            // }
            automaticallyAdjustKeyboardInsets={true}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            <View
              style={{
                flexDirection: 'column',
                justifyContent: 'center',
              }}>
              <Text
                style={{
                  padding: 15,
                  textAlign: 'center',
                  fontFamily: 'Dosis-Bold',
                  fontSize: Platform.OS === 'ios' ? 25 : 14,
                  fontWeight: 500,
                  color: 'white',
                  backgroundColor: "rgba(240,11,81,0.3)"
                  // textShadowColor: "black",
                  // textShadowRadius: 3,
                  // marginLeft: 4,
                  //   shadowColor: "white",
                  //   shadowOpacity: 0.3,
                }}>
                Notifications
              </Text>
            </View>
            <ScrollView style={styles.container1}>
              {/* Header */}
              <LinearGradient
                colors={
                  Platform.OS === 'android'
                    ? ['rgba(76, 0, 196, 0.6)', 'rgba(240, 11, 81, 0.6)']
                    : ['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']
                }
                style={[styles.row, styles.header]}>
                {/* <Text
                    style={[
                      styles.cell,
                      styles.headerText,
                      {
                        width: wp("10%"),
                        textAlign: "center",
                        padding: 5,
                        fontSize: 10,
                        color: "rgb(255,215,0)",
                      },
                    ]}
                  >
                    SrNo
                  </Text> */}
                {/* <Text
                    style={[
                      styles.headerText,
                      {
                        width: wp("20%"),
                        textAlign: "center",
                        padding: 2,
                        fontSize: 10,
                        color: "rgb(255,215,0)",
                      },
                    ]}
                  >
                    Date
                  </Text> */}
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('20%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  Messages
                </Text>
              </LinearGradient>

              {/* Table Data */}
              <SafeAreaView style={{flex: 1}}>
                <ScrollView contentContainerStyle={{flexGrow: 1}}>
                  {/* <Text
                      style={{
                        fontSize: 12,
                        color: "white",
                        fontWeight: 600,
                        textAlign: "right",
                        paddingRight: 30,
                        paddingTop: 4,
                      }}
                    >
                      Date: {getFormattedDate()}
                    </Text> */}

                  <TouchableOpacity onPress={showDatePicker}>
                    {/* <TextInput
                        style={styles.inputBox1}
                        placeholder="Select Challenge Date"
                        placeholderTextColor="rgba(76, 0, 196, 1)"
                        value={selectedDate}
                        editable={false} // Makes the TextInput non-editable
                        onPress={showDatePicker}
                      /> */}
                   {companyMonthAdmin ? "" : <Text
                      style={{
                        fontSize: 12,
                        color: 'white',
                        fontWeight: 600,
                        textAlign: 'right',
                        paddingRight: DeviceInfo.getDeviceType() === 'Tablet' ? 70 : 30,
                        paddingTop: 4,
                      }}
                      onPress={showDatePicker}>
                      Date: {selectedDate}
                    </Text>}
                  </TouchableOpacity>

                  <DateTimePickerModal
                    isVisible={isDatePickerVisible}
                    mode="date"
                    onConfirm={handleConfirm}
                    onCancel={hideDatePicker}
                    display={Platform.OS === 'ios' ? 'inline' : 'default'} // Ensures consistent styling
                    maximumDate={new Date()}
                    isDarkModeEnabled={true}
                  />

                  <FlatList
                    data={notification}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => item._id || index.toString()}
                    contentContainerStyle={styles.table}
                    scrollEnabled={false} // Disable FlatList scrolling
                  />
                </ScrollView>
              </SafeAreaView>
            </ScrollView>
          </ScrollView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? hp('5%') : hp('1%'),
    // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
    // paddingHorizontal: wp("1%"),
    // paddingVertical: Platform.OS === "ios" ? "-20%" : "2%",
    width: '95%',
    alignSelf: 'center', // Center the view horizontally
    backgroundColor:
      Platform.OS === 'ios' ? 'rgba(76, 0, 196, 0.5)' : 'rgba(76, 0, 196, 0.5)',
    borderRadius: 10, // Optional: round corners for a cleaner look
  },
  container1: {
    flex: 1,
    // padding: 10,
    width: wp('100%'),
    height: hp('85%'),
    // backgroundColor: "#f5f5f5",
  },
  table: {
    marginTop: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    marginTop: 0,
    // backgroundColor: "rgba(236, 240, 241,0.6)",
  },
  cell: {
    textAlign: 'center',
    padding: 5,
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    color: 'black',
    fontWeight: 'bold',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  headerText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
