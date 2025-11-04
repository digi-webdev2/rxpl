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
  PermissionsAndroid,
  Image,
  Button,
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
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import * as RNFS from 'react-native-fs';
import RNFetchBlob from 'react-native-blob-util';
import XLSX from 'xlsx';

export default function ZonalTopper({navigation}) {
  const [zoneData, setZonalData] = useState([]);
  const [mrName, setMrName] = useState(null);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [imageExists, setImageExists] = useState(false);

  const [companyMonthAdmin, setCompanyMonthAdmin] = useState(false);

  const [isClicked, setIsClicked] = useState(false);
  const [isClicked1, setIsClicked1] = useState(false);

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

  //     setZonalData(filteredData.slice().reverse());
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };
  const fetchData = async () => {
    try {
      setIsClicked(false);
      setIsClicked1(false);
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
      const Zone = detailsParse.Zone;

      const response = await axios.get(
        `https://dev.admin.rxpl.digilateral.com/api/getAllZoneWiseScorerNpl/${Zone}/${CompanyName}`,
      );
      if (companyMonthAdmin) {
        // If true, set all data without filtering
        setZonalData(response?.data?.data?.slice());
      } else {
        // If false, filter based on selectedDate
        const filteredData = response?.data?.data?.filter(
          item => item.DateOfCreation === selectedDate,
        );
        setZonalData(filteredData?.slice());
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

  const exportToExcel = async data => {
    try {
      console.log('Starting Excel export...');

      const refinedData = data.map((item, index) => ({
        Rank: index + 1,
        'Player Name': item.mrName,
        Zone: item.Zone,
        TeamName: item.TEAMNAME,
        Matches: item.matchesPlayed,
        Score: item.totalScore,
      }));
      console.log('Data refined:', refinedData);

      const worksheet = XLSX.utils.json_to_sheet(refinedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Report Data');
      console.log('Workbook prepared.');

      const wbout = XLSX.write(workbook, {
        type: 'base64',
        bookType: 'xlsx',
      });
      console.log('Workbook converted to base64');

      const fileName = `report_${Date.now()}.xlsx`;
      const filePath =
        Platform.OS === 'android'
          ? `${RNFS.ExternalStorageDirectoryPath}/Download`
          : `${RNFS.ExternalStorageDirectoryPath}/${fileName}`;

      console.log('File will be saved to:', filePath);

      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission Required',
            message: 'App needs permission to save the Excel file.',
          },
        );
        console.log('Permission result:', granted);

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Permission denied');
          return;
        }
      }

      await RNFS.writeFile(filePath, wbout, 'base64');
      console.log('Excel file saved to:', filePath);
      alert('Excel exported successfully to:\n' + filePath);
    } catch (err) {
      console.log('Excel export failed:', err.message);
    }
  };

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
  }, [companyMonthAdmin]);

  useEffect(() => {
    setTimeout(() => {
      setSpinner(true);
    }, 0);
    fetchData();
  }, [companyMonthAdmin]);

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

  const [checkMatchType, setMatchType] = useState(false);
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;

        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getRestrictedComapanyDetails/${CompanyName}`,
        );
        setText1(response?.data?.data[0]?.UserRestrict[0].Text1);
        setText2(response?.data?.data[0]?.UserRestrict[0].Text2);
        if (response?.data?.data[0]?.UserRestrict[0].MatchType === 'true') {
          setMatchType(true);
        } else {
          setMatchType(false);
        }
      } catch (error) {
        console.error('Error', error.message || error);
      }
    };

    fetchData();
    const socket = io(socketUrl);

    socket.on('restrictCompanyDetails_Updated', async updatedData => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;
        if (
          updatedData?.CompanyName === CompanyName &&
          updatedData?.UserRestrict[0]?.MatchType === 'true'
        ) {
          setMatchType(true);
        } else {
          setMatchType(false);
        }
      } catch (error) {
        console.log('Error in Match_Updated:', error);
      }
    });
  }, []);

  const handleGetOdiMatch = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
      const Zone = detailsParse.Zone;
      setIsClicked(true);
      setIsClicked1(false);

      if (CompanyName === 'NPL') {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllOdiMatchDataNplZone/${Zone}/${CompanyName}`,
        );
        setZonalData(response.data.data);
      }
    } catch (error) {
      console.log('Error', error);
    }
  };

  const handleGetTournamentMatch = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
      const Zone = detailsParse.Zone;
      setIsClicked(false);
      setIsClicked1(true);
      if (CompanyName === 'NPL') {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllTournamentMatchDataNplZone/${Zone}/${CompanyName}`,
        );
        setZonalData(response.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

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
    const checkImageExists = async () => {
      const teamName = item?.TEAMNAME?.replace(/\s+/g, '') || '';
      const folder100x100 = `${RNFS.DocumentDirectoryPath}/100x100`;
      const filePath = `${folder100x100}/${teamName}.png`;

      try {
        const exists = await RNFS.exists(filePath);
        setImageExists(true);
      } catch (error) {
        setImageExists(false);
        console.error('Error checking file:', error);
      }
    };

    checkImageExists();
    const backgroundColor =
      item.USERNAME === mrName ? '#c11c84' : 'rgba(236, 240, 241,0.6)';

    const color = item.USERNAME === mrName ? 'black' : 'black';

    return (
      <View style={[styles.row, {backgroundColor}]}>
        <Text
          style={[
            styles.cell,
            {
              width: wp('10%'),
              fontFamily: 'Dosis-SemiBold',
              fontWeight: 500,
              color,
            },
          ]}>
          {index < 9 ? `0${index + 1}` : `${index + 1}`}
        </Text>
        <Text
          style={[
            styles.cell,
            {
              width: wp('35%'),
              textAlign: 'left',
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              textTransform: 'capitalize',
              color,
            },
          ]}>
          {item?.mrName}
        </Text>
        <View
          style={[
            styles.cell,
            {width: wp('12%'), flexDirection: 'row', alignItems: 'center'},
          ]}>
          {imageExists && (
            <Image
              // source={teamLogo}
              source={{
                uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${
                  item?.TEAMNAME?.replace(/\s+/g, '') ||
                  item?.TeamName?.replace(/\s+/g, '')
                }.png`,
              }}
              style={{width: 40, height: 40, marginRight: 8}} // Adjust size and spacing as needed
              resizeMode="contain"
            />
          )}
          {/* <Text
                         style={{
                           fontFamily: "Dosis-SemiBold",
                           fontWeight: "500",
                           color: color,
                         }}
                       >
                         {item.TEAMNAME}
                       </Text> */}
        </View>
        <Text
          style={[
            styles.cell,
            {
              width: wp('18%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {item?.matchesPlayed}
        </Text>
        <Text
          style={[
            styles.cell,
            {
              width: wp('20%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {item.totalScore}
        </Text>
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
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            position: 'absolute',
            top: insets.top + 8,
            left:
              DeviceInfo.getDeviceType() === 'Tablet'
                ? insets.top + 30
                : insets.top + 4,
            zIndex: 10,
            padding: 8,
            borderRadius: 20,
            marginBottom: 30,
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
                  backgroundColor: 'rgba(240,11,81,0.3)',
                  // textShadowColor: "black",
                  // textShadowRadius: 3,
                  // marginLeft: 4,
                  //   shadowColor: "white",
                  //   shadowOpacity: 0.3,
                }}>
                Zones Toppers
              </Text>
              {/* <Button
                title="Download Excel"
                onPress={() => exportToExcel(zoneData)}
              /> */}
            </View>
            <ScrollView style={styles.container1}>
              {/* Header */}
              {/* Header */}
              {checkMatchType ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '95%',
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    // marginLeft: 3
                  }}>
                  <TouchableOpacity
                    style={{
                      borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
                      overflow: 'hidden',
                      width: 80,
                      // borderColor: "gray",
                      // borderWidth: 2,
                      // width: Platform.OS === "ios" ? 50 : 50,
                      opacity: isClicked ? 0.7 : 1,
                    }}
                    onPress={handleGetOdiMatch}>
                    <LinearGradient
                      colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                      start={{x: 0, y: 0}} // Starting from the left
                      end={{x: 1, y: 0}} // Ending on the right
                      style={styles.gradient}>
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: 'bold',
                          // color: "white",
                          color: isClicked ? 'pink' : 'white',
                        }}>
                        {text1}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
                      overflow: 'hidden',
                      // borderColor: "gray",
                      // borderWidth: 2,
                      width: 90,
                      opacity: isClicked1 ? 0.7 : 1,
                      // width: Platform.OS === "ios" ? 50 : 50,
                    }}
                    onPress={handleGetTournamentMatch}>
                    <LinearGradient
                      colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                      start={{x: 0, y: 0}} // Starting from the left
                      end={{x: 1, y: 0}} // Ending on the right
                      style={styles.gradient}>
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: 'bold',
                          color: isClicked1 ? 'pink' : 'white',
                        }}>
                        {text2}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
                      overflow: 'hidden',
                      width: 80,
                      opacity: !isClicked1 && !isClicked ? 0.7 : 1,
                      // borderColor: "gray",
                      // borderWidth: 2,
                      // width: Platform.OS === "ios" ? 50 : 50,
                    }}
                    onPress={fetchData}>
                    <LinearGradient
                      colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                      start={{x: 0, y: 0}} // Starting from the left
                      end={{x: 1, y: 0}} // Ending on the right
                      style={styles.gradient}>
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: 'bold',
                          color: !isClicked1 && !isClicked ? 'pink' : 'white',
                        }}>
                        All
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              ) : (
                ''
              )}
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
                    styles.cell,
                    styles.headerText,
                    {
                      width: wp('10%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  Rk
                </Text>
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('35%'),
                      textAlign: 'left',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  PLAYERS
                </Text>
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('12%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  TEAM
                </Text>
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('18%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  MATCH
                </Text>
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
                  SCORE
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

                  <FlatList
                    data={zoneData}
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
    marginTop: 6,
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
  gradient: {
    // paddingVertical: Platform.OS === 'ios' ? 10 : 10, // Adjust padding based on platform
    // paddingHorizontal: Platform.OS === 'ios' ? 30 : 30, // Adjust padding based on platform
    height: Platform.OS === 'ios' ? 40 : 40,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    // borderRadius: Platform.OS === "ios" ? 10 : 10, // Different radius for gradient on Android
  },
});
