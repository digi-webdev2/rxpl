import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  Image,
  Platform,
  Dimensions,
  StatusBar,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  BackHandler,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import io from 'socket.io-client';
import * as ImagePicker from 'react-native-image-picker';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import LinearGradient from 'react-native-linear-gradient';
import * as RNFS from 'react-native-fs';
// import LiveMatch from '../LiveScreens/LiveMatch';
// import UpcomingMatch from '../UpcomingScreens/UpcomingMatch';
// import PreviousMatch from '../PreviousScreens/PreviousMatch';
import {FloatingAction} from 'react-native-floating-action';
import FastImage from 'react-native-fast-image';
import {
  GestureHandlerRootView,
  PanGestureHandler,
  State,
} from 'react-native-gesture-handler';
import LiveMatch from '../LiveScreens/LiveMatch';
import UpcomingMatch from '../UpcomingScreens/UpcomingMatch';
import PreviousMatch from '../PreviousScreens/PreviousMatch';
import DeviceInfo from 'react-native-device-info';
import ThirdMonthMatches from '../CompanyMonths/ThirdMonth/ThirdMonthMatches';
import { firebase } from '@react-native-firebase/messaging';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

const Tab = createMaterialTopTabNavigator();
const {width: SCREEN_WIDTH} = Dimensions.get('window'); // For layout calculation

export default function ProfilePage({navigation}) {
  const SAFE_AREA_HEIGHT = SCREEN_HEIGHT - (StatusBar.currentHeight ?? 0);
  const [userData, setUserData] = useState({});
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';
  const [currentIndex, setCurrentIndex] = useState(0);
  // const [token, setToken] = useState("");
  const [tabIndex, setTabIndex] = useState(0); // Track active tab index
  const translateX = useRef(new Animated.Value(0)).current;

  const [tabIndex1, setTabIndex1] = useState(0); // Track active tab index
  const [modalVisibleLogout, setModalVisibleLogout] = useState(false);

  const getIndicatorStyle = () => ({
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: SCREEN_WIDTH / 3, // Divide by the number of tabs
    backgroundColor: '#DE3163',
    left: (SCREEN_WIDTH / 3) * tabIndex, // Position indicator
  });

  const getIndicatorStyle1 = () => ({
    position: 'absolute',
    bottom: 0,
    height: 4,
    width: SCREEN_WIDTH / 4, // Divide by the number of tabs
    backgroundColor: '#DE3163',
    left: (SCREEN_WIDTH / 4) * 120, // Position indicator
  });

  const CircularLayout = ({actions}) => {
    const radius = 50; // Fixed radius for circular arrangement
    const centerX = 100; // Fixed X position
    const centerY = 100; // Fixed Y position
    const totalItems = 3; // Keep total count fixed
    const angleStep = (2 * Math.PI) / totalItems; // Angle between items (always considering 3 positions)

    const predefinedPositions = [
      {x: centerX + radius * Math.cos(0), y: centerY + radius * Math.sin(0)},
      {
        x: centerX + radius * Math.cos(angleStep),
        y: centerY + radius * Math.sin(angleStep),
      },
      {
        x: centerX + radius * Math.cos(2 * angleStep),
        y: centerY + radius * Math.sin(2 * angleStep),
      },
    ];

    return (
      <View
        style={{
          width: 200, // Fixed size container
          height: 200,
          justifyContent: 'center',
          alignItems: 'center',
          position: 'absolute', // Keeps it fixed
          left: 50, // Adjust as needed
          top: 50,
        }}>
        {actions.map((action, index) => {
          const {x, y} = predefinedPositions[index]; // Pick position from predefined set

          return (
            <View
              key={index}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                backgroundColor: 'purple',
                width: 20,
                height: 20,
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text style={{color: 'white', fontSize: 10}}>{action?.name}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const [data, setData] = useState([]);
  useEffect(() => {
    if (data.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex(prevIndex => (prevIndex + 1) % data.length);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [currentIndex]);

  const handleNext = () => {
    setCurrentIndex(prevIndex =>
      prevIndex < data.length - 1 ? prevIndex + 1 : 0,
    );
  };

  const handlePrevious = () => {
    setCurrentIndex(prevIndex =>
      prevIndex > 0 ? prevIndex - 1 : data.length - 1,
    );
  };

  const handleSwipe = (event: any) => {
    const {translationX, state} = event.nativeEvent;

    if (state + 1 === State.END) {
      if (translationX < -20) {
        // Swipe left (Next Match)
        setCurrentIndex(prevIndex =>
          prevIndex < data.length - 1 ? prevIndex + 1 : 0,
        );
      } else if (translationX > 20) {
        // Swipe right (Previous Match)
        setCurrentIndex(prevIndex =>
          prevIndex > 0 ? prevIndex - 1 : data.length - 1,
        );
      }
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
        mass: 1,
        damping: 10,
        stiffness: 100,
        overshootClamping: false,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 2,
      }).start();
    }
  };

  const currentData = data[currentIndex];

  const [matchData, setMatchData] = useState([]);
  const [file, setFile] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [keyExtract, setKeyExtract] = useState('');

  const [userType, setUserType] = useState('');
  const [captainData, setCaptainData] = useState({});
  const [displayData, setDisplayData] = useState({
    TotalMatches: null,
    TotalScore: null,
    TotalSixes: null,
    TotalFours: null,
    BestScore: null,
  });
  const [isClicked, setIsClicked] = useState(false);
  const [isClicked1, setIsClicked1] = useState(false);
  const [odiMatchData, setOdiMatchData] = useState({});

  const [brandSelect, setBrandSelect] = useState('All');

  const [modalVisible1, setModalVisible1] = useState(false);
  const [modalVisible2, setModalVisible2] = useState(false);
  const [modalVisible3, setModalVisible3] = useState(false);

  const [modalVisibleNew, setModalVisibleNew] = useState(false);
  const [modalVisibleErr, setModalVisibleErr] = useState(false);

  const [popUpValues, setPopupValues] = useState([]);

  const [tabKey, setTabKey] = useState(Date.now());

  const actions = popUpValues
    .filter(item => item?.popupStatus === 'true') // Only include items with popupStatus === "true"
    .map((item, index) => ({
      text: item?.popupText,
      name: item?.popupText,
      position: index + 1, // Ensures correct order
      buttonSize: 20,
      color: 'purple',
      // textElevation: 10,
    }));

  const closeModal = () => {
    setModalVisibleNew(false);
  };
  const closeModal1 = () => {
    setModalVisibleErr(false);
  };

  const closeModalNew = () => {
    setModalVisible1(false);
    // navigation.dispatch(
    //   CommonActions.reset({
    //     index: 0,
    //     routes: [{ name: 'SplashPage' }], // Only the SplashPage route remains in the stack
    //   }),
    // );
    navigation.navigate('SplashPage');
  };

  useEffect(() => {
    if (
      popUpValues.filter(
        item => item?.popupStatus === 'true' && item?.popupText === 'Upcoming',
      )
    ) {
      setModalVisible1(true);
    } else if (
      popUpValues.filter(
        item => item?.popupStatus === 'true' && item?.popupText === 'MOM',
      )
    ) {
      setModalVisible2(true);
    } else if (
      popUpValues.filter(
        item => item?.popupStatus === 'true' && item?.popupText === 'MOM',
      )
    ) {
      setModalVisible3(true);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const mrId = detailsParse?.ObjmrId;
        if (!mrId) throw new Error('Invalid user details format');

        // Fetch initial data
        const response = await axios.get(`${socketUrl}/api/profile/${mrId}`);
        if (response.data?.data?.[0]) {
          setUserData(response.data.data[0]);
          setDisplayData({
            TotalMatches: response.data.data[0]?.MrScoreEachMatch.length || 0,
            TotalScore: response.data.data[0]?.TotalScore || 0,
            TotalSixes: response.data.data[0]?.TotalSixes || 0,
            TotalFours: response.data.data[0]?.TotalFours || 0,
            BestScore: response.data.data[0]?.BestScore || 0,
          });
        } else {
          throw new Error('No user data found in API response');
        }
      } catch (error) {
        console.error('Error fetching data:', error.message || error);
      }
    };

    // Fetch initial data when the component mounts
    fetchData();

    // Establish socket connection
    const socket = io(socketUrl);

    // Listen for the "Scores_Updated" event
    socket.on('Scores_Updated', updatedData => {
      if (userData && userData._id === updatedData._id) {
        setUserData(prevUserData => ({
          ...prevUserData,
          TotalMatches: updatedData.TotalMatches,
          TotalScore: updatedData.TotalScore,
          TotalSixes: updatedData.TotalSixes,
          TotalFours: updatedData.TotalFours,
          BestScore: updatedData.BestScore,
        }));
      }
    });
    // Clean up the socket connection when the component unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchData1 = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const mrId = detailsParse?.ObjmrId;

        if (!mrId) throw new Error('Invalid user details format');

        if (detailsParse?.userType === 'Mr') {
          const response = await axios.get(
            `${socketUrl}/api/getLastMatchResult/${mrId}`,
          );

          const allResults = response.data.matchResults.flatMap(
            match => match.results,
          ); // Flatten the `results` array

          // Get today's date in dd-mm-yyyy format
          const today = new Date();
          const formattedToday = `${String(today.getDate()).padStart(
            2,
            '0',
          )}-${String(today.getMonth() + 1).padStart(
            2,
            '0',
          )}-${today.getFullYear()}`;

          // Filter the results
          const filteredResults = allResults
            .filter(
              result => result.startDate && result.startDate !== formattedToday,
            )
            .slice()
            .reverse();
          setMatchData(filteredResults); // Update the match data with filtered results
          setRefreshKey(prevKey => prevKey + 1); // Refresh the component
        } else {
          const response = await axios.get(
            `${socketUrl}/api/captainLastMatchResult/${mrId}`,
          );

          const allResults = response.data.results;
          // Get today's date in dd-mm-yyyy format
          const today = new Date();
          const formattedToday = `${String(today.getDate()).padStart(
            2,
            '0',
          )}-${String(today.getMonth() + 1).padStart(
            2,
            '0',
          )}-${today.getFullYear()}`;
          const filteredResults = allResults
            .filter(
              result => result.startDate && result.startDate !== formattedToday,
            )
            .slice();

          setMatchData(filteredResults);
          setRefreshKey(prevKey => prevKey + 1);
        }
      } catch (error) {
        // console.error("Error fetching data:", error.message || error);
      }
    };

    fetchData1();
  }, []);

  useEffect(() => {
    const profileImage = async () => {
      try {
        if (!userData?.profileImage) return;

        const getImage = await axios.get(
          `https://somprazquiz.digilateral.com/downloadObjectrx/${userData.profileImage}`,
        );
        const imageUrl = getImage?.data?.downloadUrl?.url;

        if (imageUrl) {
          setImageUrl(imageUrl); // Mark image as fetched
        }
      } catch (error) {
        // console.error("Error fetching profile image:", error);
      }
    };

    profileImage();
  }, [refreshKey]);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');
        const detailsParse = JSON.parse(details);
        setUserType(detailsParse?.userType);

        if (detailsParse?.userType !== 'Mr') {
          const result = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getCaptainDetails/${detailsParse?.ObjmrId}`,
          );
          setCaptainData(result.data);
        }
      } catch (error: any) {
        // console.log(error.message);
      }
    };
    fetchRole();
  }, []);

  useEffect(async () => {
    const details = await AsyncStorage.getItem('user-details');
    if (!details) throw new Error('No user details found in AsyncStorage');
    const detailsParse = JSON.parse(details);
    const companyName = detailsParse?.BUSINESSUNIT;
    if (companyName !== 'NPL') {
      const fetchPopStatus = async () => {
        try {
          const response = await axios.get(
            'https://dev.admin.rxpl.digilateral.com/api/getAllPopup',
          );
          setPopupValues(response.data.data);
        } catch (error) {
          console.log(error);
        }
      };
      fetchPopStatus();
      const socket = io('https://dev.admin.rxpl.digilateral.com');
      socket.on('popupUpdated', updatedData => {
        setPopupValues(updatedData);
      });
    }
  }, []);

  const renderItem = ({item}) => {
    const isWin = item.result === 'win' || item.result === 'Win';
    const isDraw = item.result === 'Draw' || item.result === 'draw';
    const isPresent = item.present;

    return (
      <View style={styles.container}>
        <ImageBackground
          source={
            isWin
              ? require('../../assets/winImg.png')
              : isDraw
              ? require('../../assets/drawImg.png')
              : require('../../assets/lossImg.png')
          }
          style={styles.circle}>
          <Text
            style={[
              styles.text,
              {
                fontSize:
                  (isPresent === 'teamA' &&
                    item.teamAScore?.toString().length > 2) ||
                  (isPresent === 'teamB' &&
                    item.teamBScore?.toString().length > 2)
                    ? 11
                    : 14, // Default size 14, reduce to 11 if more than 2 digits
              },
            ]}>
            {isPresent === 'teamA'
              ? item.teamAScore || 0
              : isPresent === 'teamB'
              ? item.teamBScore || 0
              : '0'}
          </Text>
        </ImageBackground>
      </View>
    );
  };

  const renderItem1 = ({item}) => {
    const isWin = item.result === 'win' || item.result === 'Win';
    const isDraw = item.result === 'Draw' || item.result === 'draw';
    const isPresent = item.present;

    return (
      <View style={styles.container}>
        <ImageBackground
          source={
            isWin
              ? require('../../assets/winImg.png')
              : isDraw
              ? require('../../assets/drawImg.png')
              : require('../../assets/lossImg.png')
          }
          style={styles.circle}>
          <Text
            style={[
              styles.text,
              {
                fontSize:
                  (isPresent === 'teamA' &&
                    item.teamAScore?.toString().length > 2) ||
                  (isPresent === 'teamB' &&
                    item.teamBScore?.toString().length > 2)
                    ? 14
                    : 18, // Default size 14, reduce to 11 if more than 2 digits
              },
            ]}>
            {isPresent === 'teamA'
              ? item.teamAScore || 0
              : isPresent === 'teamB'
              ? item.teamBScore || 0
              : '0'}
          </Text>
        </ImageBackground>
      </View>
    );
  };

  const renderItemAdmin = ({item}) => {
    return (
      <View style={styles.container}>
        <ImageBackground
          source={
            item.Score < 0
              ? require('../../assets/lossImg.png')
              : require('../../assets/drawImg.png')
          }
          style={styles.circle}>
          <Text
            style={[
              styles.text,
              {
                fontSize: item?.Score?.length?.toString() > 2 ? 12 : 11, // Default size 14, reduce to 11 if more than 2 digits
              },
            ]}>
            {Math.abs(item.Score)}
          </Text>
        </ImageBackground>
      </View>
    );
  };

  const renderItemAdmin1 = ({item}) => {
    return (
      <View style={styles.container}>
        <ImageBackground
          source={
            item.Score < 0
              ? require('../../assets/lossImg.png')
              : require('../../assets/drawImg.png')
          }
          style={styles.circle}>
          <Text
            style={[
              styles.text,
              {
                fontSize: item.Score.length.toString() ? 14 : 18, // Default size 14, reduce to 11 if more than 2 digits
              },
            ]}>
            {Math.abs(item.Score)}
          </Text>
        </ImageBackground>
      </View>
    );
  };

  const pickImage = async () => {
    try {
      const Id = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(Id);
      const mrId = detailsParse.ObjmrId;

      // Launch the camera
      const result = await ImagePicker.launchCamera({
        mediaType: 'photo', // Only images
        includeBase64: true, // Include Base64 encoded image data
        maxWidth: 800, // Adjust the width as needed
        maxHeight: 600, // Adjust the height as needed
      });

      if (result.didCancel) {
        // If the user cancels the camera, do nothing
        return;
      }

      if (result.assets && result.assets[0].uri) {
        const imageUri = result.assets[0].uri;
        setFile(imageUri);
        setImageUrl(imageUri);

        const uriParts = imageUri.split('.');
        const fileExtension = uriParts[uriParts.length - 1];
        const fileName = `ProfilePhoto_${mrId}.${fileExtension}`;
        const mimeType = `image/${fileExtension}`;

        // Get presigned URL for S3 upload
        const {data: presignedData} = await axios.post(
          'https://somprazquiz.digilateral.com/getPresignedUrlrx',
          {
            fileName: fileName,
            fileType: mimeType,
          },
        );

        const {uploadUrl, key} = presignedData;
        setKeyExtract(key);

        // Read the file using react-native-fs (Base64 encoding)
        const fileData = await RNFS.readFile(imageUri, 'base64'); // Read the file in Base64 format

        const byteArray = Uint8Array.from(atob(fileData), char =>
          char.charCodeAt(0),
        );

        // Upload the file to S3 using fetch (Base64 encoded data)
        await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': mimeType, // Set content type explicitly
          },
          body: byteArray, // Send the Base64 encoded file data
        });

        // Update the backend with the S3 image key
        await axios.post(`https://dev.admin.rxpl.digilateral.com/api/ProfilePhoto/${mrId}`, {
          imageKey: key,
        });

        setRefreshKey(prevKey => prevKey + 1);
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  };

  const pickImageFromGallary = async () => {
    try {
      // Open gallery to pick an image
      const result = await ImagePicker.launchImageLibrary({
        mediaTypes: ImagePicker.MediaTypeOptions, // Specify media type as Images
        allowsEditing: true, // Allow editing the image
        aspect: [4, 3], // Aspect ratio
        quality: 1, // High quality
      });

      // Check if user picked an image
      if (result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;

        // Get user details from AsyncStorage
        const Id = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(Id);
        const mrId = detailsParse.ObjmrId;

        setFile(imageUri); // Update state with the selected image URI
        setImageUrl(imageUri);

        // Extract file extension and prepare file name
        const uriParts = imageUri.split('.');
        const fileExtension = uriParts[uriParts.length - 1];
        const fileName = `ProfilePhoto_${mrId}.${fileExtension}`;
        const mimeType = result.assets[0].type || `image/${fileExtension}`;

        // Get presigned URL for S3 upload
        const {data: presignedData} = await axios.post(
          'https://somprazquiz.digilateral.com/getPresignedUrlrx',
          {
            fileName: fileName,
            fileType: mimeType,
          },
        );

        const {uploadUrl, key} = presignedData;
        setKeyExtract(key);

        // Upload the file to S3 using PUT method
        const response = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': mimeType,
          },
          body: {
            uri: imageUri,
            type: mimeType,
            name: fileName,
          },
        });

        // Check if the upload was successful
        if (!response.ok) {
          throw new Error('Failed to upload the file to S3');
        }

        // After successful upload, send the image key to the server
        await axios.post(`https://dev.admin.rxpl.digilateral.com/api/ProfilePhoto/${mrId}`, {
          imageKey: key,
        });

        // Trigger a refresh
        setRefreshKey(prevKey => prevKey + 1);
      } else {
        console.log('User canceled the image picker');
      }
    } catch (error) {
      setModalVisibleErr(true);
      // console.error('Error picking image:', error);
      // Alert.alert('Error', 'An error occurred while uploading the image.');
    }
  };

  const handleDeletePhoto = async () => {
    try {
      keyExtract
        ? await axios.delete(
            `https://somprazquiz.digilateral.com/deleteObjectrx/${keyExtract}`,
          )
        : await axios.delete(
            `https://somprazquiz.digilateral.com/deleteObjectrx/${userData?.profileImage}`,
          );
      setModalVisible(false);
      setFile(null);
      setImageUrl('https://digilateral.com/images/playerImg.png');
      setModalVisibleNew(true);
      // Alert.alert('Profile Photo Deleted Success');
    } catch (error) {
      console.log(userData?.profileImage);
      // Alert.alert('File not found');
      setModalVisibleErr(true);
    }
  };

  // const [fontsLoaded] = useFonts({
  //   "Dosis-SemiBold": require("../../Dosis/Dosis-SemiBold.ttf"),
  //   "Dosis-Bold": require("../../Dosis/Dosis-Bold.ttf"),
  //   "Dosis-Medium": require("../../Dosis/Dosis-Medium.ttf"),
  // });

  // if (!fontsLoaded) {
  //   // Show a loading spinner while fonts are being loaded
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }

  const [checkMatchType, setMatchType] = useState(false);
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [companyName, setCompanyName] = useState('');
  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;
        setCompanyName(CompanyName);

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

  // function formatMonthYear(fullMonthYear) {
  //   console.log(fullMonthYear);
  //   // Define a mapping of month names to their numerical equivalents
  //   const monthMap = {
  //     January: '01',
  //     February: '02',
  //     March: '03',
  //     April: '04',
  //     May: '05',
  //     June: '06',
  //     July: '07',
  //     August: '08',
  //     September: '09',
  //     October: '10',
  //     November: '11',
  //     December: '12',
  //   };

  //   // Split input into month name and year
  //   const [monthName, year] = fullMonthYear.split(' ');

  //   // Get the numerical month value
  //   const monthNumber = monthMap[monthName];

  //   if (!monthNumber) {
  //     throw new Error('Invalid month name1');
  //   }

  //   // Create a date object using a standard format (YYYY-MM-DD)
  //   const date = new Date(`${year}-${monthNumber}-01`);

  //   // Format the date to "Apr-25"
  //   return new Intl.DateTimeFormat('en-US', {
  //     month: 'short',
  //     year: '2-digit',
  //   }).format(date);
  // }
  function formatMonthYear(fullMonthYear) {
    const cleanInput = fullMonthYear.trim();

    // Bypass formatting if it's a quarter
    if (['Q1', 'Q2', 'Q3', 'Q4'].includes(cleanInput)) {
      return cleanInput;
    }

    const [monthName, year] = cleanInput.split(' ');
    const monthMap = {
      January: '01',
      February: '02',
      March: '03',
      April: '04',
      May: '05',
      June: '06',
      July: '07',
      August: '08',
      September: '09',
      October: '10',
      November: '11',
      December: '12',
    };

    const monthNumber = monthMap[monthName];

    if (!monthNumber || !year) {
      console.warn('Invalid month format:', fullMonthYear);
      return fullMonthYear; // fallback safely
    }

    const date = new Date(`${year}-${monthNumber}-01`);

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: '2-digit',
    }).format(date);
  }

  const openModal = () => {
    setModalVisible1(true); // Open modal
  };

  const openModal1 = () => {
    setModalVisible2(true); // Open modal
  };

  const openModal2 = () => {
    setModalVisible2(true); // Open modal
  };

  const handleGetOdiMatch = async () => {
    try {
      setIsClicked(true);
      setIsClicked1(false);
      const details = await AsyncStorage.getItem('user-details');
      if (!details) throw new Error('No user details found in AsyncStorage');

      const detailsParse = JSON.parse(details);
      const mrId = detailsParse?.ObjmrId;
      const companyName = detailsParse?.BusinessUnit;
      if (!mrId) throw new Error('Invalid user details format');
      if (companyName === 'NPL') {
        setBrandSelect('Nucoxia');
        await AsyncStorage.setItem('Brand1Data', 'Nucoxia');
        await AsyncStorage.removeItem('Brand2Data');
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getOdiMatchDataNpl/${mrId}`,
        );
        setOdiMatchData(response.data.data);
        setDisplayData({
          TotalMatches: response.data.data?.TotalMatches || 0,
          TotalScore: response.data.data?.TotalScore || 0,
          TotalSixes: response.data.data?.TotalSixes || 0,
          TotalFours: response.data.data?.TotalFours || 0,
          BestScore: response.data.data?.BestScore || 0,
        });
      } else {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getOdiMatchData/${mrId}`,
        );
        setOdiMatchData(response.data.data);
        setDisplayData({
          TotalMatches: response.data.data?.TotalMatches || 0,
          TotalScore: response.data.data?.TotalScore || 0,
          TotalSixes: response.data.data?.TotalSixes || 0,
          TotalFours: response.data.data?.TotalFours || 0,
          BestScore: response.data.data?.BestScore || 0,
        });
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
      if (!details) throw new Error('No user details found in AsyncStorage');

      const detailsParse = JSON.parse(details);
      const mrId = detailsParse?.ObjmrId;
      const companyName = detailsParse?.BusinessUnit;
      if (!mrId) throw new Error('Invalid user details format');

      if (companyName === 'NPL') {
        setBrandSelect('ONG');
        await AsyncStorage.setItem('Brand2Data', 'ONG');
        await AsyncStorage.removeItem('Brand1Data');
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getTournamentMatchDataNpl/${mrId}`,
        );
        setDisplayData({
          TotalMatches: response.data.data?.Matches || 0,
          TotalScore: response.data.data?.Runs || 0,
          TotalSixes: response.data.data?.TotalSixes || 0,
          TotalFours: response.data.data?.TotalFours || 0,
          BestScore: response.data.data?.BestScore || 0,
        });
      } else {
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getTournamentMatchData/${mrId}`,
        );
        setDisplayData({
          TotalMatches: response.data.data?.Matches || 0,
          TotalScore: response.data.data?.Runs || 0,
          TotalSixes: response.data.data?.TotalSixes || 0,
          TotalFours: response.data.data?.TotalFours || 0,
          BestScore: response.data.data?.BestScore || 0,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchData = async () => {
    try {
      setIsClicked(false);
      setIsClicked1(false);
      setBrandSelect('All');
      await AsyncStorage.removeItem('Brand1Data');
      await AsyncStorage.removeItem('Brand2Data');
      const details = await AsyncStorage.getItem('user-details');
      if (!details) throw new Error('No user details found in AsyncStorage');

      const detailsParse = JSON.parse(details);
      const mrId = detailsParse?.ObjmrId;
      if (!mrId) throw new Error('Invalid user details format');

      // Fetch initial data
      const response = await axios.get(`${socketUrl}/api/profile/${mrId}`);
      if (response.data?.data?.[0]) {
        setUserData(response.data.data[0]);
        setDisplayData({
          TotalMatches: response.data.data[0]?.MrScoreEachMatch.length || 0,
          TotalScore: response.data.data[0]?.TotalScore || 0,
          TotalSixes: response.data.data[0]?.TotalSixes || 0,
          TotalFours: response.data.data[0]?.TotalFours || 0,
          BestScore: response.data.data[0]?.BestScore || 0,
        });
      } else {
        throw new Error('No user data found in API response');
      }
    } catch (error) {
      console.error('Error fetching data:', error.message || error);
    }
  };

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
        const filteredData = response.data.filter(item => {
          const itemStartDate = parseDate(item.startDate);
          const todayDate = parseDate(formattedToday);

          return itemStartDate > todayDate; // Excludes today's date and earlier
        });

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
      }
    });

    // Clean up the socket connection when component unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

  const [imageExists, setImageExists] = useState(false);
  const teamName =
    userData?.TEAMNAME?.replace(/\s+/g, '') ||
    userData?.TeamName?.replace(/\s+/g, '') ||
    ''; // Remove spaces
  const captainTeamName = currentData?.teamA || currentData?.teamB || '';
  const folder200x200 = `${RNFS.DocumentDirectoryPath}/200x200`;
  const folder100x100 = `${RNFS.DocumentDirectoryPath}/100x100`;
  const filePath = `${folder200x200}/${teamName}.png`;
  const filePath2 = `${folder200x200}/${captainTeamName}.png`;

  useEffect(() => {
    const checkImageExists = async () => {
      try {
        const exists = await RNFS.exists(filePath);
        setImageExists(true);
      } catch (error) {
        console.error('Error checking file:', error);
        setImageExists(false);
      }
    };
    checkImageExists();
  }, []);

  const [companyMonthAdmin, setCompanyMonthAdmin] = useState(false);
  const [allCompanyMonth, setAllCompanyMonth] = useState([]);
  const [matchDataAdmin, setMatchDataAdmin] = useState([]);

  useEffect(() => {
    const fetchData1 = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const mrId = detailsParse?.ObjmrId;

        if (!mrId) throw new Error('Invalid user details format');

        if (detailsParse?.userType === 'Mr') {
          const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getAdminUploadLastMatchResults/${mrId}`,
          );
          setMatchDataAdmin(response?.data?.data);
        }
      } catch (error) {
        // console.error("Error fetching data:", error.message || error);
      }
    };

    fetchData1();
  }, []);

  useEffect(() => {
    const fetchApiData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse?.BusinessUnit;
        const getDetails = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllCompanyMonths/${CompanyName}`,
        );
        setCompanyMonthAdmin(getDetails?.data?.data[0]?.isProvide);
        setAllCompanyMonth(getDetails?.data?.data[0]?.Months);
      } catch (error) {
        console.log('Error', error);
      }
    };
    fetchApiData();
  }, []);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/bgImage1.png')} // Replace with your background image path
        style={{flex: 1}}
        resizeMode="cover">
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView style={{flex: 1}}>
          {DeviceInfo.getDeviceType() === 'Tablet' ? (
            <LinearGradient
              colors={['rgba(76, 0, 196, 0.4)', 'rgba(240, 11, 81, 0.4)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}} // Ending on the right
              style={styles.formContainer}>
              <View
                style={{
                  padding: Platform.OS === 'ios' ? 10 : 0,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <View
                  style={{flexDirection: 'row', gap: 4, alignItems: 'center'}}>
                  <TouchableOpacity onPress={() => setModalVisible(true)}>
                    {file ? (
                      <View
                        style={
                          {
                            //  flexDirection: "row",
                            //  justifyContent: "center",
                            //  alignItems: "center",
                            //  padding: 20,
                            //  height: 170,
                            //  marginBottom: 20,
                            //  zIndex: 2,
                            //  backgroundColor: "rgba(255,255,255,0.6)",
                          }
                        }>
                        <Image
                          source={{uri: imageUrl, cache: 'only-if-cached'}}
                          style={styles.image}
                        />
                      </View>
                    ) : (
                      <Image
                        source={
                          imageUrl
                            ? {uri: imageUrl}
                            : require('../../assets/playerImg.png')
                        } // Replace with your image path
                        style={styles.image}
                        resizeMode="cover"
                      />
                    )}
                  </TouchableOpacity>

                  {/* Modal to View Profile Photo Starts */}
                  <Modal
                    visible={modalVisible}
                    transparent={true}
                    animationType="fade"
                    supportedOrientations={['portrait', 'landscape']}
                    onRequestClose={() => setModalVisible(false)}>
                    <View style={styles.modalBackground}>
                      <View style={styles.modalContainer}>
                        <Image
                          source={
                            imageUrl
                              ? {uri: imageUrl}
                              : require('../../assets/playerImg.png')
                          }
                          style={styles.profilePhoto}
                          resizeMode="cover"
                        />

                        <View
                          style={[
                            styles.closeButton,
                            {
                              // width: Platform.select({
                              //   ios: 250,
                              //   android: 150,
                              // }),
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              gap: 40,
                              alignItems: 'center',
                            },
                          ]}>
                          <TouchableOpacity onPress={pickImage}>
                            <FontAwesome5
                              name="camera"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={pickImageFromGallary}>
                            <FontAwesome
                              name="photo"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={handleDeletePhoto}>
                            <MaterialIcons
                              name="delete"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setModalVisible(false)}>
                            <MaterialIcons
                              name="cancel"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </Modal>
                  {/* Modal to View Profile Photo Ends*/}

                  <View>
                    <Text
                      style={{
                        fontSize: 30,
                        color: 'purple',
                        letterSpacing: 1,
                        fontWeight: 400,
                        fontFamily: 'Dosis-Bold',
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      {userData?.USERNAME ||
                        userData?.BDMName ||
                        userData?.SLMName ||
                        userData?.TLMName}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      {userType === 'Mr' ? (
                        <Text>Sales Executive</Text>
                      ) : userType === 'Flm' ? (
                        <Text>Area Manager</Text>
                      ) : userType === 'Slm' ? (
                        <Text>Regional Manager</Text>
                      ) : userType === 'Tlm' ? (
                        <Text>Zonal Manager</Text>
                      ) : (
                        ''
                      )}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        // textTransform: "capitalize",
                        width: 200,
                      }}>
                      HQ:{' '}
                      {userData?.HQ
                        ? userData.HQ.charAt(0).toUpperCase() +
                          userData.HQ.slice(1).toLowerCase()
                        : ''}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      Region: {userData?.REGION}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      Zone: {userData?.ZONE}
                    </Text>
                  </View>
                  <View style={{flexDirection: 'column'}}>
                    {imageExists ? (
                      <Image
                        // source={
                        //   teamLogos[userData?.TEAMNAME] ||
                        //   teamLogos[userData?.TeamName]
                        // }
                        source={{
                          uri: `file://${filePath}` || `file://${filePath2}`,
                        }}
                        style={{
                          width: 140, // Adjust as per requirement
                          height: 140,
                          resizeMode: 'contain',
                          marginTop: 10,
                        }}
                      />
                    ) : (
                      <Text
                        style={{
                          fontSize: Platform.OS === 'ios' ? 18 : 18,
                          color: 'white',
                          fontWeight: 200,
                          fontFamily: 'Dosis-Bold',
                        }}>
                        {userData?.TEAMNAME || userData?.TeamName}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.rowContainer}>
                  {userType !== 'Mr' ? (
                    ''
                  ) : checkMatchType ? (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: Platform.OS === 'ios' ? '60%' : '55%',
                        // alignContent: "center",
                        // gap: 10,
                        // marginLeft: Platform.OS === 'ios' ? "5%" : 0,
                        // marginRight: 4,
                        marginTop: Platform.OS === 'ios' ? 4 : 10,
                        marginBottom: Platform.OS === 'ios' ? 10 : 4,
                      }}>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: 'bold',
                          color: isClicked ? 'blue' : 'white',
                        }}
                        onPress={handleGetOdiMatch}>
                        {text1}
                      </Text>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: 'bold',
                          color: isClicked1 ? 'blue' : 'white',
                        }}
                        onPress={handleGetTournamentMatch}>
                        {text2}
                      </Text>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: 'bold',
                          color: !isClicked1 && !isClicked ? 'blue' : 'white',
                        }}
                        onPress={fetchData}>
                        All
                      </Text>
                    </View>
                  ) : (
                    ''
                  )}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: 420,
                      backgroundColor: 'rgba(76, 0, 196, 0.3)', // Background color for this row
                      paddingVertical: 3,
                      marginTop: userType !== 'Mr' ? 10 : 0,
                    }}>
                    <Text
                      style={[
                        styles.tableCell,
                        {fontFamily: 'Dosis-Medium', fontSize: 17},
                      ]}>
                      Matches
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {fontFamily: 'Dosis-Medium', fontSize: 17},
                      ]}>
                      {userType !== 'Mr' ? <Text>Won</Text> : <Text>Runs</Text>}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {fontFamily: 'Dosis-Medium', fontSize: 17},
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>Lost</Text>
                      ) : (
                        <Text>Best</Text>
                      )}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: 420,
                      backgroundColor: 'rgba(76, 0, 196, 0.3)', // Match the above row's background
                      paddingVertical: 15,
                    }}>
                    <Text
                      style={[
                        styles.tableCell,
                        {
                          fontSize: 18,
                          fontWeight: 300,
                          fontFamily: 'Dosis-Bold',
                        },
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>{captainData?.TotalMatches}</Text>
                      ) : (
                        <Text>{displayData?.TotalMatches}</Text>
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {
                          fontSize: 18,
                          fontWeight: 300,
                          fontFamily: 'Dosis-Bold',
                        },
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>{captainData?.userWinCount}</Text>
                      ) : (
                        <Text>{displayData?.TotalScore}</Text>
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {
                          fontSize: 18,
                          fontWeight: 300,
                          fontFamily: 'Dosis-Bold',
                        },
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>{captainData?.userLossCount}</Text>
                      ) : (
                        <Text>{displayData?.BestScore}</Text>
                      )}
                    </Text>
                  </View>

                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: 420,
                      backgroundColor: 'rgba(76, 0, 196, 0.2)', // Different background color for this row
                      paddingVertical: 15,
                      // paddingTop: 8,
                    }}>
                    <Text
                      style={[
                        styles.tableCell,
                        {fontFamily: 'Dosis-Medium', fontSize: 17},
                      ]}>
                      {userType !== 'Mr' ? <Text>Draw</Text> : <Text>6s</Text>}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {fontFamily: 'Dosis-Medium', fontSize: 17},
                      ]}>
                      {userType !== 'Mr' ? <Text>W/L</Text> : <Text>4s</Text>}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {fontFamily: 'Dosis-Medium', fontSize: 17},
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>Win%</Text>
                      ) : (
                        <Text>Avg.</Text>
                      )}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: 420,
                      backgroundColor: 'rgba(76, 0, 196, 0.2)', // Match the above row's background
                      paddingVertical: 3,
                    }}>
                    <Text
                      style={[
                        styles.tableCell,
                        {
                          fontSize: 18,
                          fontWeight: 300,
                          fontFamily: 'Dosis-Bold',
                        },
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>{captainData?.userDrawCount}</Text>
                      ) : (
                        <Text>{displayData?.TotalSixes}</Text>
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {
                          fontSize: 18,
                          fontWeight: 300,
                          fontFamily: 'Dosis-Bold',
                        },
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>
                          {captainData?.userLossCount === '0' ||
                          parseInt(captainData?.userLossCount) === 0
                            ? '0'
                            : parseFloat(
                                parseInt(captainData?.userWinCount) /
                                  parseInt(captainData?.userLossCount) || '0',
                              ).toFixed(2)}
                        </Text>
                      ) : (
                        <Text>{displayData?.TotalFours}</Text>
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.tableCell,
                        {
                          fontSize: 18,
                          fontWeight: 300,
                          fontFamily: 'Dosis-Bold',
                        },
                      ]}>
                      {userType !== 'Mr' ? (
                        <Text>
                          {parseFloat(
                            (parseInt(captainData?.userWinCount) /
                              parseInt(captainData?.TotalMatches)) *
                              100 || '0',
                          ).toFixed(1)}
                          %
                        </Text>
                      ) : (
                        <Text>
                          {' '}
                          {parseInt(
                            displayData?.TotalScore / displayData?.TotalMatches,
                          ) || '0'}
                        </Text>
                      )}
                    </Text>
                  </View>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: Platform.OS === 'ios' ? 10 : 0,
                  marginLeft: 50,
                }}>
                <Text
                  style={{
                    color: 'white',
                    fontSize: Platform.OS === 'ios' ? 16 : 18,
                    fontWeight: 400,
                    fontFamily: 'Dosis-Medium',
                    marginTop: Platform.OS === 'ios' ? 4 : 10,
                  }}>
                  {companyMonthAdmin ? 'Last 3 Matches' : 'Last 5 Matches'}
                </Text>
                <FlatList
                  data={companyMonthAdmin ? matchDataAdmin : matchData}
                  renderItem={
                    companyMonthAdmin ? renderItemAdmin1 : renderItem1
                  }
                  contentContainerStyle={styles.flatListContentIpad}
                  // keyExtractor={(item) => item._id}
                />
              </View>
            </LinearGradient>
          ) : (
            <LinearGradient
              colors={['rgba(76, 0, 196, 0.4)', 'rgba(240, 11, 81, 0.4)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}} // Ending on the right
              style={styles.formContainer}>
              <View
                style={{
                  padding: Platform.OS === 'ios' ? 12 : 0,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <View
                  style={{flexDirection: 'row', gap: 4, alignItems: 'center'}}>
                  <TouchableOpacity onPress={() => setModalVisible(true)}>
                    {file ? (
                      <View
                        style={
                          {
                            //  flexDirection: "row",
                            //  justifyContent: "center",
                            //  alignItems: "center",
                            //  padding: 20,
                            //  height: 170,
                            //  marginBottom: 20,
                            //  zIndex: 2,
                            //  backgroundColor: "rgba(255,255,255,0.6)",
                          }
                        }>
                        <Image
                          source={{uri: imageUrl, cache: 'only-if-cached'}}
                          style={styles.image}
                        />
                      </View>
                    ) : (
                      <Image
                        source={
                          imageUrl
                            ? {uri: imageUrl}
                            : require('../../assets/playerImg.png')
                        } // Replace with your image path
                        style={styles.image}
                        resizeMode="cover"
                      />
                    )}
                  </TouchableOpacity>


                  {/* Modal to View Profile Photo Starts */}
                  <Modal
                    visible={modalVisible}
                    transparent={true}
                    animationType="fade"
                    supportedOrientations={['portrait', 'landscape']}
                    onRequestClose={() => setModalVisible(false)}>
                    <View style={styles.modalBackground}>
                      <View style={styles.modalContainer}>
                        <Image
                          source={
                            imageUrl
                              ? {uri: imageUrl}
                              : require('../../assets/playerImg.png')
                          }
                          style={styles.profilePhoto}
                          resizeMode="cover"
                        />

                        <View
                          style={[
                            styles.closeButton,
                            {
                              // width: Platform.select({
                              //   ios: 250,
                              //   android: 150,
                              // }),
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              gap: 40,
                              alignItems: 'center',
                            },
                          ]}>
                          <TouchableOpacity onPress={pickImage}>
                            <FontAwesome5
                              name="camera"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={pickImageFromGallary}>
                            <FontAwesome
                              name="photo"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={handleDeletePhoto}>
                            <MaterialIcons
                              name="delete"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setModalVisible(false)}>
                            <MaterialIcons
                              name="cancel"
                              size={28}
                              color="purple"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </Modal>
                  {/* Modal to View Profile Photo Ends*/}

                  <View>
                    <Text
                      style={{
                        fontSize: Platform.OS === 'ios' ? 22 : 22,
                        color: 'purple',
                        letterSpacing: 1,
                        fontWeight: 400,
                        fontFamily: 'Dosis-Bold',
                        textTransform: 'capitalize',
                        width: 180,
                        lineHeight: 23,
                      }}>
                      {userData?.USERNAME ||
                        userData?.BDMName ||
                        userData?.SLMName ||
                        userData?.TLMName}
                    </Text>
                    <Text
                      style={{
                        fontSize: Platform.OS === 'ios' ? 14 : 14,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      {userType === 'Mr' ? (
                        <Text>Sales Executive</Text>
                      ) : userType === 'Flm' ? (
                        <Text>Area Manager</Text>
                      ) : userType === 'Slm' ? (
                        <Text>Regional Manager</Text>
                      ) : userType === 'Tlm' ? (
                        <Text>Zonal Manager</Text>
                      ) : (
                        ''
                      )}
                    </Text>
                    <Text
                      style={{
                        fontSize: Platform.OS === 'ios' ? 12 : 12,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        // textTransform: "capitalize",
                        width: 200,
                      }}>
                      HQ:{' '}
                      {userData?.HQ
                        ? userData.HQ.charAt(0).toUpperCase() +
                          userData.HQ.slice(1).toLowerCase()
                        : ''}
                    </Text>
                    <Text
                      style={{
                        fontSize: Platform.OS === 'ios' ? 12 : 12,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      Region: {userData?.REGION}
                    </Text>
                    <Text
                      style={{
                        fontSize: Platform.OS === 'ios' ? 12 : 12,
                        color: 'white',
                        letterSpacing: 1,
                        fontWeight: 400,
                        // fontFamily: "Dosis-Bold",
                        textTransform: 'capitalize',
                        width: 200,
                      }}>
                      Zone: {userData?.ZONE}
                    </Text>
                  </View>
                </View>
                {/* <Text
                  style={{
                    fontSize: Platform.OS === "ios" ? 24 : 18,
                    color: "white",
                    fontWeight: 200,
                    fontFamily: "Dosis-Bold",
                  }}
                >
                  {userData?.TEAMNAME}
                </Text> */}
                <View style={{flexDirection: 'column'}}>
                  {imageExists ? (
                    <Image
                      // source={
                      //   teamLogos[userData?.TEAMNAME] ||
                      //   teamLogos[userData?.TeamName]
                      // }
                      source={{
                        uri: `file://${filePath}` || `file://${filePath2}`,
                      }}
                      style={{
                        width: Platform.OS === 'ios' ? 90 : 70, // Adjust as per requirement
                        height: Platform.OS === 'ios' ? 90 : 70,
                        resizeMode: 'contain',
                        // marginTop: 10,
                        marginLeft: Platform.OS === 'ios' ? -40 : -30,
                      }}
                    />
                  ) : (
                    <Text
                      style={{
                        fontSize: Platform.OS === 'ios' ? 18 : 18,
                        color: 'white',
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      }}>
                      {userData?.TEAMNAME || userData?.TeamName}
                    </Text>
                  )}
                </View>
              </View>

              {userType !== 'Mr' ? (
                ''
              ) : checkMatchType ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: Platform.OS === 'ios' ? '90%' : '96%',
                    // alignContent: "center",
                    // gap: 10,
                    marginLeft: Platform.OS === 'ios' ? '5%' : 0,
                    // marginRight: 4,
                    marginTop: Platform.OS === 'ios' ? 4 : 10,
                    marginBottom: Platform.OS === 'ios' ? 10 : 4,
                  }}>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: 'bold',
                      color: isClicked ? 'blue' : 'white',
                    }}
                    onPress={handleGetOdiMatch}>
                    {text1}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: 'bold',
                      color: isClicked1 ? 'blue' : 'white',
                    }}
                    onPress={handleGetTournamentMatch}>
                    {text2}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: 'bold',
                      color: !isClicked1 && !isClicked ? 'blue' : 'white',
                    }}
                    onPress={fetchData}>
                    All
                  </Text>
                </View>
              ) : (
                ''
              )}
              <View style={styles.rowContainer}>
                {/* Matches, Score, Best */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: Platform.OS === 'ios' ? 390 : 370,
                    backgroundColor: 'rgba(76, 0, 196, 0.3)', // Background color for this row
                    paddingVertical: 3,
                    // marginTop: userType !== 'Mr' ? 10 : 0,
                    marginTop: !checkMatchType
                      ? 12
                      : userType !== 'Mr'
                      ? 10
                      : 0,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontFamily: 'Dosis-Medium',
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                      },
                    ]}>
                    Matches
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontFamily: 'Dosis-Medium',
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                      },
                    ]}>
                    {userType !== 'Mr' ? <Text>Won</Text> : <Text>Runs</Text>}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontFamily: 'Dosis-Medium',
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                      },
                    ]}>
                    {userType !== 'Mr' ? <Text>Lost</Text> : <Text>Best</Text>}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: Platform.OS === 'ios' ? 390 : 370,
                    backgroundColor: 'rgba(76, 0, 196, 0.3)', // Match the above row's background
                    paddingVertical: 3,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userType !== 'Mr' ? (
                      <Text>{captainData?.TotalMatches}</Text>
                    ) : (
                      <Text>{displayData?.TotalMatches}</Text>
                    )}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userType !== 'Mr' ? (
                      <Text>{captainData?.userWinCount}</Text>
                    ) : (
                      <Text>{displayData?.TotalScore}</Text>
                    )}
                    {/* {userData?.TotalScore} */}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userType !== 'Mr' ? (
                      <Text>{captainData?.userLossCount}</Text>
                    ) : (
                      <Text>{displayData?.BestScore}</Text>
                    )}
                    {/* {userData?.BestScore} */}
                  </Text>
                </View>

                {/* 6's, 4's, Average */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: Platform.OS === 'ios' ? 390 : 370,
                    backgroundColor: 'rgba(76, 0, 196, 0.2)', // Different background color for this row
                    paddingVertical: 3,
                    // paddingTop: 8,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontFamily: 'Dosis-Medium',
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                      },
                    ]}>
                    {userType !== 'Mr' ? <Text>Draw</Text> : <Text>6s</Text>}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontFamily: 'Dosis-Medium',
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                      },
                    ]}>
                    {userType !== 'Mr' ? <Text>W/L</Text> : <Text>4s</Text>}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontFamily: 'Dosis-Medium',
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                      },
                    ]}>
                    {userType !== 'Mr' ? <Text>Win%</Text> : <Text>Avg.</Text>}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    width: Platform.OS === 'ios' ? 390 : 370,
                    backgroundColor: 'rgba(76, 0, 196, 0.2)', // Match the above row's background
                    paddingVertical: 3,
                  }}>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userType !== 'Mr' ? (
                      <Text>{captainData?.userDrawCount}</Text>
                    ) : (
                      <Text>{displayData?.TotalSixes}</Text>
                    )}
                    {/* {userData?.TotalSixes} */}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userType !== 'Mr' ? (
                      <Text>
                        {/*{parseFloat(
                          parseInt(captainData?.userWinCount) /
                            parseInt(captainData?.userLossCount) || "0"
                        ).toFixed(1)}*/}
                        {captainData?.userLossCount === '0' ||
                        parseInt(captainData?.userLossCount) === 0
                          ? '0'
                          : parseFloat(
                              parseInt(captainData?.userWinCount) /
                                parseInt(captainData?.userLossCount) || '0',
                            ).toFixed(2)}
                      </Text>
                    ) : (
                      <Text>{displayData?.TotalFours}</Text>
                    )}
                    {/* {userData?.TotalFours} */}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      {
                        fontSize: Platform.OS === 'ios' ? 16 : 18,
                        fontWeight: 200,
                        fontFamily: 'Dosis-Bold',
                      },
                    ]}>
                    {userType !== 'Mr' ? (
                      <Text>
                        {parseFloat(
                          (parseInt(captainData?.userWinCount) /
                            parseInt(captainData?.TotalMatches)) *
                            100 || '0',
                        ).toFixed(1)}
                        %
                      </Text>
                    ) : (
                      <Text>
                        {' '}
                        {parseInt(
                          displayData?.TotalScore / displayData?.TotalMatches,
                        ) || '0'}
                      </Text>
                    )}
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent:userData?.BUSINESSUNIT ? "flex-end" : 'center',
                  padding: Platform.OS === 'ios' ? 10 : 0,
                }}>
                <Text
                  style={{
                    color: 'white',
                    fontSize: Platform.OS === 'ios' ? 16 : 13,
                    fontWeight: 200,
                    fontFamily: 'Dosis-Medium',
                    marginTop: Platform.OS === 'ios' ? 4 : 10,
                  }}>
                  {/* {companyMonthAdmin ? 'Last 3 Matches' : 'Last 5 Matches'} */}
                  {userData?.BUSINESSUNIT === 'NPL'
                    ? ''
                    : companyMonthAdmin
                    ? 'Last 3 Matches'
                    : 'Last 5 Matches'}
                </Text>
                {userData?.BUSINESSUNIT === 'NPL' ? (
                  ''
                ) : (
                  <FlatList
                    data={companyMonthAdmin ? matchDataAdmin : matchData}
                    renderItem={
                      companyMonthAdmin ? renderItemAdmin : renderItem
                    }
                    contentContainerStyle={styles.flatListContent}
                    // keyExtractor={(item) => item._id}
                  />
                )}

                <View
                  style={{
                    position: 'absolute', // Ensure the floating actions are overlayed
                    bottom: 20, // Adjust to position above the bottom edge
                    right: -30, // Adjust to position from the right edge
                    flexDirection: 'column', // Arrange items in a column
                    alignItems: 'center', // Center them horizontally
                  }}>
                  {userData?.BUSINESSUNIT !== 'NPL' &&
                    popUpValues.some(
                      item =>
                        item?.popupText === 'Upcoming' &&
                        item?.popupStatus === 'true',
                    ) && (
                      <View style={{marginBottom: -52}}>
                        <FloatingAction
                          actions={actions.map((action, index) => ({
                            ...action,
                            render: () => (
                              <View
                                key={index}
                                style={{
                                  position: 'relative',
                                  top: 10,
                                  left: 2,
                                }}>
                                {/* <Text
                        style={{
                          position: 'relative',
                          right:
                            action?.name === 'Upcoming'
                              ? 30
                              : action?.name === 'MOM'
                              ? 65
                              : action?.name === 'PreviousMatch'
                              ? 70
                              : 0,
                          color: 'white', //-55
                          bottom:
                            action?.name === 'Upcoming'
                              ? -55
                              : action?.name === 'MOM'
                              ? -40
                              : action?.name === 'PreviousMatch'
                              ? -30
                              : 0,
                        }}>
                        {action?.name}
                      </Text> */}
                                <View
                                  style={{
                                    // position: 'absolute',
                                    // right:
                                    //   action?.name === 'Upcoming'
                                    //     ? -2
                                    //     : action?.name === 'MOM'
                                    //     ? 30
                                    //     : action?.name === 'PreviousMatch'
                                    //     ? -1
                                    //     : 0,
                                    backgroundColor: 'purple',
                                    width: 20,
                                    height: 20,
                                    borderRadius: 20,
                                    //-40
                                    // bottom:
                                    //   action?.name === 'Upcoming'
                                    //     ? -130
                                    //     : action?.name === 'MOM'
                                    //     ? -75
                                    //     : action?.name === 'PreviousMatch'
                                    //     ? -23
                                    //     : 0,
                                  }}></View>
                              </View>
                            ),
                          }))}
                          // onPressMain={openModal}
                          color="transparent"
                          onPressItem={name => {
                            if (name === 'Upcoming') {
                              setModalVisible1(true);
                            }
                            if (name === 'MOM') {
                              setModalVisible2(true);
                            }
                            if (name === 'PreviousMatch') {
                              setModalVisible3(true);
                            }
                          }}
                          floatingIcon={
                            <FastImage
                              source={require('../../assets/popup.gif')}
                              style={{width: 32, height: 32}}
                            />
                          }
                          shadow={{
                            shadowOpacity: 0.9,
                            shadowOffset: {width: 8, height: 10},
                            shadowColor: '#000',
                            shadowRadius: 15,
                          }}
                          buttonSize={32}
                        />
                      </View>
                    )}
                  {/* {popUpValues.some(
            item => item?.popupText === 'Upcoming' && item?.popupStatus === "true",
          ) && (
            <View style={{marginBottom: 22}}>
              <FloatingAction
                onPressMain={openModal}
                color="transparent"
                floatingIcon={
                  <FastImage
                    source={require('../../assets/popup.gif')}
                    style={{width: 32, height: 32}}
                  />
                }
                shadow={{
                  shadowOpacity: 0.9,
                  shadowOffset: {width: 8, height: 10},
                  shadowColor: '#000',
                  shadowRadius: 15,
                }}
                buttonSize={32}
              />
            </View>
          )}

          {popUpValues.some(
            item => item?.popupText === 'MOM' && item?.popupStatus === "true",
          ) && (
          <View style={{marginBottom: 11}}>
            <FloatingAction
              onPressMain={openModal1}
              color="transparent"
              floatingIcon={
                <FastImage
                  source={require('../../assets/popup1.gif')} // Replace with your icon
                  style={{width: 32, height: 32}}
                />
              }
              shadow={{
                shadowOpacity: 0.9,
                shadowOffset: {width: 8, height: 10},
                shadowColor: '#000',
                shadowRadius: 15,
              }}
              buttonSize={32}
            />
          </View>
          )}


          {popUpValues.some(
            item => item?.popupText === 'PreviousMatch' && item?.popupStatus === "true",
          ) && (
          <View>
            <FloatingAction
              onPressMain={openModal2}
              color="transparent"
              floatingIcon={
                <FastImage
                  source={require('../../assets/popup2.gif')} // Replace with your icon
                  style={{width: 32, height: 32}}
                />
              }
              shadow={{
                shadowOpacity: 0.9,
                shadowOffset: {width: 8, height: 10},
                shadowColor: '#000',
                shadowRadius: 15,
              }}
              buttonSize={32}
            />
          </View>
          )} */}
                </View>
              </View>
            </LinearGradient>
          )}

          <View
            style={{
              flex: 1,
              marginLeft: 10,
              marginRight: 10,
              marginTop: 10,
              marginBottom: Platform.OS === 'ios' ? -15 : 0,
              // maxHeight: 460,
              maxHeight:
                Platform.OS === 'ios'
                  ? SAFE_AREA_HEIGHT * 0.61
                  : SAFE_AREA_HEIGHT * 0.48,
            }}>
            {companyMonthAdmin ? (
              <>
                {/* <Tab.Navigator
                initialRouteName="FirstMonthMatch"
                screenListeners={{
                  state: e => {
                    const index = e.data.state.index;
                    setTabIndex1(index); // Update active tab index
                  },
                }}
                screenOptions={{
                  tabBarStyle: {
                    backgroundColor: 'rgba(76, 0, 196, 0.6)',
                    overflow: 'hidden',
                    borderTopEndRadius: 20,
                    borderTopLeftRadius: 20,
                    elevation: 0,
                  },
                  tabBarLabelStyle: {
                    fontSize: Platform.OS === 'ios' ? 14 : 14,
                    fontFamily: 'Dosis-Bold',
                    color: '#FFFFFF',
                  },
                  tabBarIndicatorStyle: {
                    backgroundColor: '#DE3163',
                    height: 4,
                    width: SCREEN_WIDTH / 3, // Adjust for the number of tabs
                    left: (SCREEN_WIDTH / 3) * tabIndex1, // Position dynamically
                  },
                  tabBarIndicator: () => <View style={getIndicatorStyle1()} />, // Custom indicator
                }}>
                <Tab.Screen
                  name="ThirdMonthMatch"
                  // component={ThirdMonthMatches}
                  children={({navigation}) => (
                    <ThirdMonthMatches
                      brandSelect={brandSelect}
                      navigation={navigation}
                    />
                  )}
                  options={{
                    // tabBarLabel: formatMonthYear(companyMonthThird),
                    tabBarLabel: () => (
                      <TouchableOpacity
                        style={{flexDirection: 'row', alignItems: 'center'}}>
                        {companyName === "NPL" && <MaterialIcons
                          name="arrow-back-ios"
                          size={24}
                          color="white"
                        />}
                        <Text
                          style={{
                            color: 'white',
                            fontSize:
                              DeviceInfo.getDeviceType() === 'Tablet' ? 17 : 14,
                            fontFamily: 'Dosis-Bold',
                            marginLeft: 2,
                          }}>
                          {formatMonthYear(companyMonthThird)}
                        </Text>
                      </TouchableOpacity>
                    ),
                    tabBarLabelStyle: {
                      color: 'white',
                      fontSize:
                        DeviceInfo.getDeviceType() === 'Tablet'
                          ? 17
                          : Platform.OS === 'ios'
                          ? 14
                          : 14,
                      fontFamily: 'Dosis-Bold',
                    },
                  }}
                />
                <Tab.Screen
                  name="SecondMonthMatch"
                  // component={SecondMonthMatches}
                  children={({navigation}) => (
                    <SecondMonthMatches
                      brandSelect={brandSelect}
                      navigation={navigation}
                    />
                  )}
                  options={{
                    tabBarLabel: formatMonthYear(companyMonthSecond),
                    tabBarLabelStyle: {
                      color: 'white',
                      fontSize:
                        DeviceInfo.getDeviceType() === 'Tablet'
                          ? 17
                          : Platform.OS === 'ios'
                          ? 14
                          : 14,
                      fontFamily: 'Dosis-Bold',
                    },
                  }}
                />

                <Tab.Screen
                  name="FirstMonthMatch"
                  children={({navigation}) => (
                    <FirstMonthMatches
                      brandSelect={brandSelect}
                      navigation={navigation}
                    />
                  )}
                  // component={FirstMonthMatches}
                  options={{
                    // tabBarLabel: formatMonthYear(companyMonthFirst),
                     tabBarLabel: () => (
                      <View
                        style={{flexDirection: 'row', alignItems: 'center'}}>
                           <Text
                           onPress={()=>setPageNo(2)}
                          style={{
                            color: 'white',
                            fontSize:
                              DeviceInfo.getDeviceType() === 'Tablet' ? 17 : 14,
                            fontFamily: 'Dosis-Bold',
                            marginRight: 2,
                          }}>
                          {formatMonthYear(companyMonthFirst)}
                        </Text>
                        {companyName === "NPL" && <MaterialIcons
                          name="arrow-forward-ios"
                          size={24}
                          color="white"
                        />}
                       
                      </View>
                    ),
                    tabBarLabelStyle: {
                      color: 'white',
                      fontSize:
                        DeviceInfo.getDeviceType() === 'Tablet'
                          ? 17
                          : Platform.OS === 'ios'
                          ? 14
                          : 14,
                      fontFamily: 'Dosis-Bold',
                    },
                  }}
                />
              </Tab.Navigator> */}
                <Tab.Navigator
                  key={tabKey}
                  lazy={true} // Disable lazy loading
                  detachInactiveScreens={true}
                  // initialRouteName="ThirdMonthMatch"
                  screenListeners={{
                    state: e => {
                      const index = e.data.state.index;
                      console.log('Tab switched to index:', index);
                      setTabIndex1(index);
                    },
                  }}
                  screenOptions={{
                    tabBarScrollEnabled: true, // Enable horizontal scrolling
                    tabBarStyle: {
                      backgroundColor: 'rgba(76, 0, 196, 0.6)',
                      overflow: 'hidden',
                      borderTopEndRadius: 20,
                      borderTopLeftRadius: 20,
                      elevation: 0,
                      zIndex: 1,
                    },
                    tabBarItemStyle: {
                      width: 90, // Adjust based on desired tab width
                      justifyContent: 'center',
                      alignItems: 'center',
                    },
                    tabBarLabelStyle: {
                      fontSize: Platform.OS === 'ios' ? 14 : 14,
                      fontFamily: 'Dosis-Bold',
                      color: '#FFFFFF',
                    },
                    tabBarIndicatorStyle: {
                      backgroundColor: '#DE3163',
                      height: 4,
                      width: 120, // Match tab width
                      left: tabIndex1 * 120, // Adjust based on tab index
                    },
                    tabBarIndicator: () => (
                      <View style={getIndicatorStyle1()} />
                    ),
                  }}>
                  {allCompanyMonth.map((month, index) => (
                    <Tab.Screen
                      lazy={true}
                      detachInactiveScreens={true}
                      key={`MonthMatch_${index}`}
                      name={`MonthMatch_${index}`}
                      children={({navigation}) => {
                        // Then render your component
                        return (
                          <ThirdMonthMatches
                            brandSelect={brandSelect}
                            navigation={navigation}
                            selectedMonth={month}
                          />
                        );
                      }}
                      options={{
                        tabBarLabel: () => (
                          <Text
                            style={{
                              color: `${
                                tabIndex1 === index ? 'white' : 'white'
                              }`,
                              padding: `${tabIndex1 === index ? 5 : 0}`,
                              borderRadius: 20,
                              backgroundColor: `${
                                tabIndex1 === index ? 'purple' : 'transparent'
                              }`,
                              fontSize:
                                DeviceInfo.getDeviceType() === 'Tablet'
                                  ? 17
                                  : 14,
                              fontFamily: 'Dosis-Bold',
                              textAlign: 'center',
                            }}>
                            {['Q1', 'Q2', 'Q3', 'Q4'].includes(month.trim())
                              ? month.trim()
                              : formatMonthYear(month.trim())}
                          </Text>
                        ),
                      }}
                    />
                  ))}
                </Tab.Navigator>
              </>
            ) : (
              <Tab.Navigator
                // screenOptions={({route,state}) => ({
                //   tabBarLabelStyle: {
                //     fontSize: Platform.OS === 'ios' ? 17 : 14,
                //     fontFamily: 'Dosis-Bold',
                //    color: state?.index === route?.index ? '#FFFFFF' : '#CCCCCC',
                //   },
                //   tabBarStyle: {
                //     backgroundColor: 'rgba(76, 0, 196, 0.6)',
                //     borderTopLeftRadius: 20,
                //     borderTopRightRadius: 20,
                //     overflow: 'hidden',
                //     elevation: 0,
                //   },
                //   tabBarIndicatorStyle: {
                //     backgroundColor: '#DE3163',
                //     height: 2,
                //   },
                // })}
                screenListeners={{
                  state: e => {
                    const index = e.data.state.index;
                    setTabIndex(index); // Update active tab index
                  },
                }}
                screenOptions={{
                  tabBarStyle: {
                    backgroundColor: 'rgba(76, 0, 196, 0.6)',
                    overflow: 'hidden',
                    borderTopEndRadius: 20,
                    borderTopLeftRadius: 20,
                    elevation: 0,
                  },
                  tabBarLabelStyle: {
                    fontSize: Platform.OS === 'ios' ? 14 : 14,
                    fontFamily: 'Dosis-Bold',
                    color: '#FFFFFF',
                  },
                  tabBarIndicatorStyle: {
                    backgroundColor: '#DE3163',
                    height: 4,
                    width: SCREEN_WIDTH / 3, // Adjust for the number of tabs
                    left: (SCREEN_WIDTH / 3) * tabIndex, // Position dynamically
                  },
                  tabBarIndicator: () => <View style={getIndicatorStyle()} />, // Custom indicator
                }}>
                <Tab.Screen
                  name="LiveMatch"
                  component={LiveMatch}
                  options={{
                    tabBarLabel: 'Live',
                    tabBarLabelStyle: {
                      color: 'white',
                      fontSize:
                        DeviceInfo.getDeviceType() === 'Tablet'
                          ? 17
                          : Platform.OS === 'ios'
                          ? 14
                          : 14,
                      fontFamily: 'Dosis-Bold',
                    },
                  }}
                />
                <Tab.Screen
                  name="UpcomingMatch"
                  component={UpcomingMatch}
                  options={{
                    tabBarLabel: 'Upcoming',
                    tabBarLabelStyle: {
                      color: 'white',
                      fontSize:
                        DeviceInfo.getDeviceType() === 'Tablet'
                          ? 17
                          : Platform.OS === 'ios'
                          ? 14
                          : 14,
                      fontFamily: 'Dosis-Bold',
                    },
                  }}
                />
                <Tab.Screen
                  name="PreviousMatch"
                  component={PreviousMatch}
                  options={{
                    tabBarLabel: 'Previous',
                    tabBarLabelStyle: {
                      color: 'white',
                      fontSize:
                        DeviceInfo.getDeviceType() === 'Tablet'
                          ? 17
                          : Platform.OS === 'ios'
                          ? 14
                          : 14,
                      fontFamily: 'Dosis-Bold',
                    },
                  }}
                />
              </Tab.Navigator>
            )}
          </View>
        </SafeAreaView>

        <Modal
          visible={modalVisible1}
          transparent={true}
          animationType="fade"
          supportedOrientations={['portrait', 'landscape']}
          onRequestClose={() => setModalVisible1(false)}>
          <GestureHandlerRootView style={{flex: 1}}>
            <TouchableWithoutFeedback onPress={() => setModalVisible1(false)}>
              <View style={styles.modalBackground}>
                <View style={styles.modalContainer1}>
                  {/* Close Button */}
                  <View
                    style={[
                      styles.closeButton1,
                      {
                        flexDirection: 'row',
                        width: '95%',
                        justifyContent: 'flex-end',
                        gap: 40,
                        alignItems: 'center',
                      },
                    ]}>
                    {data.length !== 0 && imageExists ? (
                      <TouchableOpacity onPress={() => setModalVisible1(false)}>
                        <MaterialIcons name="cancel" size={30} color="white" />
                      </TouchableOpacity>
                    ) : (
                      ''
                    )}
                  </View>

                  {/* Arrows and Image */}
                  <View style={styles.contentContainer}>
                    {/* Left Arrow */}
                    {/* <TouchableOpacity onPress={handlePrevious} style={styles.arrow}>
                  <MaterialIcons
                    name="arrow-back-ios"
                    size={30}
                    color="white"
                  />
                </TouchableOpacity> */}

                    {/* Main Image and Match Info */}
                    <PanGestureHandler onGestureEvent={handleSwipe}>
                      <Animated.View
                        style={[
                          styles.contentContainer,
                          {transform: [{translateX}]},
                        ]}>
                        <View>
                          {data.length !== 0 && imageExists ? (
                            <>
                              <Image
                                // source={require('../../assets/upcomingMatch.png')}
                                source={{
                                  uri: `file://${folder100x100}/upcomingMatch.png`,
                                }}
                                style={{width: 310, height: 382}}
                              />
                              <View style={styles.logoContainer}>
                                <Image
                                  // source={teamLogos[currentData?.teamA]}
                                  source={{
                                    uri: `file://${folder100x100}/${currentData?.teamA.replace(
                                      /\s+/g,
                                      '',
                                    )}.png`,
                                  }}
                                  style={{
                                    width: 100,
                                    height: 100,
                                    position: 'absolute',
                                    top: -300,
                                    left: 50,
                                  }}
                                />
                                <Image
                                  // source={teamLogos[currentData?.teamB]}
                                  source={{
                                    uri: `file://${folder100x100}/${currentData?.teamB.replace(
                                      /\s+/g,
                                      '',
                                    )}.png`,
                                  }}
                                  style={{
                                    width: 100,
                                    height: 100,
                                    position: 'absolute',
                                    top: -160,
                                    left: 160,
                                  }}
                                />
                              </View>
                              <Text style={styles.matchInfo}>
                                {currentData?.startDate}
                              </Text>
                              <Text style={styles.matchInfo1}>
                                Match: {data.length - currentIndex}
                              </Text>
                            </>
                          ) : (
                            ''
                            // <Image
                            //   source={require('../../assets/NoMatch.png')}
                            //   style={{width: 310, height: 382}}
                            // />
                          )}
                          <View style={styles.paginationContainer}>
                            {data.length !== 0 && imageExists
                              ? data.map((_, index) => (
                                  <View
                                    key={index}
                                    style={[
                                      styles.dot,
                                      currentIndex === index
                                        ? styles.activeDot
                                        : {},
                                    ]}
                                  />
                                ))
                              : ''}
                          </View>
                        </View>
                      </Animated.View>
                    </PanGestureHandler>

                    {/* Right Arrow */}
                    {/* <TouchableOpacity onPress={handleNext} style={styles.arrow}>
                  <MaterialIcons
                    name="arrow-forward-ios"
                    size={30}
                    color="white"
                  />
                </TouchableOpacity> */}
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </GestureHandlerRootView>
        </Modal>

        <Modal
          visible={modalVisible2}
          transparent={true}
          animationType="fade"
          supportedOrientations={['portrait', 'landscape']}
          onRequestClose={() => setModalVisible2(false)}>
          <TouchableWithoutFeedback onPress={() => setModalVisible2(false)}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer1}>
                {/* Close Button */}
                <View
                  style={[
                    styles.closeButton1,
                    {
                      flexDirection: 'row',
                      width: '95%',
                      justifyContent: 'flex-end',
                      gap: 40,
                      alignItems: 'center',
                    },
                  ]}>
                  <TouchableOpacity onPress={() => setModalVisible2(false)}>
                    <MaterialIcons name="cancel" size={30} color="white" />
                  </TouchableOpacity>
                </View>

                {/* Arrows and Image */}
                <View style={styles.contentContainer}>
                  {/* Left Arrow */}
                  {/* <TouchableOpacity onPress={handlePrevious} style={styles.arrow}>
                  <MaterialIcons
                    name="arrow-back-ios"
                    size={30}
                    color="white"
                  />
                </TouchableOpacity> */}

                  {/* Main Image and Match Info */}
                  <View>
                    <Image
                      // source={require('../../assets/MOM.png')}
                      source={{uri: `file://${folder100x100}/MOM.png`}}
                      style={{width: 310, height: 382}}
                    />
                  </View>

                  {/* Right Arrow */}
                  {/* <TouchableOpacity onPress={handleNext} style={styles.arrow}>
                  <MaterialIcons
                    name="arrow-forward-ios"
                    size={30}
                    color="white"
                  />
                </TouchableOpacity> */}
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        <Modal
          visible={modalVisible3}
          transparent={true}
          animationType="fade"
          supportedOrientations={['portrait', 'landscape']}
          onRequestClose={() => setModalVisible3(false)}>
          <TouchableWithoutFeedback onPress={() => setModalVisible3(false)}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer1}>
                {/* Close Button */}
                <View
                  style={[
                    styles.closeButton1,
                    {
                      flexDirection: 'row',
                      width: '95%',
                      justifyContent: 'flex-end',
                      gap: 40,
                      alignItems: 'center',
                    },
                  ]}>
                  <TouchableOpacity onPress={() => setModalVisible3(false)}>
                    <MaterialIcons name="cancel" size={30} color="white" />
                  </TouchableOpacity>
                </View>

                {/* Arrows and Image */}
                <View style={styles.contentContainer}>
                  {/* Left Arrow */}
                  {/* <TouchableOpacity onPress={handlePrevious} style={styles.arrow}>
                  <MaterialIcons
                    name="arrow-back-ios"
                    size={30}
                    color="white"
                  />
                </TouchableOpacity> */}

                  {/* Main Image and Match Info */}
                  <View>
                    <Image
                      // source={require('../../assets/MOM.png')}
                      source={{uri: `file://${folder100x100}/NoMatch.png`}}
                      style={{width: 310, height: 382}}
                    />
                  </View>

                  {/* Right Arrow */}
                  {/* <TouchableOpacity onPress={handleNext} style={styles.arrow}>
                  <MaterialIcons
                    name="arrow-forward-ios"
                    size={30}
                    color="white"
                  />
                </TouchableOpacity> */}
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisibleNew}
          supportedOrientations={['portrait', 'landscape']}
          onRequestClose={closeModal}>
          <View style={styles.modalOverlay}>
            <View>
              <LinearGradient
                colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                start={{x: 0, y: 0}} // Starting from the left
                end={{x: 1, y: 0}} // Ending on the right
                style={styles.modalContent}>
                <Text style={styles.modalText}>
                  Profile Photo Deleted Success
                </Text>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.modalButton]}
                    onPress={closeModal}>
                    <Text style={styles.btnText}>OK</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          </View>
        </Modal>

        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisibleErr}
          supportedOrientations={['portrait', 'landscape']}
          onRequestClose={closeModal1}>
          <View style={styles.modalOverlay}>
            <View>
              <LinearGradient
                colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                start={{x: 0, y: 0}} // Starting from the left
                end={{x: 1, y: 0}} // Ending on the right
                style={styles.modalContent}>
                <Text style={styles.modalText}>Something Went Wrong</Text>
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

      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  text: {
    color: 'white',
    fontSize: 15,
    fontWeight: 200,
    fontFamily: 'Dosis-SemiBold',
  },
  details: {
    fontSize: 12,
  },
  circle: {
    width: DeviceInfo.getDeviceType() === 'Tablet' ? 40 : 30,
    height: DeviceInfo.getDeviceType() === 'Tablet' ? 40 : 30,
    // borderColor: "white",
    // borderWidth: 1,
    // borderRadius: 25,
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  image: {
    width:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? 160
        : Platform.OS === 'ios'
        ? 80
        : 90, // Adjust width
    height:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? 180
        : Platform.OS === 'ios'
        ? 110
        : 110, // Adjust height
    // borderWidth: 1,
    // width: 90,
    // height: 110,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
    // marginTop: Platform.OS === "ios" ? 50 : 40,
  },
  formContainer: {
    padding: Platform.OS === 'ios' ? 0 : 20,
    paddingRight: Platform.OS === 'ios' ? 0 : 12,
    maxHeight: Platform.OS === 'ios' ? 345 : 345,
    shadowOpacity: 0.1,
    borderWidth: 1,
    borderColor: 'rgba(76, 0, 196, 0.1)',
    borderRadius: 20,
    // marginTop: -10
    // marginLeft: 10,
    // marginRight: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: 'lightgray',
    // padding: 10,
  },
  flatListContent: {
    justifyContent: 'flex-start',
    flexDirection: 'row',
    marginLeft: 5,
    // flexWrap: "wrap", // Allows wrapping rows
    marginTop: Platform.OS === 'ios' ? 10 : 11,
  },
  flatListContentIpad: {
    justifyContent: 'flex-start',
    flexDirection: 'row',
    gap: 2,
    marginLeft: 20,
    // flexWrap: "wrap", // Allows wrapping rows
    marginTop: Platform.OS === 'ios' ? 10 : 11,
  },
  headerText: {
    flex: 1, // Equal width for each column
    color: 'black', // White text for header
    fontWeight: '400',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1, // Add border between rows
    borderColor: '#ccc',
    // padding: 8,
  },
  tableCell: {
    width: Platform.OS === 'ios' ? 75 : 85,
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 16 : 14,
    textAlign: 'center', // Center align text
    // fontWeight: 300,
    marginLeft: 10,
    fontFamily: 'Dosis-Bold',
  },
  rowContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: "space-between",
    // backgroundColor: "rgba(76, 0, 196, 0.3)",
    // marginTop: 10,
    // marginLeft: -10
    // padding: 4,
    marginRight: DeviceInfo.getDeviceType() === 'Tablet' ? -100 : 10,
  },
  playerInfoContainer: {
    alignItems: 'center',
    borderColor: 'rgba(76, 0, 196, 0.4)',
    borderWidth: 0.4,
    elevation: 0.7,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // imagePreview: {
  //   borderWidth: 1,
  //   width: 90,
  //   height: 110,
  //   borderTopLeftRadius: 20,
  //   borderBottomRightRadius: 20,
  // },
  modalBackground: {
    flex: 1,
    // backgroundColor: 'rgba(0, 0, 0, 0.7)', // Semi-transparent background
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    backgroundColor: 'lightgray',
    // width: 350,
    padding: 20,
    alignItems: 'center',
    borderRadius: 10,
  },
  modalContainer1: {
    backgroundColor: 'transparent',
    // width: 350,
    padding: 20,
    alignItems: 'center',
    borderRadius: 10,
  },
  profilePhoto: {
    width: 300,
    height: 310,
    borderRadius: 10,
  },
  closeButton: {
    marginTop: 20,
    borderRadius: 5,
  },
  closeButton1: {
    // marginTop: 20,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 200,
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
    padding: Platform.OS === 'ios' ? 8 : 20,
    borderRadius: 10,
    alignItems: 'center',
    width: Platform.OS === 'ios' ? 330 : 310,
    height: Platform.OS === 'ios' ? 110 : 110,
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

  logoContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  teamLogo: {
    width: 50,
    height: 50,
    marginHorizontal: 10,
  },
  vsText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  matchInfo: {
    position: 'absolute',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold',
    color: 'white',
    top: 80,
    left: 180,
    fontSize: 14,
  },
  matchInfo1: {
    position: 'absolute',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold',
    color: 'white',
    fontSize: 12,
    top: 60,
    left: 190,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'gray',
    marginHorizontal: 5,
  },
  activeDot: {
    width: 10,
    height: 10,
    backgroundColor: 'purple',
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
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText1: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 12 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});
