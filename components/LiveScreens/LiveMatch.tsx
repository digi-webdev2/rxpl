import {
  View,
  Text,
  ScrollView,
  Image,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import notifee, { AndroidImportance } from '@notifee/react-native';
import messaging, { onTokenRefresh } from '@react-native-firebase/messaging';
import {
  checkNotifications,
  requestNotifications,
} from 'react-native-permissions';
import * as RNFS from 'react-native-fs';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import DeviceInfo from 'react-native-device-info';

// Extend Day.js with plugins
dayjs.extend(utc);
dayjs.extend(timezone);

export default function LiveMatch({ navigation }) {
  const [data, setData] = useState([]);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const mrId = detailsParse.ObjmrId; // Player ID

        const response = await axios.get(
          `${socketUrl}/api/MatchDataFetch/${mrId}`,
        );

        const today = new Date();
        const formattedToday = today
          .toLocaleDateString('en-GB')
          .replace(/\//g, '-');

        // const formattedToday = dayjs().format('DD-MM-YYYY');

        // const filteredData = response.data.filter(
        //   item => item.startDate === formattedToday
        //   // && item.roomPlayers.includes(mrId) // Uncomment if required
        // );

        const filteredData = response.data.filter(item => {
          const startDate = item.startDate.split('-').reverse().join('-'); // Convert to "YYYY-MM-DD"
          const endDate = item.endDate.split('-').reverse().join('-'); // Convert to "YYYY-MM-DD"
          const todayFormatted = formattedToday.split('-').reverse().join('-'); // Convert to "YYYY-MM-DD"
        
          // Check if today's date is between startDate and endDate
          return todayFormatted >= startDate && todayFormatted <= endDate;
        });

        const allResults = Array.isArray(response.data.matchResults)
          ? response.data.matchResults.flatMap(match => match.results || [])
          : [];

        const combinedData = [...filteredData.slice().reverse(), ...allResults];

        if (filteredData.length > 0) {
          setData(combinedData);
        }
      } catch (error) {
        console.log('Error fetching match data:', error);
      }
    };

    fetchData();

    const socket = io(socketUrl);

    socket.on('Match_Updated', async updatedData => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const mrId = detailsParse.ObjmrId;

        const today = new Date();
        const formattedToday = today
          .toLocaleDateString('en-GB')
          .replace(/\//g, '-');

        if (
          updatedData.startDate === formattedToday
          || formattedToday >= updatedData.startDate && formattedToday <= updatedData.endDate
          // updatedData.roomPlayers.includes(mrId)
        ) {
          setData(prevData => {
            const isMatchExists = prevData.some(
              item => item._id === updatedData._id,
            );
            if (!isMatchExists) {
              return [...prevData, updatedData];
            }
            return prevData;
          });
          async function onDisplayNotification(remoteMessage) {
            const notificationType =
              remoteMessage?.data?.type || remoteMessage?.notification?.type;
            const messageId = remoteMessage?.data?.messageId || remoteMessage?.notification?.messageId; // Get the messageId
            if (notificationType !== "MatchAlertToday") {
              console.log("Notification type does not match 'MatchAlertToday'.");
              return;
            }

            if (notificationType === "MatchAlertToday") {
              await notifee.requestPermission();

              const channelId = await notifee.createChannel({
                id: 'default',
                name: 'Default Channel',
                importance: AndroidImportance.HIGH,
              });

              const existingNotification = await notifee.getDisplayedNotifications();
              const isDuplicate = existingNotification.some(notification => notification.id === messageId);
              console.log('filterdData', isDuplicate)

              if (!isDuplicate) {
                await notifee.displayNotification({
                  title:
                    remoteMessage?.notification?.title ||
                    remoteMessage?.data?.title ||
                    'Default Title',
                  body:
                    remoteMessage?.notification?.body ||
                    remoteMessage?.data?.body ||
                    'Default Body',
                  id: remoteMessage?.notification?.messageId || remoteMessage?.data?.messageId || "Default id",
                  android: {
                    channelId,
                    smallIcon: 'loginimg',
                    pressAction: { id: 'default' },
                  },
                })
              };
            }
          }

          const unsubscribe = messaging().onMessage(async remoteMessage => {
            console.log('A new FCM message arrived App.tsx!', JSON.stringify(remoteMessage));
            onDisplayNotification(remoteMessage);
          });
          messaging().setBackgroundMessageHandler(async remoteMessage => {
            console.log('Message handled in the background!', remoteMessage);
            onDisplayNotification(remoteMessage);
          });

          // return unsubscribe;
        }

        // if (
        //   updatedData.startDate === formattedToday &&
        //   updatedData.roomPlayers.includes(mrId)
        // ) {
        //   onDisplayNotification();
        // }
      } catch (error) {
        console.log('Error in Match_Updated:', error);
      }
    });

    socket.on('Match_Score_Updated', updatedData => {
      setData(prevData => {
        // Check if the match exists in the current state
        const isMatchExists = prevData.some(
          item => item._id === updatedData._id,
        );

        if (isMatchExists) {
          // Update the existing match
          return prevData.map(item =>
            item._id === updatedData._id
              ? {
                ...item,
                MatchResult: updatedData.MatchResult, // Update the MatchResult
                teamA: updatedData.teamA, // Ensure other fields like teamA and teamB are updated
                teamB: updatedData.teamB,
              }
              : item,
          );
        } else {
          // If match doesn't exist, add it as new
          // console.log("Match does not exist in state. Adding new match.");
          return [...prevData, updatedData];
        }
      });
    });

    // Clean up socket connection and listeners
    return () => {
      socket.off('Match_Updated');
      socket.off('Match_Score_Updated');
      socket.disconnect();
    };
  }, []);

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

  // Define logos for each team

  const ItemSeparator = () => (
    <View
      style={{
        height: 1.3,
        backgroundColor: 'rgba(240, 11, 81, 1)',
      }}
    />
  );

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

    return `${day} ${monthAbbr}`;
  };

  const [checkMatchType, setMatchType] = useState(false);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;

        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getRestrictedComapanyDetails/${CompanyName}`,
        );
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

  return (
    <LinearGradient
      colors={['rgba(76, 0, 196, 0.5)', 'rgba(240, 11, 81, 0.4)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={{ flex: 1 }}>
      {data.length > 0 ? (
        <FlatList
          data={data}
          keyExtractor={item => item._id}
          renderItem={({ item, index }) => {
            const calculatedIndex = data.length - index;
            const teamAScore =
              item.MatchResult && item.MatchResult.length > 0
                ? item.MatchResult[0]?.teamAScore || '0'
                : '0';

            const teamBScore =
              item.MatchResult && item.MatchResult.length > 0
                ? item.MatchResult[0]?.teamBScore || '0'
                : '0';

            return (
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('MatchPreview', { item, index: calculatedIndex });
                }}>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 0.1)', 'rgba(240, 11, 81, 0.1)']}
                  start={{ x: 0, y: 0 }} // Starting from the left
                  end={{ x: 1, y: 0 }} // Ending on the right
                  style={{
                    // flexDirection: "row",
                    // alignItems: "center",
                    justifyContent: 'space-between',
                    // paddingLeft: 22,
                    // paddingRight: 22,
                    padding: Platform.OS === 'ios' ? 0 : 8,
                    //   backgroundColor: "rgba(76, 0, 196, 0.2)",
                  }}>
                  <View
                    style={{
                      marginBottom: 4,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}>
                    <View
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: "center",
                        padding: DeviceInfo.getDeviceType() === 'Tablet' ? 10 :  Platform.OS === 'ios' ? 5 : 0
                      }}>
                      <Text
                        style={{
                          fontWeight: 'bold',
                          color: 'white',
                          textAlign: 'left',
                          fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 11 : 11,
                          fontFamily: 'Dosis-SemiBold',
                        }}>
                        {formatDate(item?.startDate)} - {formatDate(item?.endDate)}
                      </Text>
                      <Text
                        style={{
                          fontWeight: 'bold',
                          color: 'white',
                          textAlign: 'center',
                          fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 11 : 11,
                          fontFamily: 'Dosis-SemiBold',
                          marginRight: checkMatchType ? 24 : 0
                        }}>
                        Match {data.length - index}
                      </Text>
                      <Text
                        style={{
                          fontWeight: 'bold',
                          color: 'white',
                          textAlign: 'left',
                          fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 11 : 11,
                          fontFamily: 'Dosis-SemiBold',
                          display: checkMatchType ? "visible" : "none"
                        }}>
                        {item?.isTournament === true
                          ? 'Tournament'
                          : 'ODI Match'}
                      </Text>
                    </View>
                    {/* <View>
                        <Text
                          style={{
                            fontWeight: "bold",
                            color: "white",
                            fontSize: Platform.OS === "ios" ? 11 : 11,
                            fontFamily: "Dosis-SemiBold",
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
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        alignContent: 'center',
                      }}>
                      {item?.teamA ? (
                        <>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Image
                              // source={teamLogos[item.teamA]}
                              source={{ uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${item?.teamA?.replace(/\s+/g, '')}.png` }}
                              style={{ width: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50, height: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50 }}
                              />
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : 14,
                                marginLeft: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                                width: 40
                              }}>
                              {teamAScore}
                            </Text>
                          </View>
                        </>
                      ) : (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}>
                          <Text
                            style={{
                              fontWeight: 'bold',
                              color: 'white',
                              fontSize: Platform.OS === 'ios' ? 20 : 17,
                              fontFamily: 'Dosis-SemiBold',
                              marginLeft: 10,
                            }}>
                            {item.teamA}
                          </Text>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginLeft: 20,
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize: 18,
                                marginRight: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                              }}>
                              {teamAScore}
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
                          fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : 12,
                          fontFamily: 'Dosis-SemiBold',
                        }}>
                        vs
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        alignContent: 'center',
                      }}>
                      {item?.teamB ? (
                        <>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize:DeviceInfo.getDeviceType() === 'Tablet' ? 15 : 14,
                                marginRight: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                                width: 40
                              }}>
                              {teamBScore}
                            </Text>
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Image
                              // source={teamLogos[item.teamB]}
                              source={{ uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${item?.teamB?.replace(/\s+/g, '')}.png` }}
                              style={{ width: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50, height: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50 }}
                              />
                          </View>
                        </>
                      ) : (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginRight: 20,
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize: 18,
                                marginRight: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                              }}>
                              {teamBScore}
                            </Text>
                          </View>
                          <Text
                            style={{
                              fontWeight: 'bold',
                              color: 'white',
                              fontSize: Platform.OS === 'ios' ? 20 : 17,
                              fontFamily: 'Dosis-SemiBold',
                              marginRight: 10,
                            }}>
                            {item.teamB}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            );
          }}
          ItemSeparatorComponent={ItemSeparator} // Add the separator component here
        />
      ) : (
        <Text
         onPress={()=>Alert.alert("helow")}
          style={{
            textAlign: 'center',
            fontSize: 17,
            marginTop: 20,
            fontFamily: 'Dosis-SemiBold',
          }}>
          No Matches Today.
        </Text>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});