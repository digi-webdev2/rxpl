import {
  View,
  Text,
  ScrollView,
  Image,
  FlatList,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';
import LinearGradient from 'react-native-linear-gradient';
// import notifee, {AndroidImportance} from '@notifee/react-native';
import messaging, {onTokenRefresh} from '@react-native-firebase/messaging';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';

export default function UpcomingMatch({navigation}) {
  const [data, setData] = useState([]);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const details = await AsyncStorage.getItem("user-details");
  //       const detailsParse = JSON.parse(details);
  //       const mrId = detailsParse.ObjmrId;
  //       const response = await axios.get(
  //         `https://dev.admin.rxpl.digilateral.com/api/MatchDataFetch/${mrId}`
  //       );

  //       // Get today’s date
  //       const today = new Date();

  //       // Filter data to include only items where startDate is greater than today's date
  //       const filteredData = response.data.filter((item) => {
  //         // Convert item.startDate to a Date object for comparison
  //         const [day, month, year] = item.startDate.split("-");
  //         const startDate = new Date(`${year}-${month}-${day}`); // YYYY-MM-DD format

  //         // Compare startDate with today's date
  //         return startDate > today;
  //       });

  //       // Update state only if there’s matching data
  //       if (filteredData.length > 0) {
  //         setData(filteredData);
  //       } else {
  //         setData([]); // Clear or set to an empty array if no matches
  //       }
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   };

  //   fetchData();
  // }, []);

  const parseDate = dateStr => {
    const [day, month, year] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day); // Months are 0-indexed in JavaScript Date
  };

  useEffect(() => {
    const fetchData = async () => {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const mrId = detailsParse.ObjmrId; // Player ID

      try {
        const response = await axios.get(
          `${socketUrl}/api/MatchDataFetch/${mrId}`,
        );

        // Get today’s date in "dd-MM-yyyy" format
        const today = new Date();
        const formattedToday = today
          .toLocaleDateString('en-GB')
          .replace(/\//g, '-');

        // and roomPlayers array contains mrId
        let isOneDayAfter;
        const filteredData = response.data.filter(item => {
          const itemStartDate = parseDate(item.startDate);
          const todayDate = parseDate(formattedToday);
          isOneDayAfter =
            itemStartDate.getTime() ===
            todayDate.getTime() + 24 * 60 * 60 * 1000;

          return itemStartDate > todayDate; // Excludes today's date and earlier
        });

        // if(isOneDayAfter){
        //   async function onDisplayNotification(remoteMessage) {
        //     const notificationType =
        //       remoteMessage?.data?.type || remoteMessage?.notification?.type;
        //     const messageId = remoteMessage?.data?.messageId || remoteMessage?.notification?.messageId; // Get the messageId
        //     if (notificationType !== "TomorrowsMatchAlert") {
        //       console.log("Notification type does not match 'TomorrowsMatchAlert'.");
        //       return;
        //     }

        //     if(notificationType === "TomorrowsMatchAlert"){
        //     await notifee.requestPermission();

        //     const channelId = await notifee.createChannel({
        //       id: 'default',
        //       name: 'Default Channel',
        //       importance: AndroidImportance.HIGH,
        //     });

        //     const existingNotification = await notifee.getDisplayedNotifications();
        //     const isDuplicate = existingNotification.some(notification => notification.id === messageId);
        //     console.log('filterdData1',isDuplicate)

        //     if(!isDuplicate){
        //     await notifee.displayNotification({
        //       title:
        //         remoteMessage?.notification?.title ||
        //         remoteMessage?.data?.title ||
        //         'Default Title',
        //       body:
        //         remoteMessage?.notification?.body ||
        //         remoteMessage?.data?.body ||
        //         'Default Body',
        //         id: remoteMessage?.notification?.messageId || remoteMessage?.data?.messageId || "Default id",
        //       android: {
        //         channelId,
        //         smallIcon: 'loginimg',
        //         pressAction: { id: 'default' },
        //       },
        //     })};
        //   }}

        //   const unsubscribe = messaging().onMessage(async remoteMessage => {
        //     console.log('A new FCM message arrived!', JSON.stringify(remoteMessage));
        //     onDisplayNotification(remoteMessage);
        //   });
        //   messaging().setBackgroundMessageHandler(async remoteMessage => {
        //     console.log('Message handled in the background!', remoteMessage);
        //     onDisplayNotification(remoteMessage);
        //   });

        //   // return unsubscribe;
        // }
        // Update state only if there’s matching data
        if (filteredData.length > 0) {
          setData(filteredData);
        }
      } catch (error) {
        // console.log("Error", error);
      }
    };

    fetchData();

    // Establish socket connection
    const socket = io(socketUrl);

    // Listen for the "Match_Updated" event
    socket.on('Match_Updated', async updatedData => {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const mrId = detailsParse.ObjmrId; // Player ID
      const today = new Date();
      const formattedToday = today
        .toLocaleDateString('en-GB')
        .replace(/\//g, '-');

      // Check if updatedData matches today's date
      // and roomPlayers array contains mrId
      if (
        updatedData.startDate > formattedToday
        // &&
        // updatedData.roomPlayers.includes(mrId)
      ) {
        setData(prevData => {
          // Add updatedData only if it doesn’t already exist in prevData
          const isMatchExists = prevData.some(
            item => item._id === updatedData._id,
          );
          if (!isMatchExists) {
            return [...prevData, updatedData]; // Append new match
          }
          return prevData; // Return previous data if match exists
        });
        async function onDisplayNotification(remoteMessage) {
          const notificationType =
            remoteMessage?.data?.type || remoteMessage?.notification?.type;
          const messageId =
            remoteMessage?.data?.messageId ||
            remoteMessage?.notification?.messageId; // Get the messageId
          if (notificationType !== 'TomorrowsMatchAlert') {
            console.log(
              "Notification type does not match 'TomorrowsMatchAlert'.",
            );
            return;
          }

          if (notificationType === 'TomorrowsMatchAlert') {
            await notifee.requestPermission();

            const channelId = await notifee.createChannel({
              id: 'default',
              name: 'Default Channel',
              importance: AndroidImportance.HIGH,
            });

            const existingNotification =
              await notifee.getDisplayedNotifications();
            const isDuplicate = existingNotification.some(
              notification => notification.id === messageId,
            );
            console.log('filterdData1', isDuplicate);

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
                id:
                  remoteMessage?.notification?.messageId ||
                  remoteMessage?.data?.messageId ||
                  'Default id',
                android: {
                  channelId,
                  smallIcon: 'loginimg',
                  pressAction: {id: 'default'},
                },
              });
            }
          }
        }

        const unsubscribe = messaging().onMessage(async remoteMessage => {
          console.log(
            'A new FCM message arrived!',
            JSON.stringify(remoteMessage),
          );
          onDisplayNotification(remoteMessage);
        });
        messaging().setBackgroundMessageHandler(async remoteMessage => {
          console.log('Message handled in the background!', remoteMessage);
          onDisplayNotification(remoteMessage);
        });

        // return unsubscribe;
      }
    });

    // Clean up the socket connection when component unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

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


  const ItemSeparator = () => (
    <View
      style={{
        height: 1.3,
        backgroundColor: 'rgba(240, 11, 81, 1)',
      }}
    />
  );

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
      start={{x: 0, y: 0}}
      end={{x: 1, y: 0}}
      style={{flex: 1}}>
      {data.length > 0 ? (
        <FlatList
          data={data}
          keyExtractor={item => item._id}
          renderItem={({item, index}) => (
            <TouchableOpacity
              onPress={() => {
                // Show an alert when the item is pressed
                navigation.navigate('UpcomingMatchDetails', {item, index});
              }}>
              <LinearGradient
                colors={['rgba(76, 0, 196, 0.1)', 'rgba(240, 11, 81, 0.1)']}
                start={{x: 0, y: 0}} // Starting from the left
                end={{x: 1, y: 0}} // Ending on the right
                style={{
                  // flexDirection: "row",
                  // alignItems: "center",
                  justifyContent: 'space-between',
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
                       padding: DeviceInfo.getDeviceType() === 'Tablet' ? 10 : Platform.OS === 'ios' ? 5 : 0
                    }}>
                    <Text
                      style={{
                        fontWeight: 'bold',
                        color: 'white',
                        fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 11 : 11,
                        fontFamily: 'Dosis-SemiBold',
                      }}>
                     {formatDate(item?.startDate)} - {formatDate(item?.endDate)}
                    </Text>
                    <Text
                      style={{
                        fontWeight: 'bold',
                        color: 'white',
                        textAlign: 'center',
                        fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 11 : 11,
                        fontFamily: 'Dosis-SemiBold',
                        marginRight: 24,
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
                      }}>
                      {item?.isTournament === true ? 'Tournament' : 'ODI Match'}
                    </Text>
                  </View>
                  {/* <View>
                      <Text
                        style={{
                          fontWeight: "bold",
                          color: "white",
                          textAlign: "left",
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
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    {item?.teamA ? (
                      <Image
                        // source={teamLogos[item.teamA]}
                        source={{uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${item?.teamA?.replace(/\s+/g, '')}.png`}}
                              style={{ width: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50, height: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50 }}
                      />
                    ) : (
                      <Text
                        style={{
                          fontWeight: 'bold',
                          color: 'white',
                          fontSize: Platform.OS === 'ios' ? 11 : 11,
                          fontFamily: 'Dosis-SemiBold',
                        }}>
                        {item.teamA}
                      </Text>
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

                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    {item?.teamB? (
                      <Image
                        // source={teamLogos[item.teamB]}
                        source={{uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${item?.teamB?.replace(/\s+/g, '')}.png`}}
                        style={{ width: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50, height: DeviceInfo.getDeviceType() === 'Tablet' ? 65 : 50 }}
                        />
                    ) : (
                      <Text
                        style={{
                          fontWeight: 'bold',
                          color: 'white',
                          fontSize: Platform.OS === 'ios' ? 11 : 11,
                          fontFamily: 'Dosis-SemiBold',
                        }}>
                        {item.teamB}
                      </Text>
                    )}
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={ItemSeparator} // Add the separator component here
        />
      ) : (
        <Text
          style={{
            textAlign: 'center',
            fontSize: 15,
            marginTop: 20,
            fontFamily: 'Dosis-SemiBold',
          }}>
          No Upcoming Match.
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