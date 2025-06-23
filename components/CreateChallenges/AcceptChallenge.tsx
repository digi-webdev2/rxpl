import {
  View,
  Text,
  ImageBackground,
  StatusBar,
  SafeAreaView,
  Platform,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import axios from 'axios';
import {FlatList} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {io} from 'socket.io-client';
import LinearGradient from 'react-native-linear-gradient';
import * as RNFS from 'react-native-fs';

export default function AcceptChallenge() {
  const [roomData, setRoomData] = useState([]);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [managerId, setManagerId] = useState('');
  const [TeamName, setteamName] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

   const [isRefreshEnabled, setIsRefreshEnabled] = useState(true);
   
   const handleScroll = (event: any) => {
      const scrollY = event.nativeEvent.contentOffset.y;
      setIsRefreshEnabled(scrollY === 0); // Enable refresh only at the top
    };

    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/MatchDataFetch/${detailsParse.ObjmrId}`,
        );
  
        if (response.data) {
          // Filter data to include only entries with startDate > today's date
          const filteredData = response.data.filter((item: any) => {
            const [day, month, year] = item.startDate.split('-').map(Number); // Split dd-mm-yyyy format
            const startDate = new Date(year, month - 1, day); // Create Date object
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time to 00:00:00 for comparison
            return startDate < today; // Compare dates
          });

          setRoomData(filteredData.reverse() || [...filteredData].reverse()) // Update state with filtered data
        }
      } catch (error: any) {
        // Alert.alert(error.response?.data?.message || "An error occurred");
      }
    };
  
    useEffect(() => {
      setTimeout(() => {
        setSpinner(true);
      }, 0);
      fetchData();
      const socket = io(socketUrl);
      // Socket.io connection
      socket.on('Match_Updated', updatedData => {
        // Update roomData state with the new data
        setRoomData(prevData =>
          prevData.map(room => (room.id === updatedData.id ? updatedData : room)),
        );
        fetchData();
      });
  
      // Cleanup on component unmount
      return () => {
        socket.off('Match_Updated');
        socket.disconnect();
      };
    }, []);

    const onRefresh = useCallback(() => {
      setRefreshing(true);
      fetchData();
      setTimeout(() => {
        setRefreshing(false);
      }, 1000);
    }, []);
  

  const closeModal = () => {
    setModalVisible(false);
  };

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (details) {
          const detailsParse = JSON.parse(details);
          setteamName(detailsParse?.TeamName);
          setManagerId(detailsParse?.ObjmrId); // Set mrName to state
        }
      } catch (error: any) {
        setModalVisible(true);
        // Alert.alert(error.response.data.message);
      }
    };

    fetchUserDetails();
  }, []);

  // const fetchData = async () => {
  //   try {
  //     const response = await axios.get(
  //       "https://dev.admin.rxpl.digilateral.com/api/getAllCreatedRoomDetails"
  //     );
  //     if (response.data.success) {
  //       setRoomData(response.data.rooms);
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  // const onRefresh = useCallback(() => {
  //   setRefreshing(true);
  //   fetchData();
  //   setTimeout(() => {
  //     setRefreshing(false);
  //   }, 1000);
  // }, []);

  // useEffect(() => {
  //   setTimeout(() => {
  //     setSpinner(true);
  //   }, 0);
  //   fetchData();
  // }, []);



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
    // Get the current date
    const currentDate = new Date();

    // Parse the startDate from dd-mm-yyyy format into a Date object
    const startDateParts = item.startDate.split('-');
    const matchDate = new Date(
      `${startDateParts[2]}-${startDateParts[1]}-${startDateParts[0]}`,
    );
    // Calculate the difference in time (in milliseconds)
    const timeDifference = matchDate - currentDate;
    const daysLeft = Math.ceil(timeDifference / (1000 * 3600 * 24));
    if (item.creatorId === managerId || item.membersAccepted[0] === managerId) {
      return (
        <View
        key={item._id}
          style={[
            styles.row,
            {backgroundColor: 'rgba(236, 240, 241,0.6)', marginTop: 6},
          ]}>
          {/* <Text
            style={[
              styles.cell,
              {
                width: wp('8%'),
                fontFamily: 'Dosis-SemiBold',
                fontWeight: 500,
              },
            ]}>
            {index < 9 ? `0${index + 1}` : index + 1}
          </Text> */}
          {/* <Text
            style={[
              styles.cell,
              {
                width: wp('20%'),
                textAlign: 'center',
                fontFamily: 'Dosis-SemiBold',
                fontWeight: 500,
                textTransform: 'uppercase',
              },
            ]}>
            {item.teamA}
          </Text> */}
          <Image
            // source={teamLogo}
            source={{
              uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${
                item?.teamA?.replace(/\s+/g, '')}.png`,
            }}
            style={{width: 80, height: 45}}
            // style={[
            //   styles.cell,
            //   {
            //     width: wp('20%')
            //   },
            // ]}
            resizeMode="contain"
          />
          <Text
            style={[
              styles.cell,
              {
                width: wp('20%'),
                textAlign: 'center',
                fontFamily: 'Dosis-SemiBold',
                fontWeight: 500,
                fontSize: 12,
                textTransform: 'uppercase',
              },
            ]}>
            {item.startDate}
          </Text>
          {/* <Text
            style={[
              styles.cell,
              {
                width: wp('20%'),
                fontFamily: 'Dosis-SemiBold',
                fontWeight: 500,
              },
            ]}>
            {item.teamB}
          </Text> */}
           <Image
            // source={teamLogo}
            source={{
              uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${
                item?.teamB?.replace(/\s+/g, '')}.png`,
            }}
            style={{width: 80, height: 45}}
            // style={[
            //   styles.cell,
            //   {
            //     width: wp('20%')
            //   },
            // ]}
            resizeMode="contain"
          />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              width: wp('28%'),
              gap: 10,
            }}>
            <Text
              style={{
                textAlign: 'center',
                fontSize: 12,
                fontFamily: 'Dosis-SemiBold',
                color: 'purple',
              }}>
              {daysLeft === 1
                ? 'Tomorrow At 12am'
                : daysLeft > 1
                ? `Match After ${daysLeft} days`
                : daysLeft === 0
                ? 'Match is Live'
                : item.MatchResult[0] &&
                  item.MatchResult[0]?.teamAScore !== undefined &&
                  item.MatchResult[0]?.teamBScore !== undefined
                ? item.MatchResult[0]?.Result === TeamName
                  ? `Won By ${Math.abs(
                      parseInt(item.MatchResult[0]?.teamAScore) -
                        parseInt(item.MatchResult[0]?.teamBScore),
                    )} Runs`
                  : item.MatchResult[0]?.Result != TeamName
                  ? `Loss By ${Math.abs(
                      parseInt(item.MatchResult[0]?.teamAScore) -
                        parseInt(item.MatchResult[0]?.teamBScore),
                    )} Runs`
                  : parseInt(item.MatchResult[0]?.teamAScore) ===
                    parseInt(item.MatchResult[0]?.teamBScore)
                  ? 'Draw'
                  : 'Draw'
                : 'Draw'}
            </Text>
          </View>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={styles.container}>
          <ScrollView
           onScroll={handleScroll}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} enabled={isRefreshEnabled}/>
            }
            automaticallyAdjustKeyboardInsets={true}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            <ScrollView style={styles.container1}>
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
                      width: wp('8%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  Sr.
                </Text> */}
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('22%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  CHALLENGER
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
                  DATE
                </Text>
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('25%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  ACCEPT
                </Text>
                <Text
                  style={[
                    styles.headerText,
                    {
                      width: wp('28%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  STATUS
                </Text>
              </LinearGradient>

              <SafeAreaView style={{flex: 1}}>
                <SafeAreaView style={{flex: 1}}>
                  {roomData && roomData.length > 0 ? (
                    <ScrollView contentContainerStyle={{flexGrow: 1}}>
                      <FlatList
                        data={roomData}
                        renderItem={renderItem}
                        keyExtractor={(item, index) =>
                          item.roomId || index.toString()
                        }
                        contentContainerStyle={styles.table}
                        scrollEnabled={false} // Disable FlatList scrolling
                      />
                    </ScrollView>
                  ) : (
                    <View
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                      <Text
                        style={{
                          textAlign: 'center',
                          fontSize: 17,
                          marginTop: 20,
                          fontFamily: 'Dosis-SemiBold',
                        }}>
                        You Don't Accept Any Challenge
                      </Text>
                    </View>
                  )}
                </SafeAreaView>
                <Modal
                  animationType="fade"
                  transparent={true}
                  visible={modalVisible}
                  onRequestClose={closeModal}>
                  <View style={styles.modalOverlay}>
                    <View>
                      <LinearGradient
                        colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                        start={{x: 0, y: 0}} // Starting from the left
                        end={{x: 1, y: 0}} // Ending on the right
                        style={styles.modalContent}>
                        <Text style={styles.modalText}>
                          Something Went Wrong
                        </Text>
                        <View style={styles.buttonContainer}>
                          <TouchableOpacity
                            style={[styles.modalButton]}
                            onPress={closeModal}>
                            <Text style={styles.btnText}>OK</Text>
                          </TouchableOpacity>
                        </View>
                      </LinearGradient>
                    </View>
                  </View>
                </Modal>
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
    // marginTop: Platform.OS === "ios" ? hp("5%") : hp("1%"),
    // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
    // paddingHorizontal: wp("1%"),
    // paddingVertical: Platform.OS === "ios" ? "-20%" : "2%",
    width: '100%',
    alignSelf: 'center', // Center the view horizontally
    backgroundColor:
      Platform.OS === 'ios' ? 'rgba(76, 0, 196, 0.5)' : 'rgba(76, 0, 196, 0.5)',
    // borderRadius: 10, // Optional: round corners for a cleaner look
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
    marginTop: 2,
    // backgroundColor: "rgba(236, 240, 241,0.6)",
  },
  cell: {
    textAlign: 'center',
    padding: 5,
    fontSize: Platform.OS === 'ios' ? 15 : 14,
    color: 'blue',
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
  submitBtn: {
    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
    overflow: 'hidden',
    // borderColor: "gray",
    // borderWidth: 2,
    // width: Platform.OS === "ios" ? 100 : 110,
    // backgroundColor: "green",
    padding: 4,
  },
  gradient: {
    paddingVertical: Platform.OS === 'ios' ? 10 : 10, // Adjust padding based on platform
    paddingHorizontal: Platform.OS === 'ios' ? 30 : 30, // Adjust padding based on platform
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different radius for gradient on Android
  },
  // btnText: {
  //   color: 'white',
  //   fontSize: Platform.OS === 'ios' ? 15 : 12,
  //   textAlign: 'center',
  //   fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  // },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    // borderRadius: 10,
  },
  modalContent: {
    // backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: 310,
    height: 110,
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
    borderRadius: 5,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
  yesButton: {
    backgroundColor: 'green',
  },
  noButton: {
    backgroundColor: 'red',
  },
});
