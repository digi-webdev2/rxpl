import {
  View,
  Text,
  FlatList,
  Image,
  Platform,
  ActivityIndicator,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {io} from 'socket.io-client';
import axios from 'axios';
import dayjs from 'dayjs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import imageFor50 from '../../assets/half-Century.gif'; // Replace with actual path
import imageFor100 from '../../assets/batsman-v2.gif'; // Replace with actual path
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';
import DeviceInfo from 'react-native-device-info';

export default function TeamBPreviousMatch({route}) {
  const {players, items} = route.params;
  const [playersData, setPlayersData] = useState([]);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  const todayDate = dayjs().format('DD-MM-YYYY');
  const [mrName, setMrName] = useState(null); // State for mrName
  const [gifPlayCount, setGifPlayCount] = useState(0);
  const [userData, setUserData] = useState({});
  const [modalVisible, setModalVisible] = useState(false);

  // const [fontsLoaded] = useFonts({
  //   "Dosis-SemiBold": require("../Dosis/Dosis-SemiBold.ttf"),
  //   "Dosis-Bold": require("../Dosis/Dosis-Bold.ttf"),
  //   times: require("../TimesNewRoman/TimesNewRoman/times.ttf"),
  // });

  // if (!fontsLoaded) {
  //   // Show a loading spinner while fonts are being loaded
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const playersArray = players; // Assuming players is an array of player IDs
        const playerRequests = playersArray.map(playerId =>
          axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/profile/${playerId}`,
          ),
        );

        const playersResponses = await Promise.all(playerRequests);
        const formattedPlayers = playersResponses
          .map(res => {
            if (res.data.success && Array.isArray(res.data.data)) {
              return res.data.data[0];
            }
            return null;
          })
          .filter(player => player !== null);

        setPlayersData(formattedPlayers);
      } catch (error) {
        // console.log("Error fetching data:", error);
      }
    };

    fetchData();

    // Establish socket connection
    const socket = io(socketUrl);

    // Listen for the "Scores_Updated" event
    socket.on('Scores_Updated', updatedData => {
      setPlayersData(prevPlayersData =>
        prevPlayersData.map(player =>
          player._id === updatedData._id
            ? {...player, MrScoreEachMatch: updatedData.MrScoreEachMatch}
            : player,
        ),
      );
    });

    // Clean up the socket connection when component unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Reset the play count to 0 whenever the page is visited
    setGifPlayCount(0);
  }, []); // Empty dependency array to reset when the page is visited

  useEffect(() => {
    // Only trigger the gif play count update if it's less than 2
    if (gifPlayCount < 4) {
      const timer = setTimeout(() => {
        setGifPlayCount(prevCount => prevCount + 1);
      }, 2000); // Adjust the delay based on GIF duration

      return () => clearTimeout(timer);
    }
  }, [gifPlayCount]);

  const formatDate = dateString => {
    const [day, month, year] = dateString.split('-');
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const monthAbbr = monthNames[parseInt(month, 10) - 1];

    return `${day}-${monthAbbr}-${year}`;
  };

  const getYesterdayMatch = matchScores => {
    // Calculate yesterday's date
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    // Format the date as dd-mm-yyyy
    const formattedYesterdayDate =
      String(yesterday.getDate()).padStart(2, '0') +
      '-' +
      String(yesterday.getMonth() + 1).padStart(2, '0') +
      '-' +
      yesterday.getFullYear();

    // Find the match for yesterday's date
    const yesterdayMatch = matchScores.find(match => {
      return match.MatchDate === items.startDate;
    });
    return yesterdayMatch
      ? {
          score: yesterdayMatch.Score,
          fours: yesterdayMatch.TotalFours,
          sixes: yesterdayMatch.TotalSixes,
          time: yesterdayMatch.TimeOfUpload,
        }
      : {score: '0', fours: '0', sixes: '0', time: '0'};
  };

  const teamBPlayers = playersData.filter(player => player.TEAMNAME);

  const sortedPlayers = teamBPlayers
    .map(player => ({
      ...player,
      ...getYesterdayMatch(player.MrScoreEachMatch), // Include score, fours, and sixes in player data
    }))
    .sort((a, b) => b.score - a.score); // Sort by score in descending order

  const handleMrDetails = async (mrId: any) => {
    try {
      const res = await axios.get(
        `https://dev.admin.rxpl.digilateral.com/api/profile/${mrId}`,
      );
      if (res.data.success) {
        setUserData(res.data.data[0]);
        setModalVisible(true);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <LinearGradient
      colors={['rgba(76, 0, 196, 0.5)', 'rgba(240, 11, 81, 0.4)']}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 0}}
      style={{flex: 1}}>
      <FlatList
        ListHeaderComponent={() => (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingHorizontal: 4,
              paddingVertical: 6,
              backgroundColor: 'rgba(76,0,126,0.3)',
            }}>
            <Text
              style={{
                flex: 12,
                fontWeight: '300',
                fontSize: Platform.OS === 'ios' ? 14 : 12,
                // fontFamily: "Dosis-SemiBold",
                color: 'white',
              }}>
              Players Name
            </Text>
            <Text style={{flex: 2}}></Text>
            {/* <Text
                style={{
                  flex: 2,
                  textAlign: "center",
                  fontWeight: "300",
                  fontSize: Platform.OS === "ios" ? 14 : 12,
                  fontFamily: "Dosis-Bold",
                  color: "white",
                }}
              >
                T
              </Text> */}
            <View
              style={{
                flex: 2,
                justifyContent: 'center',
                alignItems: 'center', // Aligns the icon in the center
              }}>
              <FontAwesome5
                name="clock"
                size={Platform.OS === 'ios' ? 13 : 13} // Match size with text
                color="white"
              />
            </View>
            <Text
              style={{
                flex: 2,
                textAlign: 'center',
                fontWeight: '300',
                fontSize: Platform.OS === 'ios' ? 14 : 12,
                // fontFamily: "Dosis-SemiBold",
                color: 'white',
              }}>
              R
            </Text>
            <Text
              style={{
                flex: 2,
                textAlign: 'center',
                fontWeight: '300',
                fontSize: Platform.OS === 'ios' ? 14 : 12,
                // fontFamily: "Dosis-SemiBold",
                color: 'white',
              }}>
              4s
            </Text>
            <Text
              style={{
                flex: 2,
                textAlign: 'center',
                fontWeight: '300',
                fontSize: Platform.OS === 'ios' ? 14 : 12,
                // fontFamily: "Dosis-SemiBold",
                color: 'white',
              }}>
              6s
            </Text>
          </View>
        )}
        data={sortedPlayers}
        keyExtractor={item => item._id}
        renderItem={({item, index}) => {
          const backgroundColor =
            item.USERNAME === mrName
              ? 'purple'
              : index % 2 === 0
              ? 'white'
              : 'white';
          let imageToShow = null;
          const score = Number(item.score); // Convert to number

          if (score >= 100) {
            imageToShow = imageFor100;
          } else if (score >= 50) {
            imageToShow = imageFor50;
          }

          return (
            <TouchableOpacity
              onPress={() => handleMrDetails(item._id)}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 4,
                paddingVertical: 1,
              }}>
              <Text
                numberOfLines={1}
                style={{
                  width: '54%',
                  fontWeight: 400,
                  color: backgroundColor,
                  fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 13 : 13,
                  // fontFamily: "times",
                  textTransform: 'capitalize',
                }}>{`${index + 1}. ${item.USERNAME}`}</Text>
              <View style={{flex: 2}}>
                {/* {imageToShow && (
                    <Image
                      source={imageToShow}
                      style={{ width: Platform.OS === 'ios' ? 35 : 23, height: Platform.OS === 'ios' ? 22 : 23 }} // Adjust size as needed
                      resizeMode="cover"
                    />
                  )} */}
                {imageToShow && gifPlayCount < 4 && (
                  <Image
                    source={imageToShow}
                    style={{
                      width: Platform.OS === 'ios' ? 35 : 36,
                      height: Platform.OS === 'ios' ? 22 : 23,
                    }}
                    resizeMode="cover"
                  />
                )}

                {gifPlayCount >= 4 && score >= 100 && (
                  <Text
                    style={{
                      fontSize: 9,
                      textAlign: 'center',
                      color: 'blue',
                      fontWeight: 200,
                      // fontFamily: "times",
                    }}>
                    Century
                  </Text> // Display "Century" for scores above or equal to 100
                )}

                {gifPlayCount >= 4 && score >= 50 && score < 100 && (
                  <Text
                    style={{
                      fontSize: 9,
                      textAlign: 'center',
                      color: 'blue',
                      fontWeight: 200,
                    }}>
                    Half Century
                  </Text> // Display "Half Century" for scores between 50 and 99
                )}
              </View>
              <Text
                style={{
                  flex: 2,
                  fontWeight: 200,
                  textAlign: 'center',
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 12 : 13,
                  // fontFamily: "times",
                  color: 'white',
                }}>
                {item.time === '0' ? '' : item.time || ''}
              </Text>
              <Text
                style={{
                  flex: 2,
                  fontWeight: 200,
                  textAlign: 'center',
                  fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 12 : 13,
                  // fontFamily: "times",
                  color: 'white',
                }}>
                {item.score === '0' ? '' : item.score}
              </Text>
              <Text
                style={{
                  flex: 2,
                  fontWeight: 200,
                  textAlign: 'center',
                  fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 12 : 13,
                  // fontFamily: "times",
                  color: 'white',
                }}>
                {item.fours === '0' ? '' : item.fours}
              </Text>
              <Text
                style={{
                  flex: 2,
                  fontWeight: 200,
                  textAlign: 'center',
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 :Platform.OS === 'ios' ? 12 : 13,
                  // fontFamily: "times",
                  color: 'white',
                }}>
                {item.sixes === '0' ? '' : item.sixes}
              </Text>
            </TouchableOpacity>
          );
        }}
        ItemSeparatorComponent={() => (
          <View
            style={{
              backgroundColor: '#ccc',
              marginVertical: 2,
            }}
          />
        )}
      />
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={['rgba(76, 0, 196, 0.4)', 'rgba(240, 11, 81, 0.4)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}}
              style={{padding: Platform.OS === 'ios' ? 2 : 10, borderRadius: 10 }}>
              <View style={{alignItems: 'flex-end'}}>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Entypo name="cross" size={28} color="rgba(76,0,126,1)" />
                </TouchableOpacity>
              </View>
                <Text
                  style={{
                    fontSize: Platform.OS === 'ios' ? 14 : 14,
                    color: 'purple',
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: 'Dosis-Bold',
                    textTransform: 'capitalize',
                    // width: 200,
                  }}>
                  Player Name: {userData?.USERNAME}
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === 'ios' ? 12 : 12,
                    color: 'white',
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: 'Dosis-Bold',
                    textTransform: 'capitalize',
                    width: 200,
                  }}>
                  Sales Executive
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === 'ios' ? 14 : 14,
                    color: 'white',
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: 'Dosis-Bold',
                    textTransform: 'capitalize',
                    width: 200,
                  }}>
                  HQ: {userData?.HQ}
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === 'ios' ? 14 : 14,
                    color: 'white',
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: 'Dosis-Bold',
                    textTransform: 'capitalize',
                    width: 200,
                  }}>
                  Region: {userData?.REGION}
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === 'ios' ? 14 : 14,
                    color: 'white',
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: 'Dosis-Bold',
                    textTransform: 'capitalize',
                    width: 200,
                  }}>
                  Zone: {userData?.ZONE}
                </Text>
              <View style={styles.rowContainer}>
                {/* Matches, Score, Best */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: 320,
                    backgroundColor: 'rgba(76, 0, 196, 0.3)', // Background color for this row
                    paddingVertical: 5,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 18},
                    ]}>
                    Matches
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 18},
                    ]}>
                    Score
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 18},
                    ]}>
                    Best
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: 320,
                    backgroundColor: 'rgba(76, 0, 196, 0.3)', // Match the above row's background
                    paddingVertical: 5,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userData?.TotalMatches}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userData?.TotalScore}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userData?.BestScore}
                  </Text>
                </View>

                {/* 6's, 4's, Average */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: 320,
                    backgroundColor: 'rgba(76, 0, 196, 0.2)', // Different background color for this row
                    paddingVertical: 6,
                    // paddingTop: 8,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 18},
                    ]}>
                    6's
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 18},
                    ]}>
                    4's
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 18},
                    ]}>
                    Avg.
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: 320,
                    backgroundColor: 'rgba(76, 0, 196, 0.2)', // Match the above row's background
                    paddingVertical: 5,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userData?.TotalSixes}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userData?.TotalFours}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {parseInt(userData?.TotalScore / userData?.TotalMatches) ||
                      '0'}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    width: Platform.OS === 'ios' ? 75 : 80,
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 16 : 14,
    textAlign: 'center', // Center align text
    // fontWeight: 300,
    fontFamily: 'Dosis-Bold',
  },
  rowContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: "space-between",
    // backgroundColor: "rgba(76, 0, 196, 0.3)",
    marginTop: 10,
    // marginLeft: -10
    // padding: 4,
    // marginRight: 10,
  },
  playerInfoContainer: {
    alignItems: 'center',
    borderColor: 'rgba(76, 0, 196, 0.4)',
    borderWidth: 0.4,
    elevation: 0.7,
  },
  imagePreview: {
    borderWidth: 1,
    width: 90,
    height: 110,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Semi-transparent background
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    backgroundColor: 'lightgray',
    padding: 0,
    // alignItems: "center",
    borderRadius: 10,
  },
});