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
import winingMoment from '../../assets/winingMoment.png';
import TeamAPreviousMatch from '../Teams/TeamAPreviousMatch';
import TeamBPreviousMatch from '../Teams/TeamBPreviousMatch';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const Tab = createMaterialTopTabNavigator();

export default function OldMatchData({route, navigation}) {
  const {item, index} = route.params;
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({});
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  const todayDate = dayjs().format('DD-MM-YYYY');
  const [winByPoints, setWinByPoints] = useState(0);
  const [winTeamName, setWinTeamName] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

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
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
    }, 4500);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const playersArray = item.roomPlayers;
        const playerRequests = playersArray.map((playerId: any) =>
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
      } catch (error) {
        // console.log("Error fetching data:", error);
      }
    };

    fetchData();
    const socket = io(socketUrl);

    socket.on('Scores_Updated', updatedData => {
      // console.log('TeamA', updatedData);

      setPlayers(prevPlayersData =>
        prevPlayersData.map(player =>
          player._id === updatedData._id
            ? {...player, MrScoreEachMatch: updatedData.MrScoreEachMatch}
            : player,
        ),
      );
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const teamAPlayers = players.filter(player => player.TEAMNAME === item.teamB);
  const teamBPlayers = players.filter(player => player.TEAMNAME === item.teamA);

  const getYesterdayMatch = matchScores => {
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
      return match.MatchDate === item.endDate;
    });

    return yesterdayMatch
      ? {
          score: yesterdayMatch.Score,
          fours: yesterdayMatch.TotalFours,
          sixes: yesterdayMatch.TotalSixes,
        }
      : {score: '0', fours: '0', sixes: '0'};
  };

  const sortedAPlayers = teamAPlayers
    .map(player => ({
      ...player,
      ...getYesterdayMatch(player.MrScoreEachMatch), // Include score, fours, and sixes in player data
    }))
    .sort((a, b) => b.score - a.score); // Sort by score in descending order

  const sortedBPlayers = teamBPlayers
    .map(player => ({
      ...player,
      ...getYesterdayMatch(player.MrScoreEachMatch), // Include score, fours, and sixes in player data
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

  useEffect(() => {
    const checkWhoIsWin = () => {
      if (totalScoreA > totalScoreB) {
        setWinByPoints(totalScoreA - totalScoreB);
        setWinTeamName(item.teamB);
      } else if (totalScoreA === totalScoreB) {
        setWinByPoints(0);
        setWinTeamName('Match Draw!');
      } else {
        setWinByPoints(totalScoreB - totalScoreA);
        setWinTeamName(item.teamA);
      }
    };

    checkWhoIsWin();
  }, [totalScoreA, totalScoreB]);

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={styles.container}>
          <TouchableOpacity
           onPress={() => {
            if (navigation.getParent()?.canGoBack()) {
              navigation.getParent().goBack();
            } else {
              navigation.navigate("Home")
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
              {item.teamB ? (
                <View>
                  <Image
                    // source={teamLogos[item.teamB]}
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
                  <Text
                    style={{
                      textAlign: 'center',
                      marginTop: 4,
                      fontSize: Platform.OS === 'ios' ? 20 : 17,
                      color: 'white',
                      // fontFamily: "Dosis-Bold",
                    }}>
                    {totalScoreA}
                  </Text>
                </View>
              ) : (
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <View>
                    <Text>{item.teamB}</Text>
                    <Text
                      style={{
                        textAlign: 'center',
                        marginTop: 4,
                        fontSize: Platform.OS === 'ios' ? 20 : 17,
                        color: 'white',
                        // fontFamily: "Dosis-Bold",
                      }}>
                      {totalScoreA}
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
                  marginHorizontal: 10,
                  fontStyle: 'italic',
                  fontFamily: 'Dosis-SemiBold',
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 14 : 12,
                }}>
                vs
              </Text>
            </View>

            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              {item.teamA ? (
                <View>
                  <Image
                    // source={teamLogos[item.teamA]}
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
                  <Text
                    style={{
                      textAlign: 'center',
                      marginTop: 4,
                      fontSize: Platform.OS === 'ios' ? 20 : 17,
                      color: 'white',
                      // fontFamily: "Dosis-Bold",
                    }}>
                    {totalScoreB}
                  </Text>
                </View>
              ) : (
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <View>
                    <Text>{item.teamA}</Text>
                    <Text
                      style={{
                        textAlign: 'center',
                        marginTop: 4,
                        fontSize: Platform.OS === 'ios' ? 20 : 17,
                        color: 'white',
                        // fontFamily: "Dosis-Bold",
                      }}>
                      {totalScoreB}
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
            {winTeamName === 'Match Draw!' ? (
              ''
            ) : (
              <Image source={winingMoment} style={{width: 30, height: 30}} />
            )}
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
              {winTeamName === 'Match Draw!'
                ? 'Match Drawn'
                : `${winTeamName} Won by ${winByPoints} Runs`}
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
                name="TeamAPreviousMatch"
                component={TeamAPreviousMatch}
                initialParams={{players: item.roomPlayersB, items: item}}
                options={{
                  tabBarLabel: `${item.teamB}`,
                  tabBarLabelStyle: {
                    color: 'white',
                    fontSize:
                      DeviceInfo.getDeviceType() === 'Tablet'
                        ? 17
                        : Platform.OS === 'ios'
                        ? 12
                        : 12,
                    // fontFamily: "Dosis-Bold",
                  },
                }}
              />
              <Tab.Screen
                name="TeamBPreviousMatch"
                component={TeamBPreviousMatch}
                initialParams={{players: item.roomPlayersA, items: item}}
                options={{
                  tabBarLabel: `${item.teamA}`,
                  tabBarLabelStyle: {
                    color: 'white',
                    fontSize:
                      DeviceInfo.getDeviceType() === 'Tablet'
                        ? 17
                        : Platform.OS === 'ios'
                        ? 12
                        : 12,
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
