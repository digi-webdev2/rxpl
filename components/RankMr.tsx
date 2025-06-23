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
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import LinearGradient from 'react-native-linear-gradient';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';
import io from 'socket.io-client';

export default function RankMr() {
  const [rankData, setRankData] = useState([]);
  const [mrName, setMrName] = useState(null);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  const [isClicked, setIsClicked] = useState(false);
  const [isClicked1, setIsClicked1] = useState(false);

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
      const details = await AsyncStorage.getItem('user-details');
      if (!details) throw new Error('No user details found in AsyncStorage');

      const detailsParse = JSON.parse(details);
      setIsClicked(false);
      setIsClicked1(false);
      const response = await axios.get(
        `https://dev.admin.rxpl.digilateral.com/api/getMrRank/${detailsParse.BusinessUnit}`,
      );
      if (response.data.success) {
        setRankData(response.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleGetOdiMatch = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
      setIsClicked(true);
      setIsClicked1(false);

      if (CompanyName === 'NPL') {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllOdiMatchDataNpl`,
        );
        setRankData(response.data.data);
      } else {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllOdiMatchData`,
        );
        setRankData(response.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleGetTournamentMatch = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const CompanyName = detailsParse.BusinessUnit;
      setIsClicked(false);
      setIsClicked1(true);
      if (CompanyName === 'NPL') {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllTournamentMatchDataNpl`,
        );
        setRankData(response.data.data);
      }
      else{
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllTournamentMatchData`,
        );
        setRankData(response.data.data);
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

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const response = await axios.get(
  //         "https://dev.admin.rxpl.digilateral.com/api/getMrRank"
  //       );
  //       if (response.data.success) {
  //         setRankData(response.data.data);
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
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchUserDetails();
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

  const renderItem = ({item, index}) => {
    // const teamLogo = teamLogos[item?.TEAMNAME || item?.TeamName]; // Get the corresponding logo

    const checkImageExists = async () => {
      const teamName = item?.TEAMNAME?.replace(/\s+/g, '') || '';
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

    const backgroundColor =
      item.USERNAME === mrName || item?.MrName === mrName
        ? '#c11c84'
        : 'rgba(236, 240, 241,0.6)';

    const color =
      item.USERNAME === mrName || item?.MrName === mrName ? 'white' : 'black';

    return (
      <View style={[styles.row, {backgroundColor}]}>
        <Text
          style={[
            styles.cell,
            {
              width: wp('10%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
            },
          ]}>
          {index + 1}
        </Text>
        <Text
          style={[
            styles.cell,
            {
              width: wp('35%'),
              textAlign: 'left',
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              textTransform: 'capitalize',
              color,
            },
          ]}>
          {item?.USERNAME || item?.MrName}
        </Text>
        <View
          style={[
            styles.cell,
            {width: wp('12%'), flexDirection: 'row', alignItems: 'center'},
          ]}>
          {imageExists && (
            <Image
              // source={teamLogo}
              source={{
                uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${
                  item?.TEAMNAME?.replace(/\s+/g, '') ||
                  item?.TeamName?.replace(/\s+/g, '')
                }.png`,
              }}
              style={{width: 40, height: 40, marginRight: 8}} // Adjust size and spacing as needed
              resizeMode="contain"
            />
          )}
          {/* <Text
          style={{
            fontFamily: "Dosis-SemiBold",
            fontWeight: "500",
            color: color,
          }}
        >
          {item.TEAMNAME}
        </Text> */}
        </View>
        <Text
          style={[
            styles.cell,
            {
              width: wp('18%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {item?.TotalMatches || item?.Matches}
        </Text>
        <Text
          style={[
            styles.cell,
            {
              width: wp('20%'),
              // fontFamily: "Dosis-SemiBold",
              fontWeight: 400,
              color,
              fontSize: 14,
            },
          ]}>
          {item.TotalScore || item?.Runs}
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

          <ScrollView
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
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            {/* Header */}
            {checkMatchType ? (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '95%',
                  paddingHorizontal: 8,
                  paddingVertical: 6,
                  // marginLeft: 3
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
                    // borderColor: "gray",
                    // borderWidth: 2,
                    width: 90,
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
                    opacity: !isClicked1 && !isClicked ? 0.7 : 1,
                    // borderColor: "gray",
                    // borderWidth: 2,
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
                    width: wp('10%'),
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
                    width: wp('35%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                PLAYERS
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('12%'),
                    textAlign: 'center',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                TEAM
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('18%'),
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
                    width: wp('20%'),
                    textAlign: 'center',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                SCORE
              </Text>
            </LinearGradient>

            <FlatList
              data={rankData}
              renderItem={renderItem}
              keyExtractor={(item, index) => item._id || index.toString()}
              contentContainerStyle={styles.table}
              scrollEnabled={false}
              initialNumToRender={2}
              maxToRenderPerBatch={2}
              windowSize={2}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
            />

            {/* Table Data */}
            {/* <SafeAreaView style={{ flex: 1 }}>
                  <ScrollView nestedScrollEnabled={true} onStartShouldSetResponder={() => true}>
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
          </ScrollView>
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
  gradient: {
    // paddingVertical: Platform.OS === 'ios' ? 10 : 10, // Adjust padding based on platform
    // paddingHorizontal: Platform.OS === 'ios' ? 30 : 30, // Adjust padding based on platform
    height: Platform.OS === 'ios' ? 40 : 40,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    // borderRadius: Platform.OS === "ios" ? 10 : 10, // Different radius for gradient on Android
  },
});
