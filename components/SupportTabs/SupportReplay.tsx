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
  Image,
  TouchableWithoutFeedback,
  TouchableOpacity,
  Modal,
  TextInput,
  Linking,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import LinearGradient from 'react-native-linear-gradient';
import AntdesignIcon from 'react-native-vector-icons/AntDesign';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Foundation from 'react-native-vector-icons/Foundation';
import SubmitBtn from '../Form/SubmitBtn';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { io } from 'socket.io-client';
import Entypo from 'react-native-vector-icons/Entypo';
// import {firebase} from '@react-native-firebase/messaging';
import { CommonActions } from '@react-navigation/native';
import { firebase } from '@react-native-firebase/messaging';
import DeviceInfo from 'react-native-device-info';

export default function SupportReplay({ navigation }) {
  const [queryData, setQuerys] = useState([]);
  const [mrName, setMrName] = useState(null);
  const [userType, setUserType] = useState(null);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [Query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [caseNo, setCaseNo] = useState('');
  const [modalVisibleNew, setModalVisibleNew] = useState(false);
  const [modalVisibleDisclamer, setModalVisibleDisclamer] = useState(false);

  const [modalVisible1, setModalVisible1] = useState(false);

  const handleOpenDisclamer = () => {
    setModalVisibleDisclamer(true);
  };

  const handleNavigateToPrivacyPage = async () => {
    await Linking.openURL('https://digilateral.com/privacy-policy/');
  };

  const handleGoToQuery = () => {
    navigation.navigate('Setting');
  };

  const handleLogout = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const mrId = detailsParse.MRID;
      const db = firebase.firestore(); // Assuming you have Firebase configured
      await db.collection('users').doc(mrId).delete();
      await AsyncStorage.clear();
      setModalVisible1(true);
      await axios.post(
        'https://dev.admin.rxpl.digilateral.com/api/removeCountLiveUser',
      );
    } catch (error) {
      console.log(error);
    }

    // Alert.alert('Logout Success');
    // navigation.navigate("SplashPage");
  };

  const handleChangeQuery = (input: any) => {
    setQuery(input);
  };

  const closeModalNew = () => {
    setModalVisible1(false);
    // navigation.dispatch(
    //   CommonActions.reset({
    //     index: 0,
    //     routes: [{ name: 'SplashPage' }], // Only the SplashPage route remains in the stack
    //   }),
    // );
    navigation.navigate("SplashPage")
  };

  const closeModal = () => {
    setModalVisible(false);
    setQuery('');
    setCaseNo('');
  };

  const closeModal1 = () => {
    setModalVisibleNew(false);
  };

  const openModal = (caseNO: any) => {
    setCaseNo(caseNO);
    setModalVisible(true);
  };

  const [isClicked, setIsClicked] = useState(false);
  const [isClicked1, setIsClicked1] = useState(false);

  const [isRefreshEnabled, setIsRefreshEnabled] = useState(true);

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setIsRefreshEnabled(scrollY === 0); // Enable refresh only at the top
  };

  const [activeCaseNo, setActiveCaseNo] = useState(null); // Track currently active caseNo

  const toggleReply = caseNo => {
    setActiveCaseNo(prevCaseNo => (prevCaseNo === caseNo ? null : caseNo)); // Toggle the active caseNo
  };

  // Responsive dimensions
  const { width } = Dimensions.get('window');
  const columnWidth = width / 6;

  const fetchData = async () => {
    try {
      const Id = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(Id);
      const mrId = detailsParse.ObjmrId;
      const response = await axios.get(
        `https://dev.admin.rxpl.digilateral.com/api/getQuery/${mrId}`,
      );
      if (response.data.success) {
        setQuerys(response.data.supportModel.reverse());
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      setSpinner(true);
    }, 0);
    fetchData();
    const socket = io('https://dev.admin.rxpl.digilateral.com');
    socket.on('queryReply_Updated', updatedData => {
      setQuerys(prevData => {
        const isQueryExists = prevData?.some(
          item => item._id === updatedData._id,
        );

        if (isQueryExists) {
          const updatedPrevData = prevData.map(item =>
            item?._id === updatedData?._id
              ? {
                ...item, // Spread existing properties
                caseNo: updatedData?.caseNo || item?.caseNo,
                Query: updatedData?.Query || item?.Query,
                Reply: updatedData?.Reply || item?.Reply,
                MrName: updatedData?.MrName || item?.MrName,
                HQ: updatedData?.HQ || item?.HQ,
                Region: updatedData?.Region || item?.Region,
                Zone: updatedData?.Zone || item?.Zone,
                FlmName: updatedData?.FlmName || item?.FlmName,
                FlmHq: updatedData?.FlmHq || item?.FlmHq,
                SlmName: updatedData?.SlmName || item?.SlmName,
                SlmHq: updatedData?.SlmHq || item?.SlmHq,
                TlmName: updatedData?.TlmName || item?.TlmName,
                TlmHq: updatedData?.TlmHq || item?.TlmHq,
                DateOfCreation:
                  updatedData?.DateOfCreation || item?.DateOfCreation,
              }
              : item,
          );

          // Place the updated query at the beginning (new on top)
          return [...updatedPrevData.slice(1), updatedPrevData[0]];
        } else {
          return [...[updatedData], ...prevData];
        }
      });
    });
    // Clean up the socket connection when the component unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const response = await axios.get(
  //         "https://dev.admin.rxpl.digilateral.com/api/getMrRank"
  //       );
  //       if (response.data.success) {
  //         setQuerys(response.data.data);
  //       }
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   };
  //   fetchData();
  // }, []);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (details) {
          const detailsParse = JSON.parse(details);
          setMrName(detailsParse.mrName); // Set mrName to state
          setUserType(detailsParse.userType); // Set userType to
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchUserDetails();
  }, []);

  const handleSendQuery = async () => {
    try {
      setLoading(true);
      const Id = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(Id);
      const mrName = detailsParse?.mrName;
      if (!caseNo || !Query) {
        setLoading(false);
      }
      const data = await axios.post(
        `https://dev.admin.rxpl.digilateral.com/api/sendQueryMrAgain/${mrName}`,
        {
          PrevCaseNo: caseNo,
          Query: Query,
        },
      );
      setModalVisible(false);
      setLoading(false);
      setQuery('');
      setCaseNo('');
    } catch (error: any) {
      setLoading(false);
      console.log(error.message);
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

  const renderItem = ({ item, index }) => {
    return (
      <View key={item.caseNo}>
        <View
          style={[styles.row, { backgroundColor: 'rgba(236, 240, 241,0.6)' }]}>
          <Text
            style={[
              styles.cell,
              {
                width: wp('18%'),
                // fontFamily: "Dosis-SemiBold",
                fontWeight: 300,
              },
            ]}>
            {item.caseNo}
          </Text>
          <Text
            style={[
              styles.cell,
              {
                width: wp('17%'),
                textAlign: 'left',
                // fontFamily: "Dosis-SemiBold",
                fontWeight: 300,
                textTransform: 'capitalize',
              },
            ]}>
            {formatDate(item?.DateOfCreation)}
          </Text>
          <Text
            style={[
              styles.cell,
              {
                width: wp('52%'),
                // fontFamily: "Dosis-SemiBold",
                fontWeight: 300,
                textAlign: 'left',
              },
            ]}>
            {item?.Query[0]?.length > 25
              ? `${item.Query[0].slice(0, 25)}...`
              : item?.Query[0]}
          </Text>
          <TouchableOpacity
            onPress={() => toggleReply(item.caseNo)}
            style={{ marginRight: 20 }}>
            <AntdesignIcon
              name={
                activeCaseNo === item.caseNo ? 'minuscircleo' : 'pluscircleo'
              }
              size={20}
              color="black"
            />
          </TouchableOpacity>
        </View>
        {activeCaseNo === item.caseNo && (
          <View
            style={[
              {
                backgroundColor: 'rgba(236, 240, 241,0.6)',
                flexDirection: 'column',
                alignItems: 'flex-start',
                borderBottomWidth: 1,
                borderBottomColor: '#ddd',
                marginTop: 8,
              },
            ]}>
            {/* <Text
              style={[
                styles.cell,
                {
                  // width: wp('80%'),
                  marginLeft: 8,
                  marginRight: 15,
                  fontWeight: 500,
                  textAlign: 'left',
                  flexDirection: 'row', // Important for inline styling
                  flexWrap: 'wrap', // Important for text wrapping
                },
              ]}>
              <Text style={[styles.cell, {textAlign:'left', fontWeight: 'bold',fontSize:14}]}>
                Query:{" "}
              </Text>
              <Text>{item?.Query}</Text>
            </Text>
            <Text
              style={[
                styles.cell,
                {
                  // width: wp('80%'),
                  marginLeft: 8,
                  marginRight: 15,
                  fontWeight: 500,
                  textAlign: 'left',
                  flexDirection: 'row', // Important for inline styling
                  flexWrap: 'wrap', // Important for text wrapping
                },
              ]}>
              <Text style={[styles.cell, {textAlign:'left', fontWeight: 'bold',fontSize:14}]}>
                Reply:{" "}
              </Text>
              <Text>{item.Reply || 'No Reply'}</Text>
            </Text> */}
            {item.Query &&
              item.Reply &&
              Array.isArray(item.Query) &&
              Array.isArray(item.Reply) &&
              item.Query.map((query, index) => (
                <React.Fragment key={index}>
                  <Text
                    style={[
                      styles.cell,
                      {
                        marginLeft: 8,
                        marginRight: 15,
                        fontWeight: 300,
                        textAlign: 'left',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.cell,
                        { textAlign: 'left', fontWeight: 'bold', fontSize: 14 },
                      ]}>
                      Query:{' '}
                    </Text>
                    <Text>{query}</Text>
                  </Text>
                  {/* Conditionally render Reply if it exists for this index */}
                  {item.Reply[index] && (
                    <Text
                      style={[
                        styles.cell,
                        {
                          marginLeft: 8,
                          marginRight: 15,
                          fontWeight: 300,
                          textAlign: 'left',
                          flexDirection: 'row',
                          flexWrap: 'wrap',
                        },
                      ]}>
                      <Text
                        style={[
                          styles.cell,
                          { textAlign: 'left', fontWeight: 'bold', fontSize: 14 },
                        ]}>
                        Reply:{' '}
                      </Text>
                      <Text>{item.Reply[index]}</Text>
                    </Text>
                  )}
                </React.Fragment>
              ))}

            {/* <TouchableOpacity
              onPress={() => openModal(item.caseNo)}
              disabled={!(item.Reply.length > 0)}
              style={{
                marginLeft: 10,
              }}>
              <FontAwesome
                name={'pencil-square-o'}
                size={28}
                color={`${item?.Reply.length > 0 ? 'black' : 'gray'}`}
              />
            </TouchableOpacity> */}
            <TouchableOpacity
              onPress={() => openModal(item.caseNo)}
              disabled={
                !item?.Reply ||
                item.Query.some((_, index) => !item.Reply[index])
              }
              style={{ marginLeft: 10 }}>
              <FontAwesome
                name={'pencil-square-o'}
                size={28}
                color={
                  item?.Reply &&
                    item.Query.every((_, index) => !!item.Reply[index])
                    ? 'black'
                    : 'gray'
                }
              />
            </TouchableOpacity>

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisible}
              supportedOrientations={['portrait', 'landscape']}
              onRequestClose={closeModal}>
              <View style={styles.modalOverlay}>
                <View>
                  <LinearGradient
                    colors={['rgb(222, 200, 255)', 'rgb(255, 184, 205)']}
                    start={{ x: 0, y: 0 }} // Starting from the left
                    end={{ x: 1, y: 0 }} // Ending on the right
                    style={styles.modalContent}>
                    <View
                      style={[
                        styles.closeButton,
                        {
                          flexDirection: 'row',
                          justifyContent: 'flex-end',
                          alignItems: 'center',
                          width: 280,
                        },
                      ]}>
                      <TouchableOpacity onPress={closeModal}>
                        <MaterialIcons name="cancel" size={28} color="purple" />
                      </TouchableOpacity>
                    </View>
                    <TextInput
                      style={styles.inputBox}
                      keyboardType="default"
                      multiline
                      autoCorrect={false}
                      placeholder="Your Query*"
                      placeholderTextColor="rgba(76, 0, 196, 1)"
                      value={Query}
                      onChangeText={handleChangeQuery}
                    />
                    <View
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                      <SubmitBtn
                        btnTitle={loading ? 'Wait...' : 'Send'}
                        handleSubmit={handleSendQuery}
                        btnState={loading}
                      />
                    </View>
                  </LinearGradient>
                </View>
              </View>
            </Modal>

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisibleNew}
              supportedOrientations={['portrait', 'landscape']}
              onRequestClose={closeModal1}>
              <View style={styles.modalOverlay}>
                <View>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{ x: 0, y: 0 }} // Starting from the left
                    end={{ x: 1, y: 0 }} // Ending on the right
                    style={styles.modalContent}>
                    <Text style={styles.modalText}>Query Send Success</Text>
                    <View style={styles.buttonContainer}>
                      <TouchableOpacity
                        style={[styles.modalButton]}
                        onPress={closeModal1}>
                        <Text style={styles.btnText}>OK</Text>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              </View>
            </Modal>
          </View>
        )}
      </View>
    );
  };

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

    return `${day}-${monthAbbr}`;
  };

  return (
    <View style={{ flex: 1 }}>
      {/* <TouchableOpacity onPress={() => navigation.goBack()} style={{
        position: "absolute",
        top: 35, // Adjust this value as per your UI (depends on status bar height)
        left: 10,
        zIndex: 10,
        padding: 8,
        borderRadius: 20,
        marginBottom: 30
      }}>
        <AntdesignIcon name="arrowleft" size={34} color="white" />
      </TouchableOpacity> */}
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{ flex: 1 }}
        resizeMode="cover">
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={styles.container}>
          {/* <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                enabled={isRefreshEnabled}
              />
            }
            // automaticallyAdjustKeyboardInsets={true}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}> */}
          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                enabled={isRefreshEnabled}
              />
            }
            // automaticallyAdjustKeyboardInsets={true}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            style={styles.container1}
            onScroll={handleScroll}>
            {userType !== 'Mr' ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'flex-end',
                  alignItems: 'flex-end',
                  width: '90%',
                  padding: 2,
                  marginBottom: -8,
                }}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Approval')}>
                  <Foundation name={'page-edit'} size={28} color={'black'} />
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
              <Text
                style={[
                  styles.cell,
                  styles.headerText,
                  {
                    width: wp('18%'),
                    textAlign: 'center',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                Case No
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('17%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                Date
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('50%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                Query
              </Text>
            </LinearGradient>



            <FlatList
              data={queryData}
              renderItem={renderItem}
              keyExtractor={(item, index) => item._id || index.toString()}
              contentContainerStyle={styles.table}
              scrollEnabled={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
            />

            {/* Table Data */}
            {/* <SafeAreaView style={{flex: 1}}>
                <ScrollView
                  nestedScrollEnabled={true}
                  onStartShouldSetResponder={() => true}>
                  <FlatList
                    data={queryData}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => item._id || index.toString()}
                    contentContainerStyle={styles.table}
                    scrollEnabled={false}
                    keyboardShouldPersistTaps="handled"
                    nestedScrollEnabled={true}
                  />
                </ScrollView>
              </SafeAreaView> */}
          </ScrollView>
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              paddingVertical: 10,
              backgroundColor: 'purple',
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'center',
            }}>
            <TouchableOpacity
              onPress={handleGoToQuery}
              style={{ alignItems: 'center' }}>
              <Image
                source={require('../../assets/query.png')}
                style={{ width: 20, height: 20 }}
              />
              <Text
                style={{
                  color: 'white',
                  marginTop: 1,
                  width: 80,
                  fontSize: 10,
                  textAlign: 'center',
                }}>
                New Query
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleOpenDisclamer}
              style={{ alignItems: 'center' }}>
              <Image
                source={require('../../assets/danger.png')}
                style={{ width: 20, height: 20 }}
              />
              <Text
                style={{
                  color: 'white',
                  marginTop: 1,
                  width: 80,
                  fontSize: 10,
                  textAlign: 'center',
                }}>
                Disclaimer
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleNavigateToPrivacyPage}
              style={{ alignItems: 'center' }}>
              <Image
                source={require('../../assets/privacy-policy.png')}
                style={{ width: 20, height: 20 }}
              />
              <Text
                style={{
                  color: 'white',
                  marginTop: 1,
                  width: 80,
                  fontSize: 10,
                  textAlign: 'center',
                }}>
                Privacy Policy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={{ alignItems: 'center' }}>
              {/* <SimpleLineIcons name="logout" size={30} color="black" /> */}
              <Image
                source={require('../../assets/logout.png')}
                style={{ width: 20, height: 20 }}
              />
              <Text
                style={{
                  color: 'white',
                  marginTop: 1,
                  width: 80,
                  fontSize: 10,
                  textAlign: 'center',
                }}>
                Logout
              </Text>
            </TouchableOpacity>
          </View>

          <Modal
            visible={modalVisibleDisclamer}
            transparent={true}
            animationType="fade"
            supportedOrientations={['portrait', 'landscape']}
            onRequestClose={() => setModalVisibleDisclamer(false)}
            onTouchCancel={() => setModalVisibleDisclamer(false)}>
            {/* <TouchableWithoutFeedback
                                        onPress={() => setModalVisibleDisclamer(false)}
                                      > */}
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 0.4)', 'rgba(240, 11, 81, 0.4)']}
                  start={{ x: 0, y: 0 }} // Starting from the left
                  end={{ x: 1, y: 0 }}
                  style={{ padding: Platform.OS === 'ios' ? 0 : 14, borderRadius: 10 }}>
                  <View style={{ alignItems: 'flex-end' }}>
                    <TouchableOpacity
                      onPress={() => setModalVisibleDisclamer(false)}>
                      <Entypo name="cross" size={25} color="rgba(76,0,126,1)" />
                    </TouchableOpacity>
                  </View>
                  <Text
                    style={{
                      textAlign: 'center',
                      fontFamily: 'Dosis-Bold',
                      fontSize: 25,
                      color: 'purple',
                    }}>
                    Disclaimer
                  </Text>
                  <ScrollView
                    style={{ padding: 4 }}
                    showsVerticalScrollIndicator={false}>
                    <Text
                      style={{
                        // fontFamily: 'times',
                        fontSize: DeviceInfo.getDeviceType() === 'Tablet' ?  15 : 10,
                        color: 'white',
                      }}>
                      © 2024 DIGI-LATERAL Solutions. All rights reserved. The
                      application, RxPL, and all associated names, themes, and
                      elements are designed as a motivational and gamified tool
                      to encourage healthy competition and enhance productivity.
                      {'\n\n'}
                      While RxPL incorporates sports-inspired themes, it does
                      not claim any association with or endorsement by any
                      real-world sports leagues, teams, players, or
                      organizations. All representations within the application
                      are intended for engagement and entertainment purposes
                      only.
                      {'\n\n'}
                      All trademarks, logos, and names of actual teams, leagues,
                      or organizations remain the property of their respective
                      owners. The team names and logos used in RxPL are entirely
                      fictional and created solely for thematic engagement. Any
                      resemblance to existing names, logos, or entities is
                      coincidental and unintentional.
                      {'\n\n'}
                      RxPL awards points based on user inputs and interactions
                      within the application, using a gamified scoring system
                      inspired by sports. This application is designed for
                      internal use within participating organizations and is not
                      intended for public or commercial use.
                      {'\n\n'}
                      If any individual, team, organization, or association has
                      concerns regarding the content or representation within
                      RxPL, they are encouraged to contact us at
                      info@digilateral.com. We will address any legitimate
                      concerns promptly and reasonably.
                      {'\n\n'}
                      Digilateral Solutions has taken reasonable efforts to
                      ensure compliance with applicable laws and regulations. By
                      using RxPL, participants agree to its terms, conditions,
                      and the intended purpose of its gamified design.
                      Digilateral Solutions assumes no liability for any
                      misinterpretation of the content or functionality of RxPL.
                    </Text>
                  </ScrollView>
                </LinearGradient>
              </View>
            </View>
            {/* </TouchableWithoutFeedback> */}
          </Modal>

          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible1}
            supportedOrientations={['portrait', 'landscape']}
            onRequestClose={closeModalNew}>
            <View style={styles.modalOverlay1}>
              <View>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                  start={{ x: 0, y: 0 }} // Starting from the left
                  end={{ x: 1, y: 0 }} // Ending on the right
                  style={styles.modalContent1}>
                  <Text style={styles.modalText1}>Logout Success</Text>
                  <View style={styles.buttonContainer1}>
                    <TouchableOpacity
                      style={[styles.modalButton1]}
                      onPress={closeModalNew}>
                      <Text style={styles.btnText1}>OK</Text>
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </View>
            </View>
          </Modal>
          {/* </ScrollView> */}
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
    height: 'auto',
    paddingBottom: 50,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    marginTop: 4,
    // backgroundColor: "rgba(236, 240, 241,0.6)",
  },
  cell: {
    textAlign: 'center',
    padding: 4,
    fontSize: Platform.OS === 'ios' ? 12 : 12,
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
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    // borderRadius: Platform.OS === "ios" ? 10 : 10, // Different radius for gradient on Android
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  replyCell: {
    flex: 1, // Take up the entire width
    textAlign: 'left',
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
    marginLeft: 10,
    marginRight: 10,
    height: 500,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    borderRadius: 10,
  },
  modalContent: {
    // backgroundColor: "white",
    paddingLeft: Platform.OS === 'ios' ? 0 : 20,
    paddingRight: Platform.OS === 'ios' ? 0 : 20,
    paddingTop: Platform.OS === 'ios' ? 4 : 10,
    borderRadius: 10,
    alignItems: 'center',
    width: 310,
    height: Platform.OS === 'ios' ? 22 * 17 : 22 * 17,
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
    borderRadius: 10,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 12 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
  inputBox: {
    height: Platform.OS === 'ios' ? 22 * 11 : 22 * 11,
    width: Platform.OS === 'ios' ? '90%' : '100%',
    borderRadius: 5,
    borderColor: 'gray',
    borderWidth: 1,
    paddingLeft: wp('2%'),
    textAlign: 'left',
    textAlignVertical: 'top',
    backgroundColor: 'rgba(255,255,255,0.6)',
    fontSize: Platform.OS === 'ios' ? 15 : 17,
  },
  closeButton: {
    width: '50%', // Full width of the parent container
    // padding: 10,
    // marginTop: 20,
    borderRadius: 5,
  },
  modalOverlay1: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    borderRadius: 10,
  },
  modalContent1: {
    padding: Platform.OS === 'ios' ? 8 : 20,
    borderRadius: 10,
    alignItems: 'center',
    width: Platform.OS === 'ios' ? 330 : 310,
    height: Platform.OS === 'ios' ? 110 : 110,
  },
  modalText1: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
    color: 'white',
  },
  buttonContainer1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '30%',
  },
  modalButton1: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginHorizontal: 10,
    backgroundColor: "rgba(240, 11, 81, 0.4)",
    borderWidth: 1,
    borderColor: "pink"
  },
  btnText1: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 12 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});