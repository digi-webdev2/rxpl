import {
  View,
  Text,
  FlatList,
  Platform,
  Image,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import React, { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import dayjs from "dayjs";
import AsyncStorage from "@react-native-async-storage/async-storage";

import imageFor50 from "../../assets/half-Century.gif"; // Replace with actual path
import imageFor100 from "../../assets/batsman-v2.gif"; // Replace with actual path
import Entypo from "react-native-vector-icons/Entypo";
import LinearGradient from "react-native-linear-gradient";
import DeviceInfo from 'react-native-device-info';


export default function TeamAUpcoming({ route }) {
  const { players, items } = route.params;
  const [playersData, setPlayersData] = useState([]);
  const todayDate = dayjs().format("DD-MM-YYYY");
  const [mrName, setMrName] = useState(null); // State for mrName
  const [userData, setUserData] = useState({});
  const [modalVisible, setModalVisible] = useState(false);

  const socketUrl = "https://dev.admin.rxpl.digilateral.com";

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const details = await AsyncStorage.getItem("user-details");
        if (details) {
          const detailsParse = JSON.parse(details);
          setMrName(detailsParse.mrName); // Set mrName to state
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    };

    fetchUserDetails();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const playersArray = players;
        const playerRequests = playersArray.map((playerId: any) =>
          axios.get(`https://dev.admin.rxpl.digilateral.com/api/profile/${playerId}`)
        );

        const playersResponses = await Promise.all(playerRequests);
        const formattedPlayers = playersResponses
          .map((res) => {
            if (res.data.success && Array.isArray(res.data.data)) {
              return res.data.data[0];
            }
            return null;
          })
          .filter((player) => player !== null);

        setPlayersData(formattedPlayers);
      } catch (error) {
        // console.log("Error fetching data:", error);
      }
    };

    fetchData();
    const socket = io(socketUrl);

    socket.on("Scores_Updated", (updatedData) => {
      // console.log('TeamA', updatedData);

      setPlayersData((prevPlayersData) =>
        prevPlayersData.map((player) =>
          player._id === updatedData._id
            ? { ...player, MrScoreEachMatch: updatedData.MrScoreEachMatch }
            : player
        )
      );
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const getTodayScore = (matchScores) => {
    if (!matchScores || matchScores.length === 0) {
      return { score: "0", fours: "0", sixes: "0" };
    }

    const todayMatch = matchScores.find(
      (match) => match.MatchDate === todayDate
    );

    return todayMatch
      ? {
        score: todayMatch.Score,
        fours: todayMatch.TotalFours,
        sixes: todayMatch.TotalSixes,
      }
      : { score: "0", fours: "0", sixes: "0" };
  };

  const teamAPlayers = playersData.filter(
    (player) => player.TEAMNAME === items.teamA
  );

  const sortedPlayers = teamAPlayers
    .map((player) => ({
      ...player,
      ...getTodayScore(player.MrScoreEachMatch), // Include score, fours, and sixes in player data
    }))
    .sort((a, b) => b.score - a.score); // Sort by score in descending order

  // const [fontsLoaded] = useFonts({
  //   "Dosis-SemiBold": require("../Dosis/Dosis-SemiBold.ttf"),
  //   "Dosis-Bold": require("../Dosis/Dosis-Bold.ttf"),
  //   times: require("../TimesNewRoman/TimesNewRoman/times.ttf"),
  // });

  // if (!fontsLoaded) {
  //   // Show a loading spinner while fonts are being loaded
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }

  const handleMrDetails = async (mrId: any) => {
    try {
      const res = await axios.get(
        `https://dev.admin.rxpl.digilateral.com/api/profile/${mrId}`
      );
      if (res.data.success) {
        setUserData(res.data.data[0]);
        setModalVisible(true);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <LinearGradient
      colors={["rgba(76, 0, 196, 0.5)", "rgba(240, 11, 81, 0.4)"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={{ flex: 1 }}
    >
      <FlatList
        ListHeaderComponent={() => (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingHorizontal: 4,
              paddingVertical: 6,
              backgroundColor: "rgba(76,0,126,0.3)",
            }}
          >
            <Text
              style={{
                flex: 12,
                fontWeight: "300",
                fontSize: Platform.OS === "ios" ? 14 : 12,
                // fontFamily: "Dosis-SemiBold",
                color: "white",
              }}
            >
              Players Name
            </Text>
            <Text style={{ flex: 2 }}></Text>
            {/* <Text style={{ flex: 1, textAlign: "center", fontWeight: "300",fontSize: Platform.OS === 'ios' ? 14 : 12 }}>
                R
              </Text>
              <Text style={{ flex: 1, textAlign: "center", fontWeight: "300",fontSize: Platform.OS === 'ios' ? 14 : 12 }}>
                4s
              </Text>
              <Text style={{ flex: 1, textAlign: "center", fontWeight: "300",fontSize: Platform.OS === 'ios' ? 14 : 12 }}>
                6s
              </Text> */}
          </View>
        )}
        data={sortedPlayers}
        keyExtractor={(item) => item._id}
        renderItem={({ item, index }) => {
          const backgroundColor =
            item.USERNAME === mrName
              ? "purple"
              : index % 2 === 0
                ? "white"
                : "white";
          let imageToShow = null;
          const score = Number(item.score); // Convert to number

          if (score >= 100) {
            imageToShow = imageFor100;
          } else if (score >= 50) {
            imageToShow = imageFor50;
          }

          return (
            <TouchableOpacity
              onPress={() => handleMrDetails(item._id)}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 4,
                paddingVertical: 1,
              }}
            >
              <Text
                style={{
                  width: "54%",
                  fontWeight: 400,
                  color: backgroundColor,
                  fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 13 : 13,
                  // fontFamily: "times",
                  textTransform: "capitalize",
                }}
              >{`${(index + 1).toString().padStart(2, "0")}. ${item.USERNAME
                }`}</Text>
              <View style={{ flex: 2 }}>
                {imageToShow && (
                  <Image
                    source={imageToShow}
                    style={{
                      width: Platform.OS === "ios" ? 20 : 23,
                      height: Platform.OS === "ios" ? 20 : 23,
                    }} // Adjust size as needed
                    resizeMode="cover"
                  />
                )}
              </View>
              {/* <Text style={{ flex: 1, textAlign: "center",fontSize: Platform.OS === 'ios' ? 14 : 12 }}>{item.score}</Text>
                <Text style={{ flex: 1, textAlign: "center",fontSize: Platform.OS === 'ios' ? 14 : 12 }}>{item.fours}</Text>
                <Text style={{ flex: 1, textAlign: "center",fontSize: Platform.OS === 'ios' ? 14 : 12 }}>{item.sixes}</Text> */}
            </TouchableOpacity>
          );
        }}
        ItemSeparatorComponent={() => (
          <View
            style={{
              backgroundColor: "#ccc",
              marginVertical: 2,
            }}
          />
        )}
      />
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={["rgba(76, 0, 196, 0.4)", "rgba(240, 11, 81, 0.4)"]}
              start={{ x: 0, y: 0 }} // Starting from the left
              end={{ x: 1, y: 0 }}
              style={{ padding: Platform.OS === 'ios' ? 2 : 10, borderRadius: 10 }}
            >
              <View>
                {/* <Text
                              style={{
                                fontSize: Platform.OS === "ios" ? 14 : 14,
                                color: "purple",
                                letterSpacing: 1,
                                fontWeight: 400,
                                fontFamily: "Dosis-Bold",
                                textTransform: "capitalize",
                                // width: 200,
                              }}
                            >
                              Player Name: {userData?.USERNAME}
                            </Text> */}
                <View style={{ alignItems: "flex-end" }}>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Entypo name="cross" size={28} color="rgba(76,0,126,0.6)" />
                  </TouchableOpacity>
                </View>
                <Text
                  style={{
                    fontSize: Platform.OS === "ios" ? 14 : 14,
                    color: "purple",
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: "Dosis-Bold",
                    textTransform: "capitalize",
                    // width: 200,
                  }}
                >
                  Player Name: {userData?.USERNAME}
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === "ios" ? 12 : 12,
                    color: "white",
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: "Dosis-Bold",
                    textTransform: "capitalize",
                    width: 200,
                  }}
                >
                  Sales Executive
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === "ios" ? 14 : 14,
                    color: "white",
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: "Dosis-Bold",
                    // textTransform: "capitalize",
                    width: 200,
                  }}
                >
                  HQ: {userData?.HQ ? userData.HQ.charAt(0).toUpperCase() + userData.HQ.slice(1).toLowerCase() : ""}
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === "ios" ? 14 : 14,
                    color: "white",
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: "Dosis-Bold",
                    textTransform: "capitalize",
                    width: 200,
                  }}
                >
                  Region: {userData?.REGION}
                </Text>
                <Text
                  style={{
                    fontSize: Platform.OS === "ios" ? 14 : 14,
                    color: "white",
                    letterSpacing: 1,
                    fontWeight: 400,
                    fontFamily: "Dosis-Bold",
                    textTransform: "capitalize",
                    width: 200,
                  }}
                >
                  Zone: {userData?.ZONE}
                </Text>
              </View>
              <Text
                style={{
                  fontWeight: 200,
                  color: "white",
                  fontSize: Platform.OS === "ios" ? 20 : 20,
                  fontFamily: "Dosis-Bold",
                  textTransform: "capitalize",
                  textAlign: "center",
                  marginBottom: -8,
                  marginTop: 4
                }}
              >
                Player Profile
              </Text>
              {/* <Text
                          style={{
                            fontWeight: 200,
                            color: "white",
                            fontSize: Platform.OS === "ios" ? 18 : 18,
                            fontFamily: "Dosis-Bold",
                            textTransform: "capitalize",
                          }}
                        >
                          Player Name: {userData?.USERNAME}
                        </Text> */}
              <View style={styles.rowContainer}>
                {/* Matches, Score, Best */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    width: 320,
                    backgroundColor: "rgba(76, 0, 196, 0.3)", // Background color for this row
                    paddingVertical: 5,
                  }}
                >
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 15 },
                    ]}
                  >
                    Matches
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 15 },
                    ]}
                  >
                    Runs
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 15 },
                    ]}
                  >
                    Best
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    width: 320,
                    backgroundColor: "rgba(76, 0, 196, 0.3)", // Match the above row's background
                    paddingVertical: 4,
                  }}
                >
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 15,
                        fontWeight: 200,
                        fontFamily: "Dosis-Bold",
                      },
                    ]}
                  >
                    {userData?.TotalMatches}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 15,
                        fontWeight: 200,
                        fontFamily: "Dosis-Bold",
                      },
                    ]}
                  >
                    {userData?.TotalScore}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 15,
                        fontWeight: 200,
                        fontFamily: "Dosis-Bold",
                      },
                    ]}
                  >
                    {userData?.BestScore}
                  </Text>
                </View>

                {/* 6's, 4's, Average */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    width: 320,
                    backgroundColor: "rgba(76, 0, 196, 0.2)", // Different background color for this row
                    paddingVertical: 6,
                    // paddingTop: 8,
                  }}
                >
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 15 },
                    ]}
                  >
                    6s
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 15 },
                    ]}
                  >
                    4s
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { fontSize: 15 },
                    ]}
                  >
                    Avg.
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    width: 320,
                    backgroundColor: "rgba(76, 0, 196, 0.2)", // Match the above row's background
                    paddingVertical: 5,
                  }}
                >
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 15,
                        fontWeight: 200,
                        fontFamily: "Dosis-Bold",
                      },
                    ]}
                  >
                    {userData?.TotalSixes}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 15,
                        fontWeight: 200,
                        fontFamily: "Dosis-Bold",
                      },
                    ]}
                  >
                    {userData?.TotalFours}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: 15,
                        fontWeight: 200,
                        fontFamily: "Dosis-Bold",
                      },
                    ]}
                  >
                    {parseInt(userData?.TotalScore / userData?.TotalMatches) ||
                      "0"}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerText: {
    flex: 1, // Equal width for each column
    color: "black", // White text for header
    fontWeight: "400",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1, // Add border between rows
    borderColor: "#ccc",
    // padding: 8,
  },
  tableCell: {
    width: Platform.OS === "ios" ? 75 : 80,
    color: "white",
    fontSize: Platform.OS === "ios" ? 16 : 14,
    textAlign: "center", // Center align text
    // fontWeight: 300,
    fontFamily: "Dosis-Bold",
  },
  rowContainer: {
    flexDirection: "column",
    alignItems: "center",
    // justifyContent: "space-between",
    // backgroundColor: "rgba(76, 0, 196, 0.3)",
    marginTop: 10,
    // marginLeft: -10
    // padding: 4,
    // marginRight: 10,
  },
  playerInfoContainer: {
    alignItems: "center",
    borderColor: "rgba(76, 0, 196, 0.4)",
    borderWidth: 0.4,
    elevation: 0.7,
  },
  imagePreview: {
    borderWidth: 1,
    width: 90,
    height: 110,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)", // Semi-transparent background
    alignItems: "center",
    justifyContent: "center",
  },
  modalContainer: {
    backgroundColor: "lightgray",
    padding: 0,
    // alignItems: "center",
    borderRadius: 10,
  },
});