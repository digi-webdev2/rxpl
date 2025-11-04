import {
    Animated,
    View,
    Text,
    FlatList,
    Platform,
    Image,
    ActivityIndicator,
    StyleSheet,
    Modal,
    TouchableOpacity,
} from "react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import dayjs from "dayjs";
import AsyncStorage from "@react-native-async-storage/async-storage";

import imageFor50 from "../../assets/half-Century.gif"; // Replace with actual path
import imageFor100 from "../../assets/batsman-v2.gif"; // Replace with actual path
import Entypo from "react-native-vector-icons/Entypo";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import LinearGradient from "react-native-linear-gradient";
import DeviceInfo from 'react-native-device-info';

export default function TeamBMonthWise({ route }) {
    const { items,year,month ,brandSelect} = route.params;
    const [playersData, setPlayersData] = useState([]);
    const todayDate = dayjs().format("DD-MM-YYYY");
    const [mrName, setMrName] = useState(null); // State for mrName
    const [userData, setUserData] = useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [mainCompanyName, setMainCompanyName] = useState("");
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

    // useEffect(() => {
    //     const fetchData = async () => {
    //         try {
    //             const details = await AsyncStorage.getItem('user-details');
    //             const detailsParse = JSON.parse(details);
    //             const CompanyName = detailsParse.BusinessUnit;
    //             const TeamName = detailsParse.TeamName;

    //             const response = await axios.get(
    //                 `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWise/${CompanyName}/${month}/${year}/${items.TeamA}`,
    //             );
    //             setPlayersData(response?.data?.data);
    //         } catch (error) {
    //             console.log("Error fetching data:", error);
    //         }
    //     };

    //     fetchData();
    // }, []);

      useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const details1 = await AsyncStorage.getItem('Brand1Data');
        const details2 = await AsyncStorage.getItem('Brand2Data');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;
        const TeamName = detailsParse.TeamName;
        setMainCompanyName(CompanyName)
       

        if(details1 === "Nucoxia"){
 const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWiseNpl/${CompanyName}/${month}/${year}/${items.TeamA}/${details1}`,
        );
        setPlayersData(response?.data?.data);
        }
        else if(details2 === "ONG"){
             const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWiseNpl/${CompanyName}/${month}/${year}/${items.TeamA}/${details2}`,
        );
        setPlayersData(response?.data?.data);
        }
        else{
             const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWise/${CompanyName}/${month}/${year}/${items.TeamA}`,
        );
        setPlayersData(response?.data?.data);
        }

        // if(month === "Q1" || "Q2" || "Q3" || "Q4"){
        //     const response = await axios.get(
        //         `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWiseQTRNpl/${CompanyName}/${month}/${items.TeamA}`,
        //     );
        // setPlayersData(response?.data?.data);
        //  }
        if (month === 'Q1' || 'Q2' || 'Q3' || 'Q4') {
          const details1 = await AsyncStorage.getItem('Brand1Data');
        const details2 = await AsyncStorage.getItem('Brand2Data');

        console.log(brandSelect)

        if (details1 === 'Nucoxia') {
          const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWiseNpl/${CompanyName}/${month}/2025/${items.TeamA}/${brandSelect}`,
          );
          setPlayersData(response?.data?.data);
        }
        else if(details2 === "ONG"){
           const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWiseNpl/${CompanyName}/${month}/2025/${items.TeamA}/${brandSelect}`,
          );
          setPlayersData(response?.data?.data);
        }
        else{
             const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getUserDetailsCompanyWiseNpl/${CompanyName}/${month}/2025/${items.TeamA}/${brandSelect}`,
          );
          setPlayersData(response?.data?.data);
        }
        }
       
      } catch (error) {
        console.log('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

    const today = new Date();
    const formattedToday = today
        .toLocaleDateString('en-GB')
        .replace(/\//g, '-');

    const getTodayScore = (matchScores) => {
        if (!matchScores || matchScores.length === 0) {
            return { score: "0", fours: "0", sixes: "0", time: "0" };
        }

        // const todayMatch = matchScores.find(
        //   (match) => match.MatchDate === todayDate
        // );
        // const todayMatch = matchScores.find(
        //   (match) => match.MatchDate === todayDate || todayDate >= match.matchStartDate && todayDate <= match.matchEndDate
        // );
        const todayMatch = matchScores.find(match => match?.MatchDate?.split('-')?.reverse()?.join('-') === formattedToday.split('-').reverse().join('-') || formattedToday.split('-').reverse().join('-') >= match?.matchStartDate?.split('-')?.reverse()?.join('-') && formattedToday.split('-').reverse().join('-') <= match?.matchEndDate?.split('-')?.reverse().join('-'));


        return todayMatch
            ? {
                score: todayMatch.Score,
                fours: todayMatch.TotalFours,
                sixes: todayMatch.TotalSixes,
                time: todayMatch.TimeOfUpload,
            }
            : { score: "0", fours: "0", sixes: "0" };
    };

    const teamAPlayers = playersData.filter(
        (player) => player.TeamName === items.TeamB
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
            console.log('Error profile APi',error);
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
                                flex: 7.4,
                                fontWeight: "300",
                                fontSize: Platform.OS === "ios" ? 14 : 12,
                                // fontFamily: "Dosis-SemiBold",
                                color: "white",
                            }}
                        >
                            Players Name
                        </Text>
                        <Text style={{ flex: 2 }}></Text>
                        {/* <Text
                style={{
                  flex: 2,
                  textAlign: "center",
                  fontWeight: "300",
                  fontSize: Platform.OS === "ios" ? 14 : 12,
                  fontFamily: "Dosis-Bold",
                }}
              >
                T
              </Text> */}
                        <View
                            style={{
                                flex: 2,
                                justifyContent: "center",
                                alignItems: "center", // Aligns the icon in the center
                            }}
                        >
                           {mainCompanyName === "NPL" ? "" : <FontAwesome5
                                name="clock"
                                size={Platform.OS === "ios" ? 13 : 13} // Match size with text
                                color="white"
                            />}
                        </View>
                        <Text
                            style={{
                                flex: 2,
                                textAlign: "center",
                                fontWeight: "300",
                                fontSize: Platform.OS === "ios" ? 14 : 12,
                                // fontFamily: "Dosis-SemiBold",
                                color: "white",
                            }}
                        >
                            R
                        </Text>
                        <Text
                            style={{
                                flex: 2,
                                textAlign: "center",
                                fontWeight: "300",
                                fontSize: Platform.OS === "ios" ? 14 : 12,
                                // fontFamily: "Dosis-SemiBold",
                                color: "white",
                            }}
                        >
                            4s
                        </Text>
                        <Text
                            style={{
                                flex: 2,
                                textAlign: "center",
                                fontWeight: "300",
                                fontSize: Platform.OS === "ios" ? 14 : 12,
                                // fontFamily: "Dosis-SemiBold",
                                color: "white",
                            }}
                        >
                            6s
                        </Text>
                    </View>
                )}
                data={playersData}
                keyExtractor={(item) => item._id}
                renderItem={({ item, index }) => {
                    const backgroundColor =
                        item.MRName === mrName
                            ? "purple"
                            : index % 2 === 0
                                ? "white"
                                : "white";
                    let imageToShow = null;
                    const score = Number(item.Score); // Convert to number

                    if (score >= 100) {
                        imageToShow = imageFor100;
                    } else if (score >= 50) {
                        imageToShow = imageFor50;
                    }

                    return (
                        <TouchableOpacity
                            onPress={() => handleMrDetails(item?.id)}
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                paddingHorizontal: 4,
                                paddingVertical: 1,
                            }}
                        >
                            <Text
                                numberOfLines={1}
                                style={{
                                    width: "54%",
                                    fontWeight: 400,
                                    color: backgroundColor,
                                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 13 : 13,
                                }}
                            >
                                {" "}
                                {`${String(index + 1).padStart(2, "0")}. `}
                                <Text
                                    numberOfLines={1}
                                    style={{
                                        // fontFamily: "times",
                                        textTransform: "capitalize",
                                        fontSize: 13,
                                        fontWeight: 400,
                                    }}
                                >
                                    {(() => {
                                        if (!item.time) {
                                            // If item.time is undefined or null, return the MRName as-is
                                            return item.MRName;
                                        }

                                        // Ensure item.time is in the expected format (e.g., HH:mm)
                                        const [hours, minutes] = item.time.split(":").map(Number);
                                        if (isNaN(hours) || isNaN(minutes)) {
                                            // If the time cannot be parsed, return the MRName as-is
                                            return item.MRName;
                                        }

                                        // Get the current date and construct a Date object for item.time
                                        const currentDate = new Date();
                                        const itemDate = new Date(
                                            currentDate.getFullYear(),
                                            currentDate.getMonth(),
                                            currentDate.getDate(),
                                            hours,
                                            minutes
                                        );

                                        // Calculate the time difference in minutes
                                        const timeDifference =
                                            (currentDate - itemDate) / (1000 * 60);

                                        // Check if the time difference is within 5 minutes
                                        if (timeDifference <= 5) {
                                            return (
                                                <>
                                                    {item.MRName}
                                                    <Text style={{ color: "green", fontSize: 12 }}>
                                                        *
                                                    </Text>
                                                </>
                                            );
                                        }

                                        // If not within 5 minutes, return the MRName as-is
                                        return item.MRName;
                                    })()}
                                </Text>
                            </Text>
                            {/* <View style={{ flex: 2 }}>
                                {imageToShow && (
                                    <Image
                                        source={imageToShow}
                                        style={{
                                            width: Platform.OS === "ios" ? 16 : 16,
                                            height: Platform.OS === "ios" ? 16 : 16,
                                        }} // Adjust size as needed
                                        resizeMode="cover"
                                    />
                                )}
                            </View> */}
                            {mainCompanyName ? <Text
                                style={{
                                    flex: 2,
                                    fontWeight: 200,
                                    textAlign: "center",
                                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 12 : 13,
                                    // fontFamily: "times",
                                    color: "white",
                                }}
                            >
                            </Text> :<Text
                                style={{
                                    flex: 2,
                                    fontWeight: 200,
                                    textAlign: "center",
                                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 12 : 13,
                                    // fontFamily: "times",
                                    color: "white",
                                }}
                            >
                                {item.Time === "0" ? "" : item.Time || ""}
                            </Text>}
                            <Text
                                style={{
                                    flex: 2,
                                    fontWeight: 200,
                                    textAlign: "center",
                                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 12 : 13,
                                    // fontFamily: "times",
                                    color: "white",
                                }}
                            >
                                {item.Score === "0" ? "" : item.Score}
                            </Text>
                            <Text
                                style={{
                                    flex: 2,
                                    fontWeight: 200,
                                    textAlign: "center",
                                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 12 : 13,
                                    // fontFamily: "times",
                                    color: "white",
                                }}
                            >
                                {item?.TotalFours === "0" ? "" : item?.TotalFours}
                            </Text>
                            <Text
                                style={{
                                    flex: 2,
                                    fontWeight: 200,
                                    textAlign: "center",
                                    fontSize: DeviceInfo.getDeviceType() === 'Tablet' ? 15 : Platform.OS === "ios" ? 12 : 13,
                                    // fontFamily: "times",
                                    color: "white",
                                }}
                            >
                                {item?.TotalSixes === "0" ? "" : item?.TotalSixes}
                            </Text>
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
                      Player Name: {userData?.MRName}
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
                  Player Name: {userData?.MRName}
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
