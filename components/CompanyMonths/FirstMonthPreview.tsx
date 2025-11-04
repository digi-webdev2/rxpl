import {
  View,
  Text,
  SafeAreaView,
  ImageBackground,
  StyleSheet,
  Platform,
  Image,
  Alert,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import React, {useEffect, useMemo, useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import io from 'socket.io-client';
import dayjs from 'dayjs';
import TeamA from '../Teams/TeamA';
import TeamB from '../Teams/TeamB';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';
// import * as Notifications from "expo-notifications";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import TeamAMonthWise from './TeamAMonthWise';
import TeamBMonthWise from './TeamBMonthWise';

const Tab = createMaterialTopTabNavigator();

const previousSixesMap = {};

export default function FirstMonthPreview({route, navigation}) {
  const {item, index, month, year, monthData,brandSelect} = route.params;
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({});

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  // const todayDate = dayjs().format('DD-MM-YYYY');
  const today = new Date();
  const formattedToday = today.toLocaleDateString('en-GB').replace(/\//g, '-');

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const response = await axios.get(
  //         `${socketUrl}/api/getRoomByRoomId/${item.roomId}`
  //       );
  //       const playersArray = response.data.room.players;

  //       // console.log(response.data.room.players)

  //       // Fetch each player's profile
  //       const playerRequests = playersArray.map((playerId: any) =>
  //         axios.get(`https://dev.admin.rxpl.digilateral.com/api/profile/${playerId}`)
  //       );

  //       const playersResponses = await Promise.all(playerRequests);
  //       const formattedPlayers = playersResponses
  //         .map((res) => {
  //           if (res.data.success && Array.isArray(res.data.data)) {
  //             return res.data.data[0];
  //           }
  //           return null;
  //         })
  //         .filter((player) => player !== null);

  //       setPlayers(formattedPlayers);
  //     } catch (error) {
  //       console.log("Error fetching data:", error);
  //     }
  //   };

  //   fetchData();

  //   // Establish socket connection
  //   const socket = io(socketUrl);

  //   // Listen for the "Scores_Updated" event
  //   socket.on("Scores_Updated", (updatedData) => {
  //     setUserData(updatedData); // Update state with the new data
  //   });

  //   // Clean up the socket connection when component unmounts
  //   return () => {
  //     socket.disconnect();
  //   };
  // }, [item.roomId]);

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

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const playersArray = item.roomPlayers;
  //       const playerRequests = playersArray.map((playerId: any) =>
  //         axios.get(`https://dev.admin.rxpl.digilateral.com/api/profile/${playerId}`)
  //       );

  //       const playersResponses = await Promise.all(playerRequests);
  //       const formattedPlayers = playersResponses
  //         .map((res) => {
  //           if (res.data.success && Array.isArray(res.data.data)) {
  //             return res.data.data[0];
  //           }
  //           return null;
  //         })
  //         .filter((player) => player !== null);

  //       setPlayers(formattedPlayers);
  //     } catch (error) {
  //       console.log("Error fetching data:", error);
  //     }
  //   };

  //   fetchData();
  //   const socket = io(socketUrl);

  //   socket.on("Scores_Updated", (updatedData) => {

  //     setPlayers((prevPlayersData) =>
  //       prevPlayersData.map((player) =>
  //         player._id === updatedData._id
  //           ? { ...player, MrScoreEachMatch: updatedData.MrScoreEachMatch }
  //           : player
  //       )
  //     );
  //   });
  //   return () => {
  //     socket.disconnect();
  //   };
  // }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const playersArray = item.roomPlayers;
        const playerRequests = playersArray.map(playerId =>
          axios.get(`https://dev.admin.rxpl.digilateral.com/api/profile/${playerId}`),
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

        setPlayers(formattedPlayers);

        // Initialize previous sixes map
        formattedPlayers.forEach(player => {
          previousSixesMap[player._id] = player.TotalSixes || 0;
        });
      } catch (error) {
        // console.log("Error fetching data:", error);
      }
    };

    fetchData();

    const socket = io(socketUrl);

    socket.on('Scores_Updated', updatedData => {
      setPlayers(prevPlayersData =>
        prevPlayersData.map(player => {
          if (player._id === updatedData._id) {
            const previousSixes = previousSixesMap[player._id] || 0;
            const newSixes = updatedData.TotalSixes;

            // Check if sixes have increased and reached a multiple of 6
            if (newSixes > previousSixes && newSixes % 6 === 0) {
              sendLocalNotification(player.USERNAME, newSixes);
            }

            // Update the previous sixes count
            previousSixesMap[player._id] = newSixes;

            return {
              ...player,
              MrScoreEachMatch: updatedData.MrScoreEachMatch,
              TotalSixes: newSixes,
            };
          }
          return player;
        }),
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendLocalNotification = async (username, sixes) => {
    await axios.post('https://app.nativenotify.com/api/notification', {
      appId: 25015,
      appToken: 'Rw33xqETxRswIuRD9GFa3U',
      title: 'Hit Six! 🎉',
      body: `${username} has now hit ${sixes} Six`,
      dateSent: Date.now(),
    });
  };

  // const [fontsLoaded] = useFonts({
  //   "Dosis-SemiBold": require("../../Dosis/Dosis-SemiBold.ttf"),
  //   "Dosis-Bold": require("../../Dosis/Dosis-Bold.ttf"),
  //   "Dosis-Medium": require("../../Dosis/Dosis-Medium.ttf"),
  // });

  // if (!fontsLoaded) {
  //   // Show a loading spinner while fonts are being loaded
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }

  const teamAPlayers = players.filter(player => player.TEAMNAME === item.TeamB);
  const teamBPlayers = players.filter(player => player.TEAMNAME === item.TeamA);

  const getTodayScore = matchScores => {
    if (!matchScores || matchScores.length === 0) {
      return {score: '0', fours: '0', sixes: '0'};
    }

    const todayMatch = matchScores.find(
      match =>
        match?.MatchDate?.split('-')?.reverse()?.join('-') ===
          formattedToday.split('-').reverse().join('-') ||
        (formattedToday.split('-').reverse().join('-') >=
          match?.matchStartDate?.split('-')?.reverse()?.join('-') &&
          formattedToday.split('-').reverse().join('-') <=
            match?.matchEndDate?.split('-')?.reverse().join('-')),
    );

    return todayMatch
      ? {
          score: todayMatch.Score,
          fours: todayMatch.TotalFours,
          sixes: todayMatch.TotalSixes,
        }
      : {score: '0', fours: '0', sixes: '0'};
  };

  const sortedAPlayers = teamAPlayers
    .map(player => ({
      ...player,
      ...getTodayScore(player.MrScoreEachMatch), // Include score, fours, and sixes in player data
    }))
    .sort((a, b) => b.score - a.score); // Sort by score in descending order

  const sortedBPlayers = teamBPlayers
    .map(player => ({
      ...player,
      ...getTodayScore(player.MrScoreEachMatch), // Include score, fours, and sixes in player data
    }))
    .sort((a, b) => b.score - a.score); // Sort by score in descending order

  const totalScoreA = useMemo(() => {
    return sortedAPlayers.reduce(
      (sum, player) => sum + (Number(player.score) || 0),
      0,
    );
  }, [sortedAPlayers]);

  const totalScoreB = useMemo(() => {
    return sortedBPlayers.reduce(
      (sum, player) => sum + (Number(player.score) || 0),
      0,
    );
  }, [sortedAPlayers]);

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={styles.container}>
          {/* <View style={{ alignItems: "flex-end", marginBottom: 20 }}>
                <Text style={{ fontWeight: "bold", color: "white", fontSize: 12 }}>
                  {formatDate(item.startDate)}
                </Text>
              </View> */}
          <TouchableOpacity
            onPress={() => navigation.navigate('Home')}
            style={{
              // position: "absolute",
              // top: DeviceInfo.getDeviceType() === 'Tablet' ? 35 : 40,
              // left: DeviceInfo.getDeviceType() === 'Tablet' ? 25 : 10,
              zIndex: 10,
              padding: 2,
              marginLeft: 4,
              borderRadius: 20,
            }}>
            {/* <AntdesignIcon name="arrowleft" size={34} color="white" /> */}
            <MaterialIcons
              name="arrow-back-ios"
              size={DeviceInfo.getDeviceType() === 'Tablet' ? 34 : 25}
              color="white"
            />
          </TouchableOpacity>
          <View
            style={{
              marginBottom: 4,
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingHorizontal: 4,
            }}>
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                justifyContent: 'flex-end',
              }}>
              <Text
                style={{
                  fontWeight: 'bold',
                  color: 'white',
                  textAlign: 'center',
                  fontSize:
                    DeviceInfo.getDeviceType() === 'Tablet'
                      ? 15
                      : Platform.OS === 'ios'
                      ? 11
                      : 11,
                  fontFamily: 'Dosis-Bold',
                }}>
                {month}
              </Text>
            </View>
            {/* <View>
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "white",
                      fontSize: Platform.OS === "ios" ? 11 : 11,
                       fontFamily: "Dosis-Bold"
                    }}
                  >
                    {formatDate(item.startDate)}
                  </Text>
                </View> */}
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginRight: 10,
              marginLeft: 10,
            }}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              {item?.TeamB ? (
                <View>
                  <Image
                    // source={teamLogos[item.teamB]}
                    source={{
                      uri: `file://${
                        RNFS.DocumentDirectoryPath
                      }/100x100/${item?.TeamB?.replace(/\s+/g, '')}.png`,
                    }}
                    style={{
                      width: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                      height: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                    }}
                  />
                  <Text
                    style={{
                      textAlign: 'center',
                      marginTop: 4,
                      fontSize: Platform.OS === 'ios' ? 20 : 17,
                      color: 'white',
                      // fontFamily: "Dosis-Bold",
                    }}>
                    {item.TeamBScore}
                  </Text>
                </View>
              ) : (
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <View>
                    <Text>{item.TeamB}</Text>
                    <Text
                      style={{
                        textAlign: 'center',
                        marginTop: 4,
                        fontSize: Platform.OS === 'ios' ? 20 : 17,
                        color: 'white',
                        // fontFamily: "Dosis-Bold",
                      }}>
                      {item.TeamBScore}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <View
              style={{
                width: Platform.OS === 'ios' ? 37 : 37,
                height: Platform.OS === 'ios' ? 37 : 37,
                // backgroundColor: "white",
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: 'rgba(76, 0, 196, 0.6)',
              }}>
              <Text
                style={{
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 14 : 12,
                  marginHorizontal: 10,
                  fontStyle: 'italic',
                  fontFamily: 'Dosis-SemiBold',
                }}>
                vs
              </Text>
            </View>

            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              {item?.TeamA ? (
                <View>
                  <Image
                    // source={teamLogos[item.teamA]}
                    source={{
                      uri: `file://${
                        RNFS.DocumentDirectoryPath
                      }/100x100/${item?.TeamA?.replace(/\s+/g, '')}.png`,
                    }}
                    style={{
                      width: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                      height: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                    }}
                  />
                  <Text
                    style={{
                      textAlign: 'center',
                      marginTop: 4,
                      fontSize: Platform.OS === 'ios' ? 20 : 17,
                      color: 'white',
                      // fontFamily: "Dosis-Bold",
                    }}>
                    {item.TeamAScore}
                  </Text>
                </View>
              ) : (
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <View>
                    <Text>{item.TeamA}</Text>
                    <Text
                      style={{
                        textAlign: 'center',
                        marginTop: 4,
                        fontSize: Platform.OS === 'ios' ? 20 : 17,
                        color: 'white',
                        fontFamily: 'Dosis-Bold',
                      }}>
                      {item.TeamAScore}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: 10,
            }}>
            <Text
              style={{
                fontWeight: 'bold',
                color: 'white',
                fontSize:
                  DeviceInfo.getDeviceType() === 'Tablet'
                    ? 15
                    : Platform.OS === 'ios'
                    ? 12
                    : 16,
                textAlign: 'center',
                fontFamily: 'Dosis-Bold',
              }}>
              {item.Winner}
            </Text>
          </View>
          <View style={{flex: 1, maxHeight: 900}}>
            <Tab.Navigator
              screenOptions={{
                tabBarLabelStyle: {fontSize: 14},
                tabBarStyle: {
                  backgroundColor: 'rgba(240, 11, 81, 0.3)',
                  overflow: 'hidden',
                  elevation: 0,
                  marginTop: 20,
                },
                tabBarIndicatorStyle: {
                  backgroundColor: '#DE3163',
                },
              }}>
              <Tab.Screen
                name="TeamAMonthWise"
                component={TeamAMonthWise}
                initialParams={{items: item, year: year, month: monthData,brandSelect: brandSelect}}
                options={{
                  tabBarLabel: `${item.TeamB}`,
                  tabBarLabelStyle: {
                    color: 'white',
                    fontSize: Platform.OS === 'ios' ? 15 : 13,
                    // fontFamily: "Dosis-Bold",
                  },
                }}
              />
              <Tab.Screen
                name="TeamBMonthWise"
                component={TeamBMonthWise}
                initialParams={{items: item, year: year, month: monthData,brandSelect: brandSelect}}
                options={{
                  tabBarLabel: `${item.TeamA}`,
                  tabBarLabelStyle: {
                    color: 'white',
                    fontSize: Platform.OS === 'ios' ? 15 : 13,
                    // fontFamily: "Dosis-Bold",
                  },
                }}
              />
            </Tab.Navigator>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? hp('5%') : hp('2%'),
    marginBottom: Platform.OS === 'ios' ? hp('4%') : hp('2%'),
    // paddingHorizontal: wp("4%"),
    alignSelf: 'center',
    backgroundColor: 'rgba(76, 0, 196, 0.5)',
    // width: Platform.OS === "ios" ? 370 : 370,
    width: '95%',
    // height: "95%",
    // maxHeight: Platform.OS === "ios" ? 760 : 900,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
