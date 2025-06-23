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

export default function ChallengeRoom() {
  const [roomData, setRoomData] = useState([]);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [managerId, setManagerId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisible1, setModalVisible1] = useState(false);

  const [modalContent, setModalContent] = useState();
  const [modalContent1, setModalContent1] = useState();
  const [modalVisibleSuccess, setModalVisibleSuccess] = useState(false);
  const [modalVisibleFailed, setModalVisibleFailed] = useState(false);

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  const openModal = (item: any) => {
    setModalVisible(true);
    setModalContent(item);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const confirmJoinRoom = () => {
    handleJoinRoom(modalContent); // Call your join room function
    closeModal(); // Close the modal
    // Alert.alert("Room joined successfully");
  };

  const closeModalSucces = () => {
    setModalVisibleSuccess(false);
  };

  const closeModalFailed = () => {
    setModalVisibleFailed(false);
  };

  const openModal1 = (item: any) => {
    setModalVisible1(true);
    setModalContent1(item);
  };

  const closeModal1 = () => {
    setModalVisible1(false);
  };

  const confirmJoinRoom1 = () => {
    handleRejectRoom(modalContent1); // Call your join room function
    closeModal1(); // Close the modal
    // Alert.alert("Challenge Rejected Success");
  };

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (details) {
          const detailsParse = JSON.parse(details);
          setManagerId(detailsParse.ObjmrId); // Set mrName to state
        }
      } catch (error: any) {
        // Alert.alert(error.response.data.message);
        setModalVisibleFailed(true);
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

  const fetchData = async () => {
    try {
      const response = await axios.get(
        'https://dev.admin.rxpl.digilateral.com/api/getAllCreatedRoomDetails',
      );
      if (response.data.success) {
        setRoomData(response.data.rooms);
      }
    } catch (error: any) {
      // Alert.alert(error.response.data.message)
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
    const socket = io(socketUrl);
    // Socket.io connection
    socket.on('roomDetail_Updated', updatedData => {
      // Update roomData state with the new data
      setRoomData(prevData =>
        prevData.map(room => (room.id === updatedData.id ? updatedData : room)),
      );
      fetchData();
    });

    // Cleanup on component unmount
    return () => {
      socket.off('roomDetail_Updated');
      socket.disconnect();
    };
  }, []);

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

  const handleJoinRoom = async (e: any) => {
    try {
      const updateStatus = await axios.put(
        `https://dev.admin.rxpl.digilateral.com/api/updateRoomDetails/${e.roomId}`,
        {
          Status: true,
          managerId: managerId,
        },
      );

      const data = await axios.post(
        `https://dev.admin.rxpl.digilateral.com/api/joinChallengeRoom/${managerId}`,
        {
          roomId: e.roomId,
        },
      );

      // Alert.alert("Room joined successfully");
      setModalVisibleSuccess(true);
      fetchData();
    } catch (error: any) {
      // Alert.alert(error.response.data.message);
      setModalVisibleFailed(true);
    }
  };

  const handleRejectRoom = async (e: any) => {
    try {
      const updateStatus = await axios.put(
        `https://dev.admin.rxpl.digilateral.com/api/updateRoomDetails/${e.roomId}`,
        {
          Status: false,
          managerId: managerId,
        },
      );
      setModalVisibleSuccess(true);
      // Alert.alert(updateStatus.data.message);
      fetchData();
    } catch (error: any) {
      // Alert.alert(error.response.data.message);
      setModalVisibleFailed(true);
    }
  };

  const renderItem = ({item, index}) => {
    return (
      <View
        key={item._id}
        style={[
          styles.row,
          {backgroundColor: 'rgba(236, 240, 241,0.6)', marginTop: 12},
        ]}>
        <Text
          style={[
            styles.cell,
            {
              width: wp('8%'),
              fontFamily: 'Dosis-SemiBold',
              fontWeight: 500,
              fontSize: 9,
            },
          ]}>
          {index < 9 ? `0${index + 1}` : index + 1}
        </Text>
        {/* <Text
            style={[
              styles.cell,
              {
                width: wp("20%"),
                textAlign: "center",
                fontFamily: "Dosis-SemiBold",
                fontWeight: 500,
                textTransform: "uppercase",
              },
            ]}
          >
            {item.TeamName}
          </Text> */}
        {item?.TeamName ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              width: wp('22%'),
            }}>
            <Image
              // source={teamLogos[item.TeamName]}
              source={{
                uri: `file://${
                  RNFS.DocumentDirectoryPath
                }/100x100/${item?.TeamName?.replace(/\s+/g, '')}.png`,
              }}
              style={{width: 40, height: 40}}
            />
          </View>
        ) : (
          ''
        )}
        <Text
          style={[
            styles.cell,
            {
              width: wp('20%'),
              textAlign: 'center',
              fontFamily: 'Dosis-SemiBold',
              fontWeight: 500,
              textTransform: 'uppercase',
              fontSize: 9,
            },
          ]}>
          {formatDate(item?.challengeDate)}-{formatDate(item?.challengeEndDate)}
        </Text>
        <Text
          style={[
            styles.cell,
            {
              width: wp('20%'),
              fontFamily: 'Dosis-SemiBold',
              fontWeight: 500,
              fontSize: 10,
            },
          ]}>
          {item.maxAccepts}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            width: wp('26%'),
            gap: 10,
          }}>
          {managerId === item.creatorId ? (
            <Text
              style={{
                textAlign: 'center',
                fontSize: 10,
                fontFamily: 'Dosis-SemiBold',
                color: 'purple',
              }}>
              Created By You.
            </Text>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.submitBtn]}
                // onPress={() => handleJoinRoom(item)}
                onPress={() => openModal(item)}
                disabled={
                  item.AcceptedManager?.includes(managerId) ||
                  item.RejectedManager?.includes(managerId)
                }>
                <Image
                  source={require('../../assets/Accept-8.png')}
                  style={[
                    (item.RejectedManager?.includes(managerId) ||
                      item.AcceptedManager?.includes(managerId)) && {
                      backgroundColor: 'gray',
                      borderRadius: 10,
                    },
                    {width: 35, height: 35},
                  ]}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn]}
                onPress={() => openModal1(item)}
                // onPress={() => handleRejectRoom(item)}
                disabled={
                  item.RejectedManager?.includes(managerId) ||
                  item.AcceptedManager?.includes(managerId)
                }>
                <Image
                  source={require('../../assets/Reject-8.png')}
                  style={[
                    (item.AcceptedManager?.includes(managerId) ||
                      item.RejectedManager?.includes(managerId)) && {
                      backgroundColor: 'gray',
                      borderRadius: 10,
                    },
                    {width: 35, height: 35},
                  ]}
                />
              </TouchableOpacity>
            </>
          )}
          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={closeModal}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalText}>
                  Are you sure you want to Accept Challenge?
                </Text>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.yesButton]}
                    onPress={confirmJoinRoom}>
                    <Text style={styles.btnText}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.noButton]}
                    onPress={closeModal}>
                    <Text style={styles.btnText}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible1}
            onRequestClose={closeModal1}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalText}>
                  Are you sure you want to Reject Challenge?
                </Text>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.yesButton]}
                    onPress={confirmJoinRoom1}>
                    <Text style={styles.btnText}>Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.noButton]}
                    onPress={closeModal1}>
                    <Text style={styles.btnText}>No</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </View>
    );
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
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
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
                <Text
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
                </Text>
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
                      width: wp('20%'),
                      textAlign: 'center',
                      padding: 5,
                      fontSize: 10,
                      color: 'rgb(255,215,0)',
                    },
                  ]}>
                  MAX-ACPT
                </Text>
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
                  ACTION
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
                        Coming Soon
                      </Text>
                    </View>
                  )}
                </SafeAreaView>
              </SafeAreaView>
            </ScrollView>

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisibleSuccess}
              onRequestClose={closeModalSucces}>
              <View style={styles.modalOverlay1}>
                <View>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{x: 0, y: 0}} // Starting from the left
                    end={{x: 1, y: 0}} // Ending on the right
                    style={styles.modalContent1}>
                    <Text style={styles.modalText1}>Success</Text>
                    <View style={styles.buttonContainer1}>
                      <TouchableOpacity
                        style={[styles.modalButton1]}
                        onPress={closeModalSucces}>
                        <Text style={styles.btnText1}>OK</Text>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              </View>
            </Modal>

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisibleFailed}
              onRequestClose={closeModalFailed}>
              <View style={styles.modalOverlay1}>
                <View>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{x: 0, y: 0}} // Starting from the left
                    end={{x: 1, y: 0}} // Ending on the right
                    style={styles.modalContent1}>
                    <Text style={styles.modalText1}>Something Went Wrong</Text>
                    <View style={styles.buttonContainer1}>
                      <TouchableOpacity
                        style={[styles.modalButton1]}
                        onPress={closeModalFailed}>
                        <Text style={styles.btnText1}>OK</Text>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              </View>
            </Modal>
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
    marginTop: 4,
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
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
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
  },
  yesButton: {
    backgroundColor: 'green',
  },
  noButton: {
    backgroundColor: 'red',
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
    // backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: 310,
    height: 110,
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
    borderRadius: 5,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText1: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});
