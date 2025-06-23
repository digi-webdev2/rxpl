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
import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';
import Foundation from 'react-native-vector-icons/Foundation';
import LinearGradient from 'react-native-linear-gradient';
import FastImage from 'react-native-fast-image';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';

export default function PreviousMatch({ navigation }) {
  const flatListRef = useRef(null); // Ref for the FlatList
  const [data, setData] = useState([]);
  const [teamAScore, setTeamAScore] = useState('');
  const [teamBScore, setTeamBScore] = useState('');
  const [matchData, setMatchData] = useState([]);
  const [displayedData, setDisplayedData] = useState([]); // Data currently displayed
  const [currentPage, setCurrentPage] = useState(0); // Current page index
  const entriesPerPage = 3; // Number of entries per load
  const [scrollGif, setScrollGif] = useState(false);
  const [gifUri, setGifUri] = useState(null);

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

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
  //       today.setHours(0, 0, 0, 0);

  //       // Filter data to include only items where startDate is greater than today's date
  //       const filteredData = response.data.filter((item) => {
  //         // Convert item.startDate to a Date object for comparison
  //         const [day, month, year] = item.startDate.split("-");
  //         const startDate = new Date(`${year}-${month}-${day}`); // YYYY-MM-DD format
  //         return startDate < today;
  //       });

  //       if (filteredData.length > 0) {
  //         setData(filteredData.slice().reverse());
  //       } else {
  //         setData([]); // Clear or set to an empty array if no matches
  //       }
  //     } catch (error) {
  //       console.log("Error", error);
  //     }
  //   };

  //   fetchData();
  // }, []);

  // useEffect(() => {
  //   const fetchData1 = async () => {
  //     try {
  //       const details = await AsyncStorage.getItem("user-details");
  //       if (!details) throw new Error("No user details found in AsyncStorage");

  //       const detailsParse = JSON.parse(details);
  //       const mrId = detailsParse?.ObjmrId;
  //       if (!mrId) throw new Error("Invalid user details format");

  //       // Fetch initial data
  //       const response = await axios.get(
  //         `${socketUrl}/api/getLastMatchResult/${mrId}`
  //       );
  //       const allResults = response.data.matchResults
  //        setMatchData(allResults)
  //     } catch (error) {
  //       // console.error("Error fetching data:", error.message || error);
  //     }
  //   };

  //   fetchData1();
  // }, []);

  // Define logos for each team
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const details = await AsyncStorage.getItem("user-details");
  //       const detailsParse = JSON.parse(details);
  //       const mrId = detailsParse.ObjmrId;

  //       const response = await axios.get(
  //         `https://dev.admin.rxpl.digilateral.com/api/MatchDataFetch/${mrId}`
  //       );

  //       const today = new Date();
  //       today.setHours(0, 0, 0, 0);

  //       const filteredData = response.data.filter((item) => {
  //         const [day, month, year] = item.startDate.split("-");
  //         const startDate = new Date(`${year}-${month}-${day}`);
  //         return startDate < today;
  //       });

  //       // // Fetch matchData
  //       // const matchResponse = await axios.get(
  //       //   `${socketUrl}/api/getLastMatchResult/${mrId}`
  //       // );

  //       const allResults = Array.isArray(response.data.matchResults)
  //         ? response.data.matchResults.flatMap((match) => match.results || [])
  //         : [];

  //       // Combine filteredData and matchData
  //       const combinedData = [
  //         ...filteredData.slice().reverse(), // Reverse the filtered data
  //         ...allResults, // Include all match results
  //       ];

  //       setData(combinedData); // Update the FlatList data source
  //     } catch (error) {
  //       console.error("Error", error.message || error);
  //     }
  //   };

  //   fetchData();
  //   const socket = io(socketUrl);

  //   socket.on("Match_Updated", async (updatedData) => {
  //     try {
  //       const details = await AsyncStorage.getItem("user-details");
  //       const detailsParse = JSON.parse(details);
  //       const mrId = detailsParse.ObjmrId;

  //       const today = new Date();
  //       const formattedToday = today
  //         .toLocaleDateString("en-GB")
  //         .replace(/\//g, "-");

  //       if (
  //         updatedData.startDate < formattedToday
  //         // && updatedData.roomPlayers.includes(mrId) // Uncomment if required
  //       ) {
  //         setData((prevData) => {
  //           const isMatchExists = prevData.some(
  //             (item) => item._id === updatedData._id
  //           );
  //           if (!isMatchExists) {
  //             return [...prevData, updatedData];
  //           }
  //           return prevData;
  //         });
  //       }
  //     } catch (error) {
  //       console.log("Error in Match_Updated:", error);
  //     }
  //   });

  // }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const mrId = detailsParse.ObjmrId;

        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/MatchDataFetch/${mrId}`,
        );

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const formattedToday = today
          .toLocaleDateString('en-GB')
          .replace(/\//g, '-');

        const filteredData = response.data.filter(item => {
          const [day, month, year] = item.endDate.split('-');
          const startDate = new Date(`${year}-${month}-${day}`);
          // return item.endDate < formattedToday;
          return new Date(item.endDate.split("-").reverse().join("-")) < new Date(formattedToday.split("-").reverse().join("-"));
        });

        const allResults = Array.isArray(response.data.matchResults)
          ? response.data.matchResults.flatMap(match => match.results || [])
          : [];

        const combinedData = [...filteredData.slice().reverse(), ...allResults];

        setData(combinedData);
        setDisplayedData(combinedData.slice(0, entriesPerPage)); // Initially show first 3 entries
      } catch (error) {
        console.error('Error', error.message || error);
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

        if (updatedData.endDate < formattedToday) {
          setData(prevData => {
            const isMatchExists = prevData.some(
              item => item._id === updatedData._id,
            );
            if (!isMatchExists) {
              const newData = [...prevData, updatedData];
              setDisplayedData(
                newData.slice(0, displayedData.length + entriesPerPage),
              ); // Append new entries
              return newData;
            }
            return prevData;
          });
        }
      } catch (error) {
        console.log('Error in Match_Updated:', error);
      }
    });
  }, []);

  useEffect(() => {
    if (scrollGif) {
      const timer = setTimeout(() => {
        setScrollGif(false);
      }, 2000);
      return () => clearTimeout(timer); // Clear the timer on unmount
    }
  }, [scrollGif]);

  // const handleLoadMore = () => {
  //   const nextPage = currentPage + 1;
  //   const endIndex = (nextPage + 1) * entriesPerPage;

  //   if (displayedData.length < data.length) {
  //     setDisplayedData(data.slice(0, endIndex)); // Append next entries
  //     setCurrentPage(nextPage);
  //     setScrollGif(true);
  //   }
  // };

  // const handleLoadMore = () => {
  //   const nextPage = currentPage + 1;
  //   const endIndex = (nextPage + 1) * entriesPerPage;

  //   if (displayedData.length < data.length) {
  //     const newData = data.slice(0, endIndex);
  //     setDisplayedData(newData);
  //     setCurrentPage(nextPage);
  //     // setScrollGif(true);
  //     setTimeout(() => {
  //       const targetIndex = newData.length - 1; // Scroll to the last item in newData
  //       flatListRef.current?.scrollToIndex({
  //         index: targetIndex,
  //         animated: true,
  //       });

  //       // Hide the GIF after scrolling (if necessary)
  //       setScrollGif(false);
  //     }, 2000); // Delay for 2000ms
  //   }
  // };

  const handleLoadMore = () => {
    if (displayedData.length >= data.length) return; // Prevent loading if all data is displayed
  
    const nextPage = currentPage + 1;
    const startIndex = displayedData.length;
    const endIndex = startIndex + 3;
  

    setTimeout(() => {
      const newData = data.slice(startIndex, endIndex);
  
      setDisplayedData(prevData => [...prevData, ...newData]);
      setCurrentPage(nextPage);
    }, 500);
    // Add next 3 items
   
  };

  const handleLoadMore1 = () => {
    if (displayedData.length >= data.length) return; // Prevent loading if all data is displayed
  
    const nextPage = currentPage - 1;
    const startIndex = displayedData.length;
    const endIndex = startIndex - 3;
  
    // Add next 3 items
    const newData = data.slice(startIndex, endIndex);
  
    setDisplayedData(prevData => [...prevData, ...newData]);
    setCurrentPage(nextPage);
  };
  

  const handleScroll = (event) => {
    const contentOffsetY = event.nativeEvent.contentOffset.y; // Get current scroll position
    const direction = contentOffsetY > prevOffset ? 'down' : 'up'; // Detect scroll direction
    
    if (direction === 'up' && displayedData.length > 3) {
      // If scrolling up, remove 3 items from the start
      setDisplayedData(prevData => prevData.slice(3));
    }
  
    // Update the scroll position for future direction check
    prevOffset = contentOffsetY;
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



  const ItemSeparator = () => (
    <View
      style={{
        height: 1.3,
        backgroundColor: 'rgba(240, 11, 81, 1)',
      }}
    />
  );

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

  // useEffect(() => {
  //   const loadGif = async () => {
  //     const gifAsset = Asset.fromModule(
  //       require("../assets/scrollUp.gif")
  //     );
  //     await gifAsset.downloadAsync();
  //     setGifUri(gifAsset.localUri); // Use the local URI for the GIF
  //   };

  //   loadGif();
  // }, []);

  // if (!gifUri) {
  //   return <Text>Loading...</Text>;
  // }

  return (
    <LinearGradient
      colors={['rgba(76, 0, 196, 0.5)', 'rgba(240, 11, 81, 0.4)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={{ flex: 1 }}>
      {data.length > 0 ? (
        <>
          {scrollGif && (
            <View style={styles.overlay}>
              {/* <FastImage
                  source={require("../../assets/scrollUp.gif")} // Replace with your GIF URL
                  style={styles.gifImage}
                  resizeMode="contain"
                /> */}
            </View>
          )}
          <FlatList
            ref={flatListRef}
            data={displayedData}
            keyExtractor={item => item._id}
            // onContentSizeChange={() => {
            //   // Automatically scroll to the bottom of the list when data updates
            //   flatListRef.current?.scrollToEnd({ animated: true });
            // }}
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

              const teamAName = item.teamA;
              const teamBName = item.teamB;

              return (
                <TouchableOpacity
                  onPress={() => {
                    // Show an alert when the item is pressed
                    navigation.navigate('OldMatchPreview', {
                      item,
                      index: calculatedIndex,
                    });
                  }}>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 0.1)', 'rgba(240, 11, 81, 0.1)']}
                    start={{ x: 0, y: 0 }} // Starting from the left
                    end={{ x: 1, y: 0 }} // Ending on the right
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
                          padding: DeviceInfo.getDeviceType() === 'Tablet' ? 10 : Platform.OS === 'ios' ? 5 : 0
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
                            fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === 'ios' ? 10 : 11,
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
                            display: checkMatchType ? "visible" : 'none'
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
                                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : 14,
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
                            }}>
                            <View>
                              <Text
                                style={{
                                  textAlign: 'center',
                                  fontSize: 25,
                                  fontFamily: 'Dosis-SemiBold',
                                }}>
                                {item.teamA}
                              </Text>
                            </View>
                            <View>
                              <Text
                                style={{
                                  textAlign: 'center',
                                  fontSize: 18,
                                  marginRight: 10,
                                  fontFamily: 'Dosis-Bold',
                                  color: 'white',
                                  marginLeft: 20,
                                }}>
                                {teamBScore}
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
                            fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 14 : 12,
                            fontFamily: 'Dosis-SemiBold',
                          }}>
                          vs
                        </Text>
                      </View>

                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}>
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
                                justifyContent: 'center',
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
                            }}>
                            <View>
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
                            <View>
                              <Text
                                style={{
                                  textAlign: 'center',
                                  fontSize: 25,
                                  fontFamily: 'Dosis-SemiBold',
                                  marginLeft: 20,
                                }}>
                                {item.teamB}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      <Text
                        style={{
                          color: 'white',
                          fontFamily: 'Dosis-Bold',
                          fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 14 : Platform.OS === 'ios' ? 12 : 15,
                          paddingBottom: Platform.OS === 'ios' ? 4 : 0
                        }}>
                        {parseInt(teamAScore) === parseInt(teamBScore)
                          ? 'Match Drawn'
                          : parseInt(teamAScore) > parseInt(teamBScore)
                            ? `${teamAName} won by ${Math.abs(
                              parseInt(teamAScore) - parseInt(teamBScore),
                            )} Runs`
                            : `${teamBName} won by ${Math.abs(
                              parseInt(teamAScore) - parseInt(teamBScore),
                            )} Runs`}
                      </Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={ItemSeparator} // Add the separator component here
            onStartReached={handleLoadMore1}
            onEndReached={handleLoadMore} // Trigger when scrolled to the bottom
            onEndReachedThreshold={0} // Trigger when scrolled 10% from the end
            initialNumToRender={3} // Load 3 items initially
            getItemLayout={(data, index) => ({
              length: 100, // Define the height of each item
              offset: 100 * index, // The position of each item
              index,
            })}
          />
          {/* <TouchableOpacity
            onPress={handleLoadMore}
            style={styles.loadMoreButton}>
            <Foundation
              name="refresh"
              size={24}
              color="black"
              style={styles.icon}
            />
            <Text style={styles.buttonText}>Load More Matches</Text>
          </TouchableOpacity> */}
        </>
      ) : (
        <Text
          style={{
            textAlign: 'center',
            fontSize: 15,
            marginTop: 20,
            fontFamily: 'Dosis-SemiBold',
          }}>
          No Previous Match.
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
  loadMoreButton: {
    flexDirection: 'row', // Places items in a row
    alignItems: 'center', // Vertically centers items
    justifyContent: 'center', // Centers the content horizontally
    padding: 4, // Optional padding
    // backgroundColor: '#f0f0f0', // Optional background color
    borderRadius: 5, // Optional rounded corners
  },
  icon: {
    marginRight: 8, // Adds spacing between the icon and text
  },
  buttonText: {
    fontSize: 16,
    color: 'purple',
    fontFamily: 'Dosis-Bold',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject, // Fills the entire screen
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)', // Semi-transparent background
    zIndex: 1, // Ensures it's on top of the FlatList
  },
  gifImage: {
    width: 140,
    height: 140, // Adjust size as needed
    resizeMode: 'contain',
  },
});