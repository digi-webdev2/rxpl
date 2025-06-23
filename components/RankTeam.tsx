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
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';
import io from 'socket.io-client';

export default function RankTeam() {
  const [rankData, setRankData] = useState([]);
  const [teamName, setTeamName] = useState(null);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [isClicked, setIsClicked] = useState(false);
  const [isClicked1, setIsClicked1] = useState(false);

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  const [isRefreshEnabled, setIsRefreshEnabled] = useState(true);
  const [imageExists, setImageExists] = useState(false);

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setIsRefreshEnabled(scrollY === 0); // Enable refresh only at the top
  };

  // Responsive dimensions
  const {width} = Dimensions.get('window');
  const columnWidth = width / 6;

  const [checkMatchType, setMatchType] = useState(false);
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;

        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getRestrictedComapanyDetails/${CompanyName}`,
        );
        setText1(response?.data?.data[0]?.UserRestrict[0].Text1);
        setText2(response?.data?.data[0]?.UserRestrict[0].Text2);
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

  const fetchData = async () => {
    try {
      setIsClicked(false);
      setIsClicked1(false);
       const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;

      if(CompanyName === "NPL"){
        const response = await axios.get(
          'https://dev.admin.rxpl.digilateral.com/api/getAllTeamRankNpl',
        );
        if (response.data.success) {
          setRankData(response.data.data);
        }
      }
      else{
        const response = await axios.get(
          'https://dev.admin.rxpl.digilateral.com/api/getAllTeamRank',
        );
        if (response.data.success) {
          setRankData(response.data.data);
        }
      }
    } catch (error) {
      console.log(error);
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
  }, []);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (details) {
          const detailsParse = JSON.parse(details);
          setTeamName(detailsParse.TeamName); // Set mrName to state
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchUserDetails();
  }, []);

  const viewTeamLogo = async (TeamName: any) => {
    const folder200x200 = `${RNFS.DocumentDirectoryPath}/200x200`;
    const filePath = `${folder200x200}/${TeamName.replace(/\s+/g, '')}.png`;

    try {
      const fileExists = await RNFS.exists(filePath);
      if (fileExists) {
        setImageUrl(filePath);
        setModalVisible(true);
      } else {
        console.log('Image file not found at path:', filePath);
      }
    } catch (error) {
      console.error('Error checking file existence:', error);
    }
  };

  const handleGetOdiMatch = async () => {
    try {
      setIsClicked(true);
      setIsClicked1(false);
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;

      if(CompanyName === "NPL"){
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllOdiMatchDataTeamWiseNpl`,
        );
        setRankData(response.data.data);
      }
      else{
       const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllOdiMatchDataTeamWise`,
        );
        setRankData(response.data.data);  
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleGetTournamentMatch = async () => {
    try {
      setIsClicked(false);
      setIsClicked1(true);
       const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
      if(CompanyName === "NPL"){
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllTournamentMatchDataTeamWiseNpl`,
        );
        setRankData(response.data.data);
      }
      else{
         const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllTournamentMatchDataTeamWise`,
        );
        setRankData(response.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const renderItem = ({item, index}) => {
    const backgroundColor =
      item.TeamName === teamName || item.TEAMNAME === teamName ? '#c11c84' : 'rgba(236, 240, 241,0.6)';

    const color =
      item.TeamName === teamName || item?.MrName === teamName || item.TEAMNAME === teamName || item.USERNAME === teamName
        ? 'white'
        : 'black';

    const checkImageExists = async () => {
      const teamName = item?.TeamName?.replace(/\s+/g, '') || item?.TEAMNAME?.replace(/\s+/g, '') || '';
      const folder100x100 = `${RNFS.DocumentDirectoryPath}/100x100`;
      const filePath = `${folder100x100}/${teamName}.png`;

      try {
        const exists = await RNFS.exists(filePath);
        setImageExists(true);
      } catch (error) {
        setImageExists(false);
        console.error('Error checking file:', error);
      }
    };

    checkImageExists(); // Call function inside renderItem

    return (
      <View style={[styles.row, {backgroundColor}]}>
        <Text
          style={[
            styles.cell,
            {
              width: wp('8%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {index + 1}
        </Text>
        {/* <Text
            style={[
              styles.cell,
              {
                width: wp("40%"),
                textAlign: "center",
                fontFamily: "Dosis-SemiBold",
                fontWeight: 500,
              //   textTransform: "capitalize",
                color,
              },
            ]}
          >
            {item.TeamName}
          </Text> */}
        <TouchableOpacity
          style={{flexDirection: 'row', alignItems: 'center'}}
          onPress={() => viewTeamLogo(item.TeamName || item.TEAMNAME)}>
          {
            // item.TeamName in teamLogos ? (
            imageExists ? (
              <View style={{width: wp('40%'), alignItems: 'center'}}>
                <Image
                  // source={teamLogos[item.TeamName || item?.TeamName]}
                  source={{
                    uri: `file://${
                      RNFS.DocumentDirectoryPath
                    }/100x100/${item?.TeamName?.replace(/\s+/g, '') || item?.TEAMNAME?.replace(/\s+/g, '')}.png`,
                  }}
                  style={{width: 50, height: 50}}
                />
              </View>
            ) : (
              <Text
                style={[
                  styles.cell,
                  {
                    width: wp('40%'),
                    textAlign: 'center',
                    fontFamily: 'Dosis-SemiBold',
                    fontWeight: 400,
                    //   textTransform: "capitalize",
                    color,
                  },
                ]}>
                {item?.TeamName || item?.TEMANAME}
              </Text>
            )
          }
        </TouchableOpacity>
        <Text
          style={[
            styles.cell,
            {
              width: wp('15%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {item?.MatchesCount || item?.Matches || item?.TotalMatches}
        </Text>
        <Text
          style={[
            styles.cell,
            {
              width: wp('40%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {item.teamScore || item?.Runs || item?.TotalScore}
        </Text>
      </View>
    );
  };

  return (
    <View style={{flex: 1}}>
      <ImageBackground
        source={require('../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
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
              showsVerticalScrollIndicator={false}
            > */}
          {/* <View
                  style={{
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      padding: 4,
                      textAlign: "center",
                      fontFamily: "Dosis-Bold",
                      fontSize: Platform.OS === "ios" ? 25 : 25,
                      fontWeight: 500,
                      color: "yellow",
                      textShadowColor: "black",
                      textShadowRadius: 3,
                    }}
                  >
                    World Ranking
                  </Text>
                </View> */}
          {/* <ScrollView
            scrollEventThrottle={16}
            style={styles.container1}
            onScroll={handleScroll}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                enabled={isRefreshEnabled}
              />
            }
            // automaticallyAdjustKeyboardInsets={true}
            // contentContainerStyle={{flexGrow: 1}}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}> */}

          <ScrollView
            scrollEventThrottle={16}
            // style={styles.container1}
            // onScroll={handleScroll}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                enabled={isRefreshEnabled}
              />
            }
            // automaticallyAdjustKeyboardInsets={true}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            {checkMatchType ? (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  paddingHorizontal: 8,
                  paddingVertical: 6,
                }}>
                <TouchableOpacity
                  style={{
                    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
                    overflow: 'hidden',
                    width: 80,
                    // borderColor: "gray",
                    // borderWidth: 2,
                    // width: Platform.OS === "ios" ? 50 : 50,
                    opacity: isClicked ? 0.7 : 1,
                    // width: Platform.OS === "ios" ? 50 : 50,
                  }}
                  onPress={handleGetOdiMatch}>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{x: 0, y: 0}} // Starting from the left
                    end={{x: 1, y: 0}} // Ending on the right
                    style={styles.gradient}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: 'bold',
                        // color: "white",
                        color: isClicked ? 'pink' : 'white',
                      }}>
                      {text1}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
                    overflow: 'hidden',
                    width: 90,
                    // borderColor: "gray",
                    // borderWidth: 2,
                    // width: Platform.OS === "ios" ? 50 : 50,
                    opacity: isClicked1 ? 0.7 : 1,
                    // width: Platform.OS === "ios" ? 50 : 50,
                  }}
                  onPress={handleGetTournamentMatch}>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{x: 0, y: 0}} // Starting from the left
                    end={{x: 1, y: 0}} // Ending on the right
                    style={styles.gradient}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: 'bold',
                        color: isClicked1 ? 'pink' : 'white',
                      }}>
                      {text2}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different border radius for iOS and Android
                    overflow: 'hidden',
                    width: 80,
                    // borderColor: "gray",
                    // borderWidth: 2,
                    // width: Platform.OS === "ios" ? 50 : 50,
                    opacity: !isClicked1 && !isClicked ? 0.7 : 1,
                    // width: Platform.OS === "ios" ? 50 : 50,
                  }}
                  onPress={fetchData}>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{x: 0, y: 0}} // Starting from the left
                    end={{x: 1, y: 0}} // Ending on the right
                    style={styles.gradient}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: 'bold',
                        color: !isClicked1 && !isClicked ? 'pink' : 'white',
                      }}>
                      All
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : (
              ''
            )}
            {/* Header */}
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
                Rk
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('40%'),
                    textAlign: 'center',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                TEAMS
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('15%'),
                    textAlign: 'center',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                MATCH
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('40%'),
                    textAlign: 'center',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                POINTS
              </Text>
            </LinearGradient>

            <FlatList
              data={rankData}
              renderItem={renderItem}
              keyExtractor={(item, index) => item._id || index.toString()}
              contentContainerStyle={styles.table}
              initialNumToRender={2}
              maxToRenderPerBatch={2}
              windowSize={2}
              scrollEnabled={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
            />
          </ScrollView>

          {/* Table Data */}
          {/* <SafeAreaView style={{ flex: 1 }}>
                  <ScrollView contentContainerStyle={{ flexGrow: 1 }} nestedScrollEnabled={true} onStartShouldSetResponder={() => true}>
                    <FlatList
                      data={rankData}
                      renderItem={renderItem}
                      keyExtractor={(item, index) => item._id || index.toString()}
                      contentContainerStyle={styles.table}
                      scrollEnabled={false}
                      keyboardShouldPersistTaps="handled"
                      nestedScrollEnabled={true}
                    />
                  </ScrollView>
                </SafeAreaView> */}
          {/* </ScrollView> */}
          {/* </ScrollView> */}
        </SafeAreaView>
      </ImageBackground>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <View
              style={[
                styles.closeButton,
                {
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  gap: 40,
                  alignItems: 'center',
                },
              ]}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="cancel" size={28} color="purple" />
              </TouchableOpacity>
            </View>
            {imageUrl ? (
              <Image
                // source={teamLogos1[imageUrl]}
                source={{uri: `file://${imageUrl}`}}
                style={{width: 200, height: 200}}
              />
            ) : (
              ''
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // marginTop: Platform.OS === "ios" ? hp("5%") : hp("1%"),
    // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
    // // paddingHorizontal: wp("1%"),
    // paddingVertical: Platform.OS === "ios" ? "-20%" : "2%",
    width: '100%', // Set the width to 90% to add equal spacing on both sides
    alignSelf: 'center', // Center the view horizontally
    backgroundColor:
      Platform.OS === 'ios' ? 'rgba(76, 0, 196, 0.5)' : 'rgba(76, 0, 196, 0.5)',
    // borderRadius: 10, // Optional: round corners for a cleaner look
  },
  closeButton: {
    width: '50%', // Full width of the parent container
    // padding: 10,
    // marginTop: 20,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 200,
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
    marginTop: 8,
    // backgroundColor: "rgba(236, 240, 241,0.6)",
  },
  cell: {
    textAlign: 'center',
    padding: 5,
    fontSize:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? 17
        : Platform.OS === 'ios'
        ? 15
        : 12,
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
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Semi-transparent background
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    backgroundColor: 'lightpink',
    // width: 350,
    padding: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  gradient: {
    // paddingVertical: Platform.OS === 'ios' ? 10 : 10, // Adjust padding based on platform
    // paddingHorizontal: Platform.OS === 'ios' ? 30 : 30, // Adjust padding based on platform
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    // borderRadius: Platform.OS === 'ios' ? 10 : 10, // Different radius for gradient on Android
  },
});
