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
    Modal,
    TouchableWithoutFeedback,
    TextInput,
    KeyboardAvoidingView,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import io from "socket.io-client";
import LinearGradient from "react-native-linear-gradient";
import * as RNFS from 'react-native-fs';

export default function PlayersCompare1() {
    const [notification, setNotification] = useState([]);
    const [mrName, setMrName] = useState(null);

    const [mrNames, setMrNames] = useState([]);
    const [dependentOptions, setDependentOptions] = useState([]); // Data for the second dropdown
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isModalVisible1, setIsModalVisible1] = useState(false);
    const [isModalVisible2, setIsModalVisible2] = useState(false);
    const [isModalVisible3, setIsModalVisible3] = useState(false);
    const [isModalVisible4, setIsModalVisible4] = useState(false);
    const [selectedOption, setSelectedOption] = useState(""); // Selected value from the second dropdown

    const [playerData1, setPlayerData1] = useState([]);
    const [playerData2, setPlayerData2] = useState([]);
    const [playerData3, setPlayerData3] = useState([]);
    const [playerData4, setPlayerData4] = useState([]);
    const [imageUrl, setImageUrl] = useState(null);
    const [imageUrl1, setImageUrl1] = useState(null);
    const [imageUrl2, setImageUrl2] = useState(null);
    const [imageUrl3, setImageUrl3] = useState(null);

    const [filteredMrNames, setFilteredMrNames] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const [filteredMrNames1, setFilteredMrNames1] = useState([]);
    const [searchQuery1, setSearchQuery1] = useState("");

    const [isClicked, setIsClicked] = useState(false);
    const [isClicked1, setIsClicked1] = useState(false);

    const socketUrl = "https://dev.admin.rxpl.digilateral.com";

    // Responsive dimensions
    const { width } = Dimensions.get("window");
    const columnWidth = width / 6;

    const data = [
        { key: "1", value: "A" },
        { key: "2", value: "B" },
        { key: "3", value: "C" },
        { key: "4", value: "D" },
        { key: "5", value: "E" },
        { key: "6", value: "F" },
        { key: "7", value: "G" },
        { key: "7", value: "H" },
        { key: "7", value: "I" },
        { key: "7", value: "J" },
        { key: "7", value: "K" },
        { key: "7", value: "L" },
        { key: "7", value: "M" },
        { key: "7", value: "N" },
        { key: "7", value: "O" },
        { key: "7", value: "P" },
        { key: "7", value: "Q" },
        { key: "7", value: "R" },
        { key: "7", value: "S" },
        { key: "7", value: "T" },
        { key: "7", value: "U" },
        { key: "7", value: "V" },
        { key: "7", value: "W" },
        { key: "7", value: "X" },
        { key: "7", value: "Y" },
        { key: "7", value: "Z" },
    ];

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
    //   const fetchMrNames = async () => {
    //     try {
    //       const response = await axios.get(
    //         "https://dev.admin.rxpl.digilateral.com/api/getMrNames"
    //       );
    //       // Assuming API returns an array of objects with { id, name }
    //       const formattedData = response.data.data.map((item) => ({
    //         key: item._id,
    //         value: item.USERNAME,
    //       }));
    //       setMrNames(formattedData);
    //       setFilteredMrNames(formattedData);
    //       setFilteredMrNames1(formattedData);
    //     } catch (error) {
    //       console.error("Error fetching MR names:", error);
    //     }
    //   };

    //   fetchMrNames();
    // }, []);

    useEffect(() => {
        const fetchMrNames = async () => {
            try {
                const response = await axios.get(
                    "https://dev.admin.rxpl.digilateral.com/api/getMrNames"
                );

                // Assuming API returns an array of objects with { _id, USERNAME }
                const formattedData = response.data.data.map((item) => ({
                    key: item._id,
                    value: item.USERNAME,
                }));

                // Sort alphabetically by 'value'
                const sortedData = formattedData.sort((a, b) =>
                    a.value.localeCompare(b.value)
                );

                setMrNames(sortedData);
                setFilteredMrNames(sortedData);
                setFilteredMrNames1(sortedData);
            } catch (error) {
                console.error("Error fetching MR names:", error);
            }
        };

        fetchMrNames();
    }, []);

    useEffect(() => {
        const fetchDependentData = async () => {
            try {
                const response = await axios.get(
                    `https://dev.admin.rxpl.digilateral.com/api/getMrNames`,
                    {
                        params: { limit: 10, offset: 0 }, // Fetch the first 50 items
                    }
                );
                const formattedData = response.data.data.map((item) => ({
                    key: item._id,
                    value: item.USERNAME,
                }));
                setDependentOptions(formattedData);
            } catch (error) {
                console.error("Error fetching dependent data:", error);
            }
        };

        fetchDependentData();
    }, []);

    const handleSearch = (text: any) => {
        setSearchQuery(text);
        if (text === "") {
            setFilteredMrNames(mrNames); // Show all items when search is cleared
        } else {
            const filtered = mrNames.filter((item) =>
                item?.value.toLowerCase().includes(text.toLowerCase())
            );
            setFilteredMrNames(filtered);
        }
    };

    const handleSearch1 = (text: any) => {
        setSearchQuery1(text);
        if (text === "") {
            setFilteredMrNames1(mrNames); // Show all items when search is cleared
        } else {
            const filtered = mrNames.filter((item) =>
                item?.value.toLowerCase().includes(text.toLowerCase())
            );
            setFilteredMrNames1(filtered);
        }
    };

    const toggleModal = () => {
        setIsModalVisible(!isModalVisible);
    };

    const toggleModal1 = () => {
        setIsModalVisible1(!isModalVisible1);
    };

    const toggleModal2 = () => {
        setIsModalVisible2(!isModalVisible2);
    };

    const toggleModal3 = () => {
        setIsModalVisible3(!isModalVisible3);
    };

    const toggleModal4 = () => {
        setIsModalVisible4(!isModalVisible4);
    };

    const handleSelectedMr1 = async (key: any) => {
        // Find the value corresponding to the selected key
        const selectedPlayer = mrNames.find((item) => item?.key === key);

        if (selectedPlayer) {
            try {
                const response = await axios.get(
                    `https://dev.admin.rxpl.digilateral.com/api/playerDetails/${selectedPlayer.value}`
                );
                setPlayerData1(response?.data?.data[0]); // Log the fetched data
                setIsModalVisible(!isModalVisible);
            } catch (error) {
                console.error("Error fetching player details:", error);
            }
        } else {
            console.error("Selected player not found");
        }
    };

    const handleSelectedMr2 = async (key: any) => {
        // Find the value corresponding to the selected key
        const selectedPlayer = dependentOptions.find((item) => item?.key === key);

        if (selectedPlayer) {
            try {
                const response = await axios.get(
                    `https://dev.admin.rxpl.digilateral.com/api/playerDetails/${selectedPlayer.value}`
                );
                setPlayerData2(response?.data?.data[0]);
                setIsModalVisible1(!isModalVisible1);
            } catch (error) {
                console.error("Error fetching player details:", error);
            }
        } else {
            console.error("Selected player not found");
        }
    };

    const handleSelectedMr3 = async (key: any) => {
        // Find the value corresponding to the selected key
        const selectedPlayer = dependentOptions.find((item) => item?.key === key);

        if (selectedPlayer) {
            try {
                const response = await axios.get(
                    `https://dev.admin.rxpl.digilateral.com/api/playerDetails/${selectedPlayer.value}`
                );
                setPlayerData3(response?.data?.data[0]);
                setIsModalVisible3(!isModalVisible3);
            } catch (error) {
                console.error("Error fetching player details:", error);
            }
        } else {
            console.error("Selected player not found");
        }
    };

    const handleSelectedMr4 = async (key: any) => {
        // Find the value corresponding to the selected key
        const selectedPlayer = dependentOptions.find((item) => item?.key === key);

        if (selectedPlayer) {
            try {
                const response = await axios.get(
                    `https://dev.admin.rxpl.digilateral.com/api/playerDetails/${selectedPlayer.value}`
                );
                setPlayerData4(response?.data?.data[0]);
                setIsModalVisible4(!isModalVisible4);
            } catch (error) {
                console.error("Error fetching player details:", error);
            }
        } else {
            console.error("Selected player not found");
        }
    };

    const fetchImage = async (profileImage, value) => {
        try {
            if (value === "player1") {
                setImageUrl(null);
                const getImage = await axios.get(
                    `https://somprazquiz.digilateral.com/downloadObjectrx/${profileImage}`
                );
                return getImage?.data?.downloadUrl?.url;
            } else {
                setImageUrl1(null);
                const getImage = await axios.get(
                    `https://somprazquiz.digilateral.com/downloadObjectrx/${profileImage}`
                );
                return getImage?.data?.downloadUrl?.url;
            }
        } catch (error) {
            // Return null in case of error
            return null;
        }
    };

    useEffect(() => {
        const fetchPlayerData1Image = async () => {
            if (!playerData1?.profileImage) return;

            const imageUrl = await fetchImage(playerData1.profileImage, "player1");
            if (imageUrl) setImageUrl(imageUrl);
            console.log("image for playerData1", imageUrl);
        };

        fetchPlayerData1Image();
    }, [playerData1]); // Dependency on playerData1

    useEffect(() => {
        const fetchPlayerData2Image = async () => {
            if (!playerData2?.profileImage) return;

            const imageUrl = await fetchImage(playerData2.profileImage, "player2");
            if (imageUrl) setImageUrl1(imageUrl);
            console.log("image for playerData2", imageUrl);
        };

        fetchPlayerData2Image();
    }, [playerData2]); // Dependency on playerData2

    useEffect(() => {
        const fetchPlayerData3Image = async () => {
            if (!playerData3?.profileImage) return;

            const imageUrl = await fetchImage(playerData3.profileImage, "player3");
            if (imageUrl) setImageUrl2(imageUrl);
            console.log("image for playerData2", imageUrl);
        };

        fetchPlayerData3Image();
    }, [playerData3]); // Dependency on playerData2

    useEffect(() => {
        const fetchPlayerData4Image = async () => {
            if (!playerData4?.profileImage) return;

            const imageUrl = await fetchImage(playerData4.profileImage, "player3");
            if (imageUrl) setImageUrl3(imageUrl);
            console.log("image for playerData2", imageUrl);
        };

        fetchPlayerData4Image();
    }, [playerData4]); // Dependency on playerData2

    const renderItem = ({ item }) => (
        <TouchableOpacity onPress={() => handleSelectedMr1(item.key)}>
            <View style={styles.dropdownItem}>
                <Text style={styles.dropdownItemText}>{item.value}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderItem1 = ({ item }) => (
        <TouchableOpacity onPress={() => handleSelectedMr2(item.key)}>
            <View style={styles.dropdownItem}>
                <Text style={styles.dropdownItemText}>{item.value}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderItem2 = ({ item }) => (
        <TouchableOpacity onPress={() => handleSelectedMr3(item.key)}>
            <View style={styles.dropdownItem}>
                <Text style={styles.dropdownItemText}>{item.value}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderItem3 = ({ item }) => (
        <TouchableOpacity onPress={() => handleSelectedMr4(item.key)}>
            <View style={styles.dropdownItem}>
                <Text style={styles.dropdownItemText}>{item.value}</Text>
            </View>
        </TouchableOpacity>
    );

    const handleGetOdiMatch = () => {
        setIsClicked(true);
        setIsClicked1(false);
    };

    const handleGetTournamentMatch = () => {
        setIsClicked(false);
        setIsClicked1(true);
    };

    const hanldeAll = () => {
        setIsClicked(false);
        setIsClicked1(false);
    };

    return (
        <View style={{ flex: 1 }}>
            <ImageBackground
                source={require("../assets/bgImage1.png")} // Replace with your background image path
                style={{ flex: 1 }}
                resizeMode="cover"
            >
                <StatusBar hidden={false} backgroundColor={"black"} />
                <SafeAreaView style={styles.container}>
                    <ScrollView
                        automaticallyAdjustKeyboardInsets={true}
                        showsHorizontalScrollIndicator={false}
                        showsVerticalScrollIndicator={false}
                    >
                        <LinearGradient
                            colors={
                                Platform.OS === "android"
                                    ? ["rgba(76, 0, 196, 0.6)", "rgba(240, 11, 81, 0.6)"]
                                    : ["rgba(76, 0, 196, 0.3)", "rgba(240, 11, 81, 0.3)"]
                            }
                            style={[styles.row, styles.header]}
                        >
                            <View style={styles.row1}>
                                <View>
                                    {!playerData1.profileImage ? (
                                        <Image
                                            source={require("../assets/playerImg.png")}
                                            style={styles.image}
                                        />
                                    ) : (
                                        <Image
                                            source={
                                                imageUrl
                                                    ? { uri: imageUrl }
                                                    : require("../assets/playerImg.png")
                                            } // Replace with your image path
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                    )}
                                    <TouchableOpacity
                                        style={styles.addPlayerButton}
                                        onPress={toggleModal}
                                    >
                                        <Text style={styles.buttonText}>Player1</Text>
                                    </TouchableOpacity>
                                </View>
                                <View>
                                    {!playerData2.profileImage ? (
                                        <Image
                                            source={require("../assets/playerImg.png")}
                                            style={styles.image}
                                        />
                                    ) : (
                                        <Image
                                            source={
                                                imageUrl1
                                                    ? { uri: imageUrl1 }
                                                    : require("../assets/playerImg.png")
                                            } // Replace with your image path
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                    )}
                                    <TouchableOpacity
                                        style={styles.addPlayerButton}
                                        onPress={toggleModal1}
                                    >
                                        <Text style={styles.buttonText}>Player2</Text>
                                    </TouchableOpacity>
                                </View>
                                <View>
                                    {!playerData3.profileImage ? (
                                        <Image
                                            source={require("../assets/playerImg.png")}
                                            style={styles.image}
                                        />
                                    ) : (
                                        <Image
                                            source={
                                                imageUrl1
                                                    ? { uri: imageUrl1 }
                                                    : require("../assets/playerImg.png")
                                            } // Replace with your image path
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                    )}
                                    <TouchableOpacity
                                        style={styles.addPlayerButton}
                                        onPress={toggleModal3}
                                    >
                                        <Text style={styles.buttonText}>Player3</Text>
                                    </TouchableOpacity>
                                </View>
                                <View>
                                    {!playerData4.profileImage ? (
                                        <Image
                                            source={require("../assets/playerImg.png")}
                                            style={styles.image}
                                        />
                                    ) : (
                                        <Image
                                            source={
                                                imageUrl1
                                                    ? { uri: imageUrl1 }
                                                    : require("../assets/playerImg.png")
                                            } // Replace with your image path
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                    )}
                                    <TouchableOpacity
                                        style={styles.addPlayerButton}
                                        onPress={toggleModal4}
                                    >
                                        <Text style={styles.buttonText}>Player4</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </LinearGradient>

                        <Modal
                            transparent={true}
                            visible={isModalVisible}
                            animationType="slide"
                            supportedOrientations={['portrait', 'landscape']}
                            onRequestClose={toggleModal}
                            onTouchCancel={() => setIsModalVisible(false)}
                        >
                            <TouchableWithoutFeedback onPress={toggleModal}>
                                <View style={styles.modalContainer}>
                                    <KeyboardAvoidingView
                                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                                        style={styles.modalContentContainer}
                                    >
                                        <LinearGradient
                                            colors={[
                                                "rgba(76, 0, 196, 0.5)",
                                                "rgba(240, 11, 81, 0.7)",
                                            ]} // Define gradient colors
                                            style={styles.modalContent}
                                        >
                                            <Text style={styles.modalTitle}>Select Player 1</Text>
                                            {/* <SelectList
                        data={mrNames}
                        setSelected={(value: any) => handleSelectedMr1(value)}
                        placeholder="Select Player 1"
                        dropdownShown={true}
                        dropdownStyles={styles.dropdownStyles}
                      /> */}
                                            <TextInput
                                                style={styles.searchBar}
                                                placeholder="Search Players"
                                                placeholderTextColor="white"
                                                value={searchQuery}
                                                onChangeText={handleSearch}
                                            />
                                            <FlatList
                                                data={filteredMrNames}
                                                keyExtractor={(item) => item.key}
                                                renderItem={renderItem}
                                                initialNumToRender={5}
                                                maxToRenderPerBatch={5}
                                                windowSize={5}
                                                style={styles.dropdownStyles}
                                            />
                                        </LinearGradient>
                                    </KeyboardAvoidingView>
                                </View>
                            </TouchableWithoutFeedback>
                        </Modal>

                        <Modal
                            transparent={true}
                            visible={isModalVisible1}
                            animationType="slide"
                            supportedOrientations={['portrait', 'landscape']}
                            onRequestClose={toggleModal1}
                        >
                            <TouchableWithoutFeedback onPress={toggleModal1}>
                                <View style={styles.modalContainer}>
                                    <KeyboardAvoidingView
                                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                                        style={styles.modalContentContainer}
                                    >
                                        <LinearGradient
                                            colors={[
                                                "rgba(76, 0, 196, 0.5)",
                                                "rgba(240, 11, 81, 0.7)",
                                            ]} // Define gradient colors
                                            style={styles.modalContent}
                                        >
                                            <Text style={styles.modalTitle}>Select Player 2</Text>
                                            <TextInput
                                                style={styles.searchBar}
                                                placeholder="Search Players"
                                                placeholderTextColor="white"
                                                value={searchQuery1}
                                                onChangeText={handleSearch1}
                                            />
                                            <FlatList
                                                data={filteredMrNames1}
                                                keyExtractor={(item) => item.key}
                                                renderItem={renderItem1}
                                                initialNumToRender={5}
                                                maxToRenderPerBatch={5}
                                                windowSize={5}
                                                style={styles.dropdownStyles}
                                            />
                                            {/* <SelectList
                        data={dependentOptions}
                        setSelected={(value: any) => handleSelectedMr2(value)}
                        placeholder="Select Player 2"
                        dropdownShown={true}
                        dropdownStyles={styles.dropdownStyles}
                      /> */}
                                            {/* <TouchableOpacity
                      style={styles.closeButton}
                      onPress={toggleModal1}
                    >
                      <Text style={styles.buttonText}>Close</Text>
                    </TouchableOpacity> */}
                                        </LinearGradient>
                                    </KeyboardAvoidingView>
                                </View>
                            </TouchableWithoutFeedback>
                        </Modal>


                        <Modal
                            transparent={true}
                            visible={isModalVisible3}
                            animationType="slide"
                            supportedOrientations={['portrait', 'landscape']}
                            onRequestClose={toggleModal3}
                        >
                            <TouchableWithoutFeedback onPress={toggleModal3}>
                                <View style={styles.modalContainer}>
                                    <KeyboardAvoidingView
                                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                                        style={styles.modalContentContainer}
                                    >
                                        <LinearGradient
                                            colors={[
                                                "rgba(76, 0, 196, 0.5)",
                                                "rgba(240, 11, 81, 0.7)",
                                            ]} // Define gradient colors
                                            style={styles.modalContent}
                                        >
                                            <Text style={styles.modalTitle}>Select Player 3</Text>
                                            <TextInput
                                                style={styles.searchBar}
                                                placeholder="Search Players"
                                                placeholderTextColor="white"
                                                value={searchQuery1}
                                                onChangeText={handleSearch1}
                                            />
                                            <FlatList
                                                data={filteredMrNames1}
                                                keyExtractor={(item) => item.key}
                                                renderItem={renderItem2}
                                                initialNumToRender={5}
                                                maxToRenderPerBatch={5}
                                                windowSize={5}
                                                style={styles.dropdownStyles}
                                            />
                                            {/* <SelectList
                        data={dependentOptions}
                        setSelected={(value: any) => handleSelectedMr2(value)}
                        placeholder="Select Player 2"
                        dropdownShown={true}
                        dropdownStyles={styles.dropdownStyles}
                      /> */}
                                            {/* <TouchableOpacity
                      style={styles.closeButton}
                      onPress={toggleModal1}
                    >
                      <Text style={styles.buttonText}>Close</Text>
                    </TouchableOpacity> */}
                                        </LinearGradient>
                                    </KeyboardAvoidingView>
                                </View>
                            </TouchableWithoutFeedback>
                        </Modal>

                        <Modal
                            transparent={true}
                            visible={isModalVisible4}
                            animationType="slide"
                            supportedOrientations={['portrait', 'landscape']}
                            onRequestClose={toggleModal4}
                        >
                            <TouchableWithoutFeedback onPress={toggleModal4}>
                                <View style={styles.modalContainer}>
                                    <KeyboardAvoidingView
                                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                                        style={styles.modalContentContainer}
                                    >
                                        <LinearGradient
                                            colors={[
                                                "rgba(76, 0, 196, 0.5)",
                                                "rgba(240, 11, 81, 0.7)",
                                            ]} // Define gradient colors
                                            style={styles.modalContent}
                                        >
                                            <Text style={styles.modalTitle}>Select Player 4</Text>
                                            <TextInput
                                                style={styles.searchBar}
                                                placeholder="Search Players"
                                                placeholderTextColor="white"
                                                value={searchQuery1}
                                                onChangeText={handleSearch1}
                                            />
                                            <FlatList
                                                data={filteredMrNames1}
                                                keyExtractor={(item) => item.key}
                                                renderItem={renderItem3}
                                                initialNumToRender={5}
                                                maxToRenderPerBatch={5}
                                                windowSize={5}
                                                style={styles.dropdownStyles}
                                            />
                                            {/* <SelectList
                        data={dependentOptions}
                        setSelected={(value: any) => handleSelectedMr2(value)}
                        placeholder="Select Player 2"
                        dropdownShown={true}
                        dropdownStyles={styles.dropdownStyles}
                      /> */}
                                            {/* <TouchableOpacity
                      style={styles.closeButton}
                      onPress={toggleModal1}
                    >
                      <Text style={styles.buttonText}>Close</Text>
                    </TouchableOpacity> */}
                                        </LinearGradient>
                                    </KeyboardAvoidingView>
                                </View>
                            </TouchableWithoutFeedback>
                        </Modal>

                        <View
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                alignItems: "center",
                                width: "100%",
                                paddingHorizontal: 8,
                                paddingVertical: 6,
                            }}
                        >
                            <TouchableOpacity
                                style={{
                                    borderRadius: Platform.OS === "ios" ? 10 : 10, // Different border radius for iOS and Android
                                    overflow: "hidden",
                                    width: 80,
                                    // borderColor: "gray",
                                    // borderWidth: 2,
                                    // width: Platform.OS === "ios" ? 50 : 50,
                                    opacity: isClicked ? 0.5 : 1,
                                }}
                                onPress={handleGetOdiMatch}
                            >
                                <LinearGradient
                                    colors={["rgba(76, 0, 196, 1)", "rgba(240, 11, 81, 1)"]}
                                    start={{ x: 0, y: 0 }} // Starting from the left
                                    end={{ x: 1, y: 0 }} // Ending on the right
                                    style={styles.gradient}
                                >
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontWeight: "bold",
                                            // color: "white",
                                            color: "white",
                                        }}
                                    >
                                        ODI
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={{
                                    borderRadius: Platform.OS === "ios" ? 10 : 10, // Different border radius for iOS and Android
                                    overflow: "hidden",
                                    // borderColor: "gray",
                                    // borderWidth: 2,
                                    width: 95,
                                    opacity: isClicked1 ? 0.5 : 1,
                                    // width: Platform.OS === "ios" ? 50 : 50,
                                }}
                                onPress={handleGetTournamentMatch}
                            >
                                <LinearGradient
                                    colors={["rgba(76, 0, 196, 1)", "rgba(240, 11, 81, 1)"]}
                                    start={{ x: 0, y: 0 }} // Starting from the left
                                    end={{ x: 1, y: 0 }} // Ending on the right
                                    style={styles.gradient}
                                >
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontWeight: "bold",
                                            color: "white",
                                        }}
                                    >
                                        Tournament
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={{
                                    borderRadius: Platform.OS === "ios" ? 10 : 10, // Different border radius for iOS and Android
                                    overflow: "hidden",
                                    width: 80,
                                    opacity: !isClicked1 && !isClicked ? 0.5 : 1,
                                    // borderColor: "gray",
                                    // borderWidth: 2,
                                    // width: Platform.OS === "ios" ? 50 : 50,
                                }}
                                onPress={hanldeAll}
                            >
                                <LinearGradient
                                    colors={["rgba(76, 0, 196, 1)", "rgba(240, 11, 81, 1)"]}
                                    start={{ x: 0, y: 0 }} // Starting from the left
                                    end={{ x: 1, y: 0 }} // Ending on the right
                                    style={styles.gradient}
                                >
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontWeight: "bold",
                                            color: "white",
                                        }}
                                    >
                                        All
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.container2}>
                            {playerData1 || playerData2 || playerData3 || playerData4 ? (
                                <>
                                    {/* Rows */}
                                    {[
                                        {
                                            label: "Name",
                                            value1: playerData1?.USERNAME,
                                            value2: playerData2?.USERNAME,
                                            value3: playerData3?.USERNAME,
                                            value4: playerData4?.USERNAME,
                                        },
                                        {
                                            label: "Team",
                                            logo1: playerData1?.TEAMNAME, // Fetch logo for player 1
                                            logo2: playerData2?.TEAMNAME, // Fetch logo for player 2
                                            logo3: playerData3?.TEAMNAME,
                                            logo4: playerData4?.TEAMNAME
                                        },
                                        {
                                            label: "HQ",
                                            value1: playerData1?.HQ,
                                            value2: playerData2?.HQ,
                                            value3: playerData3?.HQ,
                                            value4: playerData4?.HQ,
                                        },
                                        {
                                            label: "Region",
                                            value1: playerData1?.REGION,
                                            value2: playerData2?.REGION,
                                            value3: playerData3?.REGION,
                                            value4: playerData4?.REGION,
                                        },
                                        {
                                            label: "Zone",
                                            value1: playerData1?.ZONE,
                                            value2: playerData2?.ZONE,
                                            value3: playerData3?.ZONE,
                                            value4: playerData4?.ZONE,
                                        },
                                        {
                                            label: "Matches Played",
                                            value1: isClicked
                                                ? playerData1?.TotalODIMatch
                                                : isClicked1
                                                    ? playerData1?.TotalTournamentMatch
                                                    : playerData1?.TotalMatches,
                                            value2: isClicked
                                                ? playerData2?.TotalODIMatch
                                                : isClicked1
                                                    ? playerData2?.TotalTournamentMatch
                                                    : playerData2?.TotalMatches,
                                            value3: isClicked
                                                ? playerData3?.TotalODIMatch
                                                : isClicked1
                                                    ? playerData3?.TotalTournamentMatch
                                                    : playerData3?.TotalMatches,
                                            value4: isClicked
                                                ? playerData2?.TotalODIMatch
                                                : isClicked1
                                                    ? playerData3?.TotalTournamentMatch
                                                    : playerData3?.TotalMatches,
                                        },
                                        {
                                            label: "Runs Scored",
                                            value1: isClicked
                                                ? playerData1?.OdiScore
                                                : isClicked1
                                                    ? playerData1?.TournamentScore
                                                    : playerData1?.TotalScore,
                                            value2: isClicked
                                                ? playerData2?.OdiScore
                                                : isClicked1
                                                    ? playerData2?.TournamentScore
                                                    : playerData2?.TotalScore,
                                            value3: isClicked
                                                ? playerData3?.OdiScore
                                                : isClicked1
                                                    ? playerData3?.TournamentScore
                                                    : playerData3?.TotalScore,
                                            value4: isClicked
                                                ? playerData4?.OdiScore
                                                : isClicked1
                                                    ? playerData4?.TournamentScore
                                                    : playerData4?.TotalScore,
                                        },
                                        {
                                            label: "4's",
                                            value1: isClicked
                                                ? playerData1?.TotalFoursODI
                                                : isClicked1
                                                    ? playerData1?.TotalFoursTournament
                                                    : playerData1.TotalFours,
                                            value2: isClicked
                                                ? playerData2?.TotalFoursODI
                                                : isClicked1
                                                    ? playerData2?.TotalFoursTournament
                                                    : playerData2.TotalFours,
                                            value3: isClicked
                                                ? playerData3?.TotalFoursODI
                                                : isClicked1
                                                    ? playerData3?.TotalFoursTournament
                                                    : playerData3.TotalFours,
                                            value4: isClicked
                                                ? playerData4?.TotalFoursODI
                                                : isClicked1
                                                    ? playerData4?.TotalFoursTournament
                                                    : playerData4.TotalFours,
                                        },
                                        {
                                            label: "6's",
                                            value1: isClicked
                                                ? playerData1?.TotalSixesODI
                                                : isClicked1
                                                    ? playerData1?.TotalSixesTournament
                                                    : playerData1.TotalSixes,
                                            value2: isClicked
                                                ? playerData2?.TotalSixesODI
                                                : isClicked1
                                                    ? playerData2?.TotalSixesTournament
                                                    : playerData2.TotalSixes,
                                            value3: isClicked
                                                ? playerData3?.TotalSixesODI
                                                : isClicked1
                                                    ? playerData3?.TotalSixesTournament
                                                    : playerData3.TotalSixes,
                                            value4: isClicked
                                                ? playerData4?.TotalSixesODI
                                                : isClicked1
                                                    ? playerData4?.TotalSixesTournament
                                                    : playerData4.TotalSixes,
                                        },
                                        {
                                            label: "Average",
                                            value1:
                                                (isClicked
                                                    ? parseInt(playerData1?.OdiScore) /
                                                    parseInt(playerData1?.TotalODIMatch)
                                                    : isClicked1
                                                        ? parseInt(playerData1?.TournamentScore) /
                                                        parseInt(playerData1?.TotalTournamentMatch)
                                                        : parseInt(playerData1?.TotalScore) /
                                                        parseInt(playerData1?.TotalMatches))
                                                    .toFixed(2) === "NaN"
                                                    ? ""
                                                    : (isClicked
                                                        ? parseInt(playerData1?.OdiScore) /
                                                        parseInt(playerData1?.TotalODIMatch)
                                                        : isClicked1
                                                            ? parseInt(playerData1?.TournamentScore) /
                                                            parseInt(playerData1?.TotalTournamentMatch)
                                                            : parseInt(playerData1?.TotalScore) /
                                                            parseInt(playerData1?.TotalMatches)).toFixed(2),
                                            value2:
                                                (isClicked
                                                    ? parseInt(playerData2?.OdiScore) /
                                                    parseInt(playerData2?.TotalODIMatch)
                                                    : isClicked1
                                                        ? parseInt(playerData2?.TournamentScore) /
                                                        parseInt(playerData2?.TotalTournamentMatch)
                                                        : parseInt(playerData2?.TotalScore) /
                                                        parseInt(playerData2?.TotalMatches)).toFixed(2) === "NaN"
                                                    ? ""
                                                    : (isClicked
                                                        ? parseInt(playerData2?.OdiScore) /
                                                        parseInt(playerData2?.TotalODIMatch)
                                                        : isClicked1
                                                            ? parseInt(playerData2?.TournamentScore) /
                                                            parseInt(playerData2?.TotalTournamentMatch)
                                                            : parseInt(playerData2?.TotalScore) /
                                                            parseInt(playerData2?.TotalMatches)).toFixed(2),
                                            value3:
                                                (isClicked
                                                    ? parseInt(playerData3?.OdiScore) /
                                                    parseInt(playerData3?.TotalODIMatch)
                                                    : isClicked1
                                                        ? parseInt(playerData3?.TournamentScore) /
                                                        parseInt(playerData3?.TotalTournamentMatch)
                                                        : parseInt(playerData3?.TotalScore) /
                                                        parseInt(playerData3?.TotalMatches)).toFixed(2) === "NaN"
                                                    ? ""
                                                    : (isClicked
                                                        ? parseInt(playerData3?.OdiScore) /
                                                        parseInt(playerData3?.TotalODIMatch)
                                                        : isClicked1
                                                            ? parseInt(playerData3?.TournamentScore) /
                                                            parseInt(playerData3?.TotalTournamentMatch)
                                                            : parseInt(playerData3?.TotalScore) /
                                                            parseInt(playerData3?.TotalMatches)).toFixed(2),
                                            value4:
                                                (isClicked
                                                    ? parseInt(playerData4?.OdiScore) /
                                                    parseInt(playerData4?.TotalODIMatch)
                                                    : isClicked1
                                                        ? parseInt(playerData4?.TournamentScore) /
                                                        parseInt(playerData4?.TotalTournamentMatch)
                                                        : parseInt(playerData4?.TotalScore) /
                                                        parseInt(playerData4?.TotalMatches)).toFixed(2) === "NaN"
                                                    ? ""
                                                    : (isClicked
                                                        ? parseInt(playerData4?.OdiScore) /
                                                        parseInt(playerData4?.TotalODIMatch)
                                                        : isClicked1
                                                            ? parseInt(playerData4?.TournamentScore) /
                                                            parseInt(playerData4?.TotalTournamentMatch)
                                                            : parseInt(playerData4?.TotalScore) /
                                                            parseInt(playerData4?.TotalMatches)).toFixed(2),
                                        },
                                    ].map((row, index) => {
                                        // Determine background color for Name and HQ rows
                                        const isHighlighted =
                                            row.label === "Name" ||
                                            row.label === "HQ" ||
                                            row.label === "Zone" ||
                                            row.label === "Runs Scored" ||
                                            row.label === "6's"; // Change these labels as needed

                                        return (
                                            <View
                                                key={index}
                                                style={[
                                                    styles.row3,
                                                    isHighlighted && styles.highlightedRow, // Apply background color for highlighted rows
                                                ]}
                                            >
                                                {/* Check if logos are available and render them */}
                                                {row.label === "Team" ? (
                                                    <View
                                                        style={{
                                                            flex: 1,
                                                            flexDirection: "row",
                                                            alignItems: "center",
                                                            justifyContent: "center"
                                                        }}
                                                    >
                                                         <Text style={[styles.headerItem]}>{row.label}</Text>
                                                        <Image
                                                            // source={row.logo1}
                                                            source={{ uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${row?.logo1?.replace(/\s+/g, '')}.png` }}
                                                            style={styles.logoStyle} // Add appropriate styles
                                                        />
                                                        <Text style={[styles.dataText, styles.dataLeft]}>
                                                            {row.value1}
                                                        </Text>
                                                        <Image
                                                            // source={row.logo1}
                                                            source={{ uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${row?.logo2?.replace(/\s+/g, '')}.png` }}
                                                            style={styles.logoStyle1} // Add appropriate styles
                                                        />
                                                        <Text style={[styles.dataText, styles.dataRight]}>
                                                            {row.value2}
                                                        </Text>
                                                       
                                                        <Image
                                                            // source={row.logo1}
                                                            source={{ uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${row?.logo3?.replace(/\s+/g, '')}.png` }}
                                                            style={styles.logoStyle3} // Add appropriate styles
                                                        />
                                                        <Text style={[styles.dataText, styles.dataRight]}>
                                                            {row.value3}
                                                        </Text>
                                                        <Image
                                                            // source={row.logo1}
                                                            source={{ uri: `file://${RNFS.DocumentDirectoryPath}/100x100/${row?.logo4?.replace(/\s+/g, '')}.png` }}
                                                            style={styles.logoStyle4} // Add appropriate styles
                                                        />
                                                        <Text style={[styles.dataText, styles.dataRight]}>
                                                            {row.value4}
                                                        </Text>
                                                    </View>
                                                ) : (
                                                    <>
                                                     <Text style={[styles.headerItem]}>{row.label}</Text>
                                                        <Text style={[styles.dataText, styles.dataLeft]}>
                                                            {row.value1}
                                                        </Text>
                                                       
                                                        <Text style={[styles.dataText, styles.dataRight]}>
                                                            {row.value2}
                                                        </Text>
                                                        <Text style={[styles.dataText, styles.dataRight]}>
                                                            {row.value3}
                                                        </Text>
                                                        <Text style={[styles.dataText, styles.dataRight]}>
                                                            {row.value4}
                                                        </Text>
                                                    </>
                                                )}
                                            </View>
                                        );
                                    })}
                                </>
                            ) : (
                                ""
                            )}
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    modalContentContainer: {
        flex: 1,
        justifyContent: "flex-end", // Ensures the modal content appears at the bottom
    },
    container: {
        flex: 1,
        // marginTop: Platform.OS === "ios" ? hp("5%") : hp("1%"),
        // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
        // paddingHorizontal: wp("1%"),
        // paddingVertical: Platform.OS === "ios" ? "-20%" : "2%",
        width: "100%",
        alignSelf: "center", // Center the view horizontally
        backgroundColor:
            Platform.OS === "ios" ? "rgba(76, 0, 196, 0.5)" : "rgba(76, 0, 196, 0.5)",
        // borderRadius: 10, // Optional: round corners for a cleaner look
    },
    highlightedRow: {
        backgroundColor: "rgba(240, 11, 81,0.3)", // Apply the background color for highlighted rows
    },
    dropdownItem: {
        padding: 10,
    },
    dropdownItemText: {
        fontSize: Platform.OS === 'ios' ? 12 : 16,
        color: "white",
    },
    container2: {
        flex: 1,
        // marginTop: Platform.OS === "ios" ? hp("5%") : hp("1%"),
        // marginBottom: Platform.OS === "ios" ? hp("2%") : hp("1%"),
        // paddingHorizontal: wp("1%"),
        // paddingVertical: Platform.OS === "ios" ? "-20%" : "2%",
        width: "100%",
        // alignSelf: "flex-end", // Center the view horizontally
        backgroundColor: "white",
        // backgroundColor:
        //   Platform.OS === "ios" ? "rgba(76, 0, 196, 0.5)" : "rgba(76, 0, 196, 0.5)",
        // borderRadius: 10, // Optional: round corners for a cleaner look
        // justifyContent: "space-between",
    },
    container1: {
        flex: 1,
        // padding: 10,
        width: wp("100%"),
        height: hp("85%"),
        // backgroundColor: "#f5f5f5",
    },
    table: {
        marginTop: 0,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        // borderBottomWidth: 1,
        // borderBottomColor: "#ddd",
        // marginTop: 8,
        // backgroundColor: "rgba(236, 240, 241,0.6)",
    },
    row3: {
        flexDirection: "row",
        // alignItems: "center",
        justifyContent: "space-between",
        padding: 12, // Spacing between rows
        borderBottomWidth: 1, // Optional: Adds a border for a table-like look
        borderColor: "#ccc",
        backgroundColor: "rgba(240, 11, 81,0.5)",
    },

    headerItem: {
        flex: 1, // Ensures the header stays in the center of the row
        // textAlign: "center",
        fontSize: 15,
        color: "purple",
        fontFamily: "Dosis-Bold",
    },
    searchBar: {
        padding: 10,
        width: Platform.OS === "ios" ? "90%" : "100%",
        borderWidth: 1,
        borderRadius: 10,
        fontSize: Platform.OS === 'ios' ? 12 : 16,
        marginBottom: 10,
        borderColor: "white",
        color: "white",
    },

    dataLeft: {
        flex: 1,
        // textAlign: "left", // Aligns the text to the left
        fontSize: 14,
        color: "purple",
    },

    dataRight: {
        flex: 1,
        // textAlign: "right", // Aligns the text to the right
        fontSize: 14,
        color: "purple",
    },
    row1: {
        // marginLeft: "24%",
        flex: 1,
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: 16,
        gap: 120
    },
    cell: {
        textAlign: "center",
        padding: 5,
        fontSize: Platform.OS === "ios" ? 12 : 12,
        color: "blue",
        fontWeight: "bold",
    },
    header1: {
        width: "40%",
        // borderBottomWidth: 1,
        // borderBottomColor: "#ccc",
    },
    headerText: {
        color: "#fff",
        fontWeight: "bold",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 10,
    },
    buttonContainer: {
        marginTop: 20,
        alignItems: "center",
        flex: 1,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    addPlayerButton: {
        backgroundColor: "#4c00c4",
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 10,
        marginTop: 10,
    },
    logoStyle: {
        width: 60,
        height: 60,
        marginLeft: 150
    },
    logoStyle1:{
        width: 60,
        height: 60,
        marginLeft: 30
    },
    logoStyle3:{
        width: 60,
        height: 60,
        marginLeft: 35
    },
    logoStyle4:{
        width: 60,
        height: 60,
        marginRight: -50
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
        textAlign: "center",
    },
    modalContainer: {
        flex: 1,
        // justifyContent: "flex-end",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        backgroundColor: "rgb(255, 0, 199)",
        padding: Platform.OS === 'ios' ? 20 : 40,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
        color: "white",
    },
    closeButton: {
        backgroundColor: "#f00",
        paddingVertical: 10,
        borderRadius: 10,
        marginTop: 20,
        alignItems: "center",
    },
    dropdownStyles: {
        width: Platform.OS === "ios" ? "90%" : "100%",
        maxHeight: 300, // Adjust this height to ensure at least 5 items are visible
        borderWidth: 1,
        borderRadius: 20,
        padding: 10,
        borderColor: "white",
        paddingBottom: 40
    },
    heading: {
        fontSize: 18,
        fontWeight: "bold",
        textAlign: "center",
        flex: 1, // Equal width for all columns
    },
    dataRow: {
        flex: 1,
        flexDirection: "row",
        // justifyContent: "space-between",
        // alignItems:"center",
        // width: "90%",
    },
    playerContainer: {
        flex: 1,
        alignItems: "center",
        // borderWidth: 2,
        // marginLeft: 20
    },
    playerContainer2: {
        flex: 1,
        alignItems: "center",
        // borderWidth: 2,
        // marginRight: 20
    },
    dataText: {
        fontSize: 14,
        // marginBottom: 10,
        color: "black",
        textAlign: "center",
        fontFamily: "Dosis-SemiBold",
        textTransform: "capitalize",
    },
    placeholder: {
        fontSize: 16,
        fontStyle: "italic",
        color: "gray",
    },
    gradient: {
        // paddingVertical: Platform.OS === 'ios' ? 10 : 10, // Adjust padding based on platform
        // paddingHorizontal: Platform.OS === 'ios' ? 30 : 30, // Adjust padding based on platform
        height: Platform.OS === 'ios' ? 40 : 40,
        padding: Platform.OS === 'ios' ? 0 : 10,
        alignItems: "center",
        justifyContent: "center",
        // borderRadius: Platform.OS === "ios" ? 10 : 10, // Different radius for gradient on Android
    },
});