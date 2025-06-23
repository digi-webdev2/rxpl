import {
  View,
  Text,
  SafeAreaView,
  ImageBackground,
  StyleSheet,
  Platform,
  Image,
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
import TeamAUpcoming from '../Teams/TeamAUpcoming';
import TeamBUpcoming from '../Teams/TeamBUpcoming';
// import * as Notifications from "expo-notifications";
import * as RNFS from 'react-native-fs';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DeviceInfo from 'react-native-device-info';

const Tab = createMaterialTopTabNavigator();

const previousSixesMap = {};

export default function UpcomingData({route, navigation}) {
  const {item, index} = route.params;
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({});

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  const todayDate = dayjs().format('DD-MM-YYYY');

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const playersArray = item.roomPlayers;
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
    // await Notifications.scheduleNotificationAsync({
    //   content: {
    //     title: "Hit Sixes! 🎉",
    //     body: `${username} has now hit ${sixes} sixes Congratulations!`,
    //     data: { username, sixes },
    //   },
    //   trigger: { seconds: 1 },
    // });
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

  const teamAPlayers = players.filter(player => player.TEAMNAME === item.teamB);
  const teamBPlayers = players.filter(player => player.TEAMNAME === item.teamA);

  const getTodayScore = matchScores => {
    if (!matchScores || matchScores.length === 0) {
      return {score: '0', fours: '0', sixes: '0'};
    }

    const todayMatch = matchScores.find(match => match.MatchDate < todayDate);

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
              <Text style={{ fontWeight: "bold", color: "yellow", fontSize: 16 }}>
                {formatDate(item.startDate)}
              </Text>
            </View> */}
          <TouchableOpacity
            onPress={() => {
              if (navigation.getParent()?.canGoBack()) {
                navigation.getParent().goBack();
              } else {
                navigation.navigate('Home');
              }
            }}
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
                justifyContent: 'space-between',
              }}>
              <Text
                style={{
                  fontWeight: 'bold',
                  color: 'white',
                  textAlign: 'left',
                  fontSize:
                    DeviceInfo.getDeviceType() === 'Tablet'
                      ? 15
                      : Platform.OS === 'ios'
                      ? 11
                      : 11,
                  fontFamily: 'Dosis-Bold',
                }}>
                {formatDate(item.startDate)}
              </Text>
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
                  fontFamily: 'Dosis-SemiBold',
                }}>
                Match {index}
              </Text>
              <Text
                style={{
                  fontWeight: 'bold',
                  color: 'white',
                  textAlign: 'left',
                  fontSize:
                    DeviceInfo.getDeviceType() === 'Tablet'
                      ? 15
                      : Platform.OS === 'ios'
                      ? 11
                      : 11,
                  fontFamily: 'Dosis-Bold',
                }}>
                {formatDate(item.endDate)}
              </Text>
            </View>
            {/* <View>
                <Text
                  style={{
                    fontWeight: "bold",
                    color: "white",
                    fontSize: Platform.OS === "ios" ? 11 : 11,
                    fontFamily: "Dosis-Bold",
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
              {item?.teamB ? (
                <View>
                  <Image
                    // source={teamLogos[item.teamA]}
                    source={{
                      uri: `file://${
                        RNFS.DocumentDirectoryPath
                      }/100x100/${item?.teamB?.replace(/\s+/g, '')}.png`,
                    }}
                    style={{
                      width: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                      height: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                    }}
                  />
                  {/* <Text style={{textAlign: "center",marginTop:4,fontSize: Platform.OS === 'ios' ? 20 : 17,color: 'white'}}>{totalScoreA}</Text> */}
                </View>
              ) : (
                <Text>{item.teamB}</Text>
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
                  marginHorizontal: 10,
                  fontStyle: 'italic',
                  fontFamily: 'Dosis-SemiBold',
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 14 : 12,
                }}>
                vs
              </Text>
            </View>

            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              {item?.teamA ? (
                <View>
                  <Image
                    // source={teamLogos[item.teamB]}
                    source={{
                      uri: `file://${
                        RNFS.DocumentDirectoryPath
                      }/100x100/${item?.teamA?.replace(/\s+/g, '')}.png`,
                    }}
                    style={{
                      width: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                      height: DeviceInfo.getDeviceType() === 'Tablet' ? 80 : 60,
                    }}
                  />
                  {/* <Text style={{textAlign: "center",marginTop:4,fontSize: Platform.OS === 'ios' ? 20 : 17,color: 'white'}}>{totalScoreB}</Text> */}
                </View>
              ) : (
                <Text>{item?.teamA}</Text>
              )}
            </View>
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
                name="TeamAUpcoming"
                component={TeamAUpcoming}
                initialParams={{players: item.roomPlayersA, items: item}}
                options={{
                  tabBarLabel: `${item.teamA}`,
                  tabBarLabelStyle: {
                    color: 'white',
                    fontSize: Platform.OS === 'ios' ? 15 : 12,
                  },
                }}
              />
              <Tab.Screen
                name="TeamBUpcoming"
                component={TeamBUpcoming}
                initialParams={{players: item.roomPlayersB, items: item}}
                options={{
                  tabBarLabel: `${item.teamB}`,
                  tabBarLabelStyle: {
                    color: 'white',
                    fontSize: Platform.OS === 'ios' ? 15 : 12,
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
});
