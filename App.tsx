import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React, {useEffect, useRef, useState} from 'react';
import type {PropsWithChildren} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  TextInput,
  AppState,
  Platform,
  PermissionsAndroid,
  LogBox,
} from 'react-native';

import {Colors} from 'react-native/Libraries/NewAppScreen';
import Login from './components/Login';
import {NavigationContainer} from '@react-navigation/native';
import HomePage from './components/HomePage';
import ProfilePage from './components/profile/ProfilePage';
import LiveMatch from './components/LiveScreens/LiveMatch';
import UpcomingMatch from './components/UpcomingScreens/UpcomingMatch';
import PreviousMatch from './components/PreviousScreens/PreviousMatch';
import UploadPrescription from './components/UploadPrescription/UploadPrescription';
import Setting from './components/SupportTabs/Setting';
import RankMr from './components/RankMr';
import RankingPage from './components/RankingPage';
import RankTeam from './components/RankTeam';
import CreateChallenge from './components/CreateChallenges/CreateChallenge';
import CreateRoom from './components/CreateChallenges/CreateRoom';
import ChallengeRoom from './components/CreateChallenges/ChallengeRoom';
import AcceptChallenge from './components/CreateChallenges/AcceptChallenge';
import Notification from './components/Notification';
import PlayersCompare from './components/PlayersCompare';
import PreviewMatchData from './components/LiveScreens/PreviewMatchData';
import TeamA from './components/Teams/TeamA';
import TeamB from './components/Teams/TeamB';
import OldMatchData from './components/PreviousScreens/OldMatchData';
import TeamAPreviousMatch from './components/Teams/TeamAPreviousMatch';
import TeamBPreviousMatch from './components/Teams/TeamBPreviousMatch';
import UpcomingData from './components/UpcomingScreens/UpcomingData';
import TeamAUpcoming from './components/Teams/TeamAUpcoming';
import TeamBUpcoming from './components/Teams/TeamBUpcoming';
import SplashPage from './components/SplashScreen';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SupportReplay from './components/SupportTabs/SupportReplay';
import SupportTabs from './components/SupportTabs/SupportTabs';
import notifee, {AndroidImportance, EventType} from '@notifee/react-native';
import io from 'socket.io-client';
import messaging, {onTokenRefresh} from '@react-native-firebase/messaging';
import {
  checkNotifications,
  requestNotifications,
} from 'react-native-permissions';
import firebase from '@react-native-firebase/app';
import firestore, {FieldValue} from '@react-native-firebase/firestore';
import firebaseConfig from './firebaseConfig.json';
import Approval from './components/Approval';
import {
  createTable,
  saveScreenTime,
  updateEndTime,
  getScreenTime,
  deleteDatabase,
  syncOldDataAndDelete,
} from './OfflineDatabase';
import useScreenTimeTracker from './userScreenTimeTracker';
import PlayersCompare1 from './components/PlayersCompare1';
import AssetsDownloadPage from './components/AssetsDownloadPage';
import SplashScreen1 from './components/SplashScreen1';
import ThirdMonthMatches from './components/CompanyMonths/ThirdMonth/ThirdMonthMatches';
import TeamAMonthWise from './components/CompanyMonths/TeamAMonthWise';
import TeamBMonthWise from './components/CompanyMonths/TeamBMonthWise';
import FirstMonthPreview from './components/CompanyMonths/FirstMonthPreview';
import ZonalTopper from './components/ZonalTopper';
import RegionTopper from './components/RegionTopper';

const Stack = createNativeStackNavigator();

function App(): React.JSX.Element {
  const formattedScreenTime = useScreenTimeTracker();
  const [mrId, setMrId] = useState('');
  const [mrName, setMrName] = useState('');
  const [Id, setID] = useState('');
  const [expire, setExpire] = useState(false);

  // useEffect(()=>{
  //   deleteDatabase(data => console.log('Screen Time Data:', data))
  // },[]);

  const checkForExpiry = async () => {
     const expiryDate = new Date('2025-12-30T23:59:59'); // Set your expiry date
    const today = new Date();
     const details = await AsyncStorage.getItem('user-details');
      const userDetails = details ? JSON.parse(details) : null;

    if (today > expiryDate) {
      const details = await AsyncStorage.getItem('user-details');
      const userDetails = details ? JSON.parse(details) : null;
      const detailsParse = JSON.parse(details);
      const companyName = detailsParse?.BusinessUnit
      if(companyName === "NPL"){
        setExpire(true);
        await AsyncStorage.setItem('AppExpiryes', 'true');
        await AsyncStorage.removeItem("user-details");
      }
    } else {
      await AsyncStorage.removeItem('AppExpiryes');
    }
  };

  useEffect(() => {
    const fetchLocalData = async () => {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      setMrId(detailsParse.MRID);
      setMrName(detailsParse.mrName); // Set mrName to state
      setID(detailsParse.ObjmrId);
    };
    checkForExpiry();
    fetchLocalData();
    syncOldDataAndDelete();
  }, []);

  const getCurrentTime = () => {
    const now = new Date();
    return (
      now.getHours().toString().padStart(2, '0') +
      ':' +
      now.getMinutes().toString().padStart(2, '0')
    );
  };

  useEffect(() => {
    createTable(); // Ensure the table is created
    // deleteDatabase(()=>{
    //   console.log("Database Deleted")
    // })

    const today = new Date().toISOString().split('T')[0]; // Get today's date
    // console.log("Saving screen time with:", Id, today, mrId, mrName, formattedScreenTime);

    // saveScreenTime(Id, today, mrId, mrName, formattedScreenTime);

    setTimeout(() => {
      getScreenTime(data => console.log('Screen Time Data:', data));
    }, 1000); // Delay execution slightly to allow saving
  }, []);

  const isDarkMode = useColorScheme() === 'dark';

  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  Text.defaultProps = Text.defaultProps || {};
  TextInput.defaultProps = Text.defaultProps || {};
  Text.defaultProps.allowFontScaling = false;
  TextInput.defaultProps.allowFontScaling = false;
  LogBox.ignoreAllLogs(true);

  // async function requestNotificationPermission() {
  //   if (Platform.OS === 'android') {
  //     const granted = await PermissionsAndroid.request(
  //       PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
  //     );

  //     if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //       console.log('Notification permission granted');
  //     } else {
  //       console.log('Notification permission denied');
  //     }
  //   }
  // }
  // requestNotificationPermission();

  // const getDeviceToken = async () => {
  //   try {
  //     // Request user permission
  //     const authStatus = await messaging().requestPermission();
  //     const isAuthorized =
  //       authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
  //       authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  //     if (isAuthorized) {
  //       // Get the device token
  //       const deviceToken = await messaging().getToken();

  //       // Save token to AsyncStorage or send it to your backend
  //       await AsyncStorage.setItem('deviceToken', deviceToken);
  //       console.log('Device token:', deviceToken);

  //       // You can also send the token to your server here
  //       return deviceToken;
  //     } else {
  //       console.log('Notification permission denied');
  //     }
  //   } catch (error) {
  //     console.error('Error getting device token:', error);
  //   }
  // };
  // getDeviceToken()

  async function requestNotificationPermission() {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        // For API 33+ (Android 13 and above) - Request POST_NOTIFICATIONS permission
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission granted for Android 13+');
        } else {
          console.log('Notification permission denied for Android 13+');
          Alert.alert(
            'Permission Required',
            'Please enable notifications from settings to receive updates.',
            [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Open Settings', onPress: () => Linking.openSettings()},
            ],
          );
        }
      } else {
        // For API levels below 33 (Android 12 and below) - Notifications are granted by default
        console.log(
          'Notification permission granted by default for Android versions below 33',
        );
      }
    } else {
      // For iOS devices
      const {status} = await checkNotifications();
      if (status === 'granted') {
        console.log('Notification permission granted for iOS');
      } else {
        const {status: newStatus} = await requestNotifications([
          'alert',
          'sound',
        ]);
        if (newStatus === 'granted') {
          console.log('Notification permission granted for iOS after request');
        } else {
          console.log('Notification permission denied for iOS');
          Alert.alert(
            'Permission Required',
            'Please enable notifications from settings to receive updates.',
            [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Open Settings', onPress: () => Linking.openSettings()},
            ],
          );
        }
      }
    }
  }
  requestNotificationPermission();

  useEffect(() => {
    const getDeviceToken = async () => {
      try {
        let app;
        if (!firebase.apps.length) {
          app = firebase.initializeApp(firebaseConfig);
          console.log('Firebase initialized successfully');
        } else {
          app = firebase.app(); // Get the existing app
          console.log('Firebase is already initialized');
        }
        // Request user permission for notifications
        const authStatus = await messaging().requestPermission();

        const isAuthorized =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (isAuthorized) {
          // Get the device token
          const details = await AsyncStorage.getItem('user-details');
          const deviceToken = await messaging().getToken();
          console.log('deviceToken', deviceToken);
          const detailsParse = JSON.parse(details);
          const userId = detailsParse.MRID; // Correctly extract userId (MRID)

          if (!userId) {
            console.log('No user ID (MRID) found in details.');
            return;
          }

          const userRef = firestore().collection('users').doc(userId);
          const userDoc = await userRef.get();

          if (!userDoc.exists) {
            // console.log('User document does not exist, creating it.');
            await userRef.set({deviceTokens: [deviceToken]});
          } else {
            await userRef.update({
              deviceTokens: FieldValue.arrayUnion(deviceToken),
            });
          }

          messaging().onTokenRefresh(fcmToken => {
            console.log('New token refresh', fcmToken);
          });

          // Optionally, you can send the token to your backend here
          return deviceToken;
        } else {
          console.log('Notification permission denied');
        }
      } catch (error) {
        // console.error('Error getting device token:', error);
      }
    };

    getDeviceToken();
  }, []);

  useEffect(() => {
    // const fetchData = async () => {
    //   try {
    //     const details = await AsyncStorage.getItem('user-details');
    //     const detailsParse = JSON.parse(details);
    //     const mrId = detailsParse.ObjmrId; // Player ID

    //     const response = await axios.get(
    //       `https://dev.admin.rxpl.digilateral.com/api/MatchDataFetch/${mrId}`,
    //     );

    //     const today = new Date();
    //     const formattedToday = today
    //       .toLocaleDateString('en-GB')
    //       .replace(/\//g, '-');

    //     const filteredData = response.data.filter(
    //       item =>
    //         item.startDate === formattedToday &&
    //         item.roomPlayers.includes(mrId),
    //     );

    //     const filteredData1 = response.data.filter(item => {
    //       const todayDate = parseDate(formattedToday);
    //       const startDate = parseDate(item.startDate);
    //       const isOneDayAfter =
    //         startDate.getTime() === todayDate.getTime() + 24 * 60 * 60 * 1000;

    //       return isOneDayAfter && item.roomPlayers.includes(mrId);
    //     });

    //     // Handle notifications for today's matches
    //     if (filteredData.length > 0) {
    //       console.log('fitlerdata');

    //       async function onDisplayNotification(remoteMessage) {
    //         const notificationType =
    //           remoteMessage?.data?.type || remoteMessage?.notification?.type;
    //         const messageId =
    //           remoteMessage?.data?.messageId ||
    //           remoteMessage?.notification?.messageId; // Get the messageId
    //         if (notificationType !== 'MatchAlertToday') {
    //           console.log(
    //             "Notification type does not match 'MatchAlertToday'.",
    //           );
    //           return;
    //         }

    //         if (notificationType === 'MatchAlertToday') {
    //           await notifee.requestPermission();

    //           const channelId = await notifee.createChannel({
    //             id: 'default',
    //             name: 'Default Channel',
    //             importance: AndroidImportance.HIGH,
    //           });

    //           const existingNotification =
    //             await notifee.getDisplayedNotifications();
    //           const isDuplicate = existingNotification.some(
    //             notification => notification.id === messageId,
    //           );

    //           if (!isDuplicate) {
    //             await notifee.displayNotification({
    //               title:
    //                 remoteMessage?.notification?.title ||
    //                 remoteMessage?.data?.title ||
    //                 'Default Title',
    //               body:
    //                 remoteMessage?.notification?.body ||
    //                 remoteMessage?.data?.body ||
    //                 'Default Body',
    //               id:
    //                 remoteMessage?.notification?.messageId ||
    //                 remoteMessage?.data?.messageId ||
    //                 'Default id',
    //               android: {
    //                 channelId,
    //                 smallIcon: 'loginimg',
    //                 pressAction: {id: 'default'},
    //               },
    //             });
    //           }
    //         }
    //       }

    //       const unsubscribe = messaging().onMessage(async remoteMessage => {
    //         console.log(
    //           'A new FCM message arrived App.tsx!',
    //           JSON.stringify(remoteMessage),
    //         );
    //         onDisplayNotification(remoteMessage);
    //       });
    //       messaging().setBackgroundMessageHandler(async remoteMessage => {
    //         console.log('Message handled in the background!', remoteMessage);
    //         onDisplayNotification(remoteMessage);
    //       });
    //     }

    //     // Handle notifications for tomorrow's matches
    //     if (filteredData1.length > 0) {
    //       console.log('fitlerdata1');

    //       async function onDisplayNotification(remoteMessage) {
    //         const notificationType =
    //           remoteMessage?.data?.type || remoteMessage?.notification?.type;
    //         const messageId =
    //           remoteMessage?.data?.messageId ||
    //           remoteMessage?.notification?.messageId; // Get the messageId
    //         if (notificationType !== 'TomorrowsMatchAlert') {
    //           console.log(
    //             "Notification type does not match 'TomorrowsMatchAlert'.",
    //           );
    //           return;
    //         }

    //         if (notificationType === 'TomorrowsMatchAlert') {
    //           await notifee.requestPermission();

    //           const channelId = await notifee.createChannel({
    //             id: 'default',
    //             name: 'Default Channel',
    //             importance: AndroidImportance.HIGH,
    //           });

    //           const existingNotification =
    //             await notifee.getDisplayedNotifications();
    //           const isDuplicate = existingNotification.some(
    //             notification => notification.id === messageId,
    //           );

    //           if (!isDuplicate) {
    //             await notifee.displayNotification({
    //               title:
    //                 remoteMessage?.notification?.title ||
    //                 remoteMessage?.data?.title ||
    //                 'Default Title',
    //               body:
    //                 remoteMessage?.notification?.body ||
    //                 remoteMessage?.data?.body ||
    //                 'Default Body',
    //               id:
    //                 remoteMessage?.notification?.messageId ||
    //                 remoteMessage?.data?.messageId ||
    //                 'Default id',
    //               android: {
    //                 channelId,
    //                 smallIcon: 'loginimg',
    //                 pressAction: {id: 'default'},
    //               },
    //             });
    //           }
    //         }
    //       }

    //       const unsubscribe = messaging().onMessage(async remoteMessage => {
    //         console.log(
    //           'A new FCM message arrived!',
    //           JSON.stringify(remoteMessage),
    //         );
    //         onDisplayNotification(remoteMessage);
    //       });
    //       messaging().setBackgroundMessageHandler(async remoteMessage => {
    //         console.log('Message handled in the background!', remoteMessage);
    //         onDisplayNotification(remoteMessage);
    //       });
    //     }
    //   } catch (error) {
    //     console.log('Error fetching match data:', error);
    //   }
    // };

    // fetchData();

    const socket = io('https://dev.admin.rxpl.digilateral.com');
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
          updatedData.startDate === formattedToday &&
          updatedData.roomPlayers.incluedes(mrId)
        ) {
          async function onDisplayNotification(remoteMessage) {
            // Check if type is "MatchAlertToday"
            const notificationType =
              remoteMessage?.data?.type || remoteMessage?.notification?.type;
            if (notificationType !== 'MatchAlertToday') {
              console.log(
                "Notification type does not match 'MatchAlertToday'.",
              );
              return;
            }

            // Request permissions (required for iOS)
            await notifee.requestPermission();

            // Create a channel (required for Android)
            const channelId = await notifee.createChannel({
              id: 'default',
              name: 'Default Channel',
              importance: AndroidImportance.HIGH,
            });

            // Display a notification
            await notifee.displayNotification({
              title:
                remoteMessage?.notification?.title ||
                remoteMessage?.data?.title ||
                'Default Title',
              body:
                remoteMessage?.notification?.body ||
                remoteMessage?.data?.body ||
                'Default Body',
              android: {
                channelId,
                smallIcon: 'loginimg', // optional, defaults to 'ic_launcher'.
                pressAction: {
                  id: 'default',
                },
              },
            });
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

        const todayDate = parseDate(formattedToday);
        const startDate = parseDate(updatedData.startDate);
        const isOneDayAfter =
          startDate.getTime() === todayDate.getTime() + 24 * 60 * 60 * 1000;

        if (isOneDayAfter && updatedData.roomPlayers.includes(mrId)) {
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
        }
      } catch (error) {
        console.log('Error in Match_Updated:', error);
      }
    });
  }, []);

  // const handleAppStateChange = async nextAppState => {
  //   if (nextAppState === 'active') {
  //     try {
  //       const details = await AsyncStorage.getItem('user-details');
  //       const detailsParse = JSON.parse(details);
  //       await axios.post(
  //         'https://dev.admin.rxpl.digilateral.com/api/addCountLiveUser',
  //         {
  //           MRID: detailsParse.MRID,
  //           MRName: detailsParse.mrName,
  //           TeamName: detailsParse.TeamName,
  //           userType: detailsParse.userType,
  //           HQ: detailsParse.HQ,
  //           Region: detailsParse.Region,
  //           Zone: detailsParse.Zone,
  //         },
  //       );
  //     } catch (error) {}
  //   } else {
  //     const details = await AsyncStorage.getItem('user-details');
  //     const detailsParse = JSON.parse(details);
  //     if (detailsParse) {
  //       try {
  //         await axios.post(
  //           'https://dev.admin.rxpl.digilateral.com/api/removeCountLiveUser',
  //         );
  //       } catch (error) {}
  //     }
  //   }
  // };

  const handleAppStateChange = async nextAppState => {
    const details = await AsyncStorage.getItem('user-details');
    const detailsParse = JSON.parse(details);
    const today = new Date().toISOString().split('T')[0];

    if (nextAppState === 'active') {
      checkForExpiry();
      setTimeout(() => {
        getScreenTime(data => console.log('📊 Screen Time Data:', data));
      }, 1000);

      saveScreenTime(
        detailsParse.ObjmrId,
        today,
        detailsParse.MRID,
        detailsParse.mrName,
        detailsParse.BusinessUnit,
      ).then(() => {
        console.log('✅ Session started');
      });

      await axios.post('https://dev.admin.rxpl.digilateral.com/api/addCountLiveUser', {
        MRID: detailsParse.MRID,
        MRName: detailsParse.mrName,
        TeamName: detailsParse.TeamName,
        userType: detailsParse.userType,
        HQ: detailsParse.HQ,
        Region: detailsParse.Region,
        Zone: detailsParse.Zone,
      });
    } else {
      if (detailsParse) {
        const endTime = getCurrentTime();
        console.log(
          `🔄 Updating endTime for ${detailsParse.MRID} at ${endTime}`,
        );

        await updateEndTime(detailsParse.MRID, detailsParse.ObjmrId, endTime); // Make sure ObjId is correct

        try {
          await axios.post('https://dev.admin.rxpl.digilateral.com/api/removeCountLiveUser');
        } catch (error) {
          console.error('❌ Error removing live user:', error);
        }
      }
    }
  };

  notifee.onBackgroundEvent(async ({type, detail}) => {
    switch (type) {
      case EventType.PRESS:
        break;
      default:
        console.log('Unhandled background event:', type);
    }
  });

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, []);

  // useEffect(() => {
  //   const socket = io('https://dev.admin.rxpl.digilateral.com');

  //   // Listen for live notifications
  //   socket.on('Notification_Send', newNotification => {
  //     const today = new Date();
  //     const formattedToday = today
  //       .toLocaleDateString('en-GB')
  //       .replace(/\//g, '-');

  //     // Check if the new notification is for today
  //     if (newNotification.DateOfCreation === formattedToday) {
  //       async function onDisplayNotification(remoteMessage) {
  //         // Request permissions (required for iOS)
  //         console.log('Remote Notification', remoteMessage);
  //         await notifee.requestPermission();

  //         // Create a channel (required for Android)
  //         // Create a channel (required for Android)
  //         const channelId = await notifee.createChannel({
  //           id: 'default',
  //           name: 'Default Channel',
  //           importance: AndroidImportance.HIGH,
  //         });
  //         // Display a notification
  //         await notifee.displayNotification({
  //           title:
  //             remoteMessage?.notification?.title ||
  //             remoteMessage?.data?.title ||
  //             'Default Title',
  //           body:
  //             remoteMessage?.notification?.body ||
  //             remoteMessage?.data?.body ||
  //             'Default Body',
  //           android: {
  //             channelId,
  //             smallIcon: 'loginimg', // optional, defaults to 'ic_launcher'.
  //             // pressAction is needed if you want the notification to open the app when pressed
  //             pressAction: {
  //               id: 'default',
  //             },
  //           },
  //         });
  //       }

  //       const unsubscribe = messaging().onMessage(async remoteMessage => {
  //         console.log(
  //           'A new FCM message arrived!',
  //           JSON.stringify(remoteMessage),
  //         );
  //         onDisplayNotification(remoteMessage);
  //       });
  //       messaging().setBackgroundMessageHandler(async remoteMessage => {
  //         console.log('Message handled in the background!', remoteMessage);
  //         onDisplayNotification(remoteMessage);
  //       });

  //       return unsubscribe;
  //     }
  //   });

  //   // Cleanup socket connection
  //   return () => {
  //     socket.off('Notification_Send');
  //   };
  // }, []);

  useEffect(() => {
    const socket = io('https://dev.admin.rxpl.digilateral.com');

    // Listen for live notifications
    socket.on('Notification_Send', async newNotification => {
      const today = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
      const notificationDate = newNotification.DateOfCreation?.replace(
        /\//g,
        '-',
      );

      if (notificationDate === today) {
        console.log('New Notification:', newNotification);

        await notifee.requestPermission(); // Ensure permission is granted

        const channelId = await notifee.createChannel({
          id: 'default',
          name: 'Default Channel',
          importance: AndroidImportance.HIGH,
        });
      }
    });

    // Global FCM Listener (outside socket)
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('FCM Message:', JSON.stringify(remoteMessage));

      await notifee.requestPermission();

      const channelId = await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });

      await notifee.displayNotification({
        title: remoteMessage?.notification?.title || remoteMessage?.data?.title,
        body: remoteMessage?.notification?.body || remoteMessage?.data?.body,
        android: {
          channelId,
          smallIcon: 'ic_launcher', // Ensure this exists
          pressAction: {
            id: 'default',
          },
        },
      });
    });

    // Cleanup
    return () => {
      socket.off('Notification_Send');
      unsubscribe();
    };
  }, []);

  const parseDate = dateStr => {
    const [day, month, year] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day); // Months are 0-indexed in JavaScript Date
  };

  return (
    <NavigationContainer>
      {expire ? (
        <Stack.Navigator initialRouteName="SplashPage">
          <Stack.Screen
            name="SplashPage"
            component={SplashPage}
            options={{headerShown: false}}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator initialRouteName="SplashPage1">
          <Stack.Screen
            name="SplashPage1"
            component={SplashScreen1}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="SplashPage"
            component={SplashPage}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="Login"
            component={Login}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="AssetsDownload"
            component={AssetsDownloadPage}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="Home"
            component={HomePage}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="ProfilePage"
            component={ProfilePage}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="LiveMatch"
            component={LiveMatch}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="UpcomingMatch"
            component={UpcomingMatch}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="PreviousMatch"
            component={PreviousMatch}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="UploadFile"
            component={UploadPrescription}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="MatchPreview"
            component={PreviewMatchData}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamA"
            component={TeamA}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamB"
            component={TeamB}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="OldMatchPreview"
            component={OldMatchData}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamAPreviousMatch"
            component={TeamAPreviousMatch}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamBPreviousMatch"
            component={TeamBPreviousMatch}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="UpcomingMatchDetails"
            component={UpcomingData}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamAUpcoming"
            component={TeamAUpcoming}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamBUpcoming"
            component={TeamBUpcoming}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="Setting"
            component={Setting}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="RankMr"
            component={RankMr}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="RankingPage"
            component={RankingPage}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="RankingTeam"
            component={RankTeam}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="CreateChallenge"
            component={CreateChallenge}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="CreateRoom"
            component={CreateRoom}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="ChallengeRoom"
            component={ChallengeRoom}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="AcceptChallenge"
            component={AcceptChallenge}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="Notification"
            component={Notification}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="PlayersCompare"
            component={PlayersCompare}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="PlayersCompare1"
            component={PlayersCompare1}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="SupportReply"
            component={SupportReplay}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="SupportTabs"
            component={SupportTabs}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="Approval"
            component={Approval}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name="ThirdMonthMatch"
            component={ThirdMonthMatches}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamAMonthWise"
            component={TeamAMonthWise}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="TeamBMonthWise"
            component={TeamBMonthWise}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="MonthWisePreview"
            component={FirstMonthPreview}
            options={{headerShown: false}}
          />
           <Stack.Screen
            name="ZonalTopper"
            component={ZonalTopper}
            options={{headerShown: false}}
          />
           <Stack.Screen
            name="RegionTopper"
            component={RegionTopper}
            options={{headerShown: false}}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default App;
