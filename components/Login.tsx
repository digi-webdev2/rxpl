import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ImageBackground,
  Image,
  Keyboard,
  TouchableWithoutFeedback,
  StatusBar,
  Modal,
  TouchableOpacity,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
} from 'react-native';
import InputBox from '../components/Form/InputBox';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import LoginBtn from './Form/LoginBtn';
import backgroundImg from '../assets/bgImage.jpeg';
import backgroundImg1 from '../assets/newbgimg.jpg';
import mainLogo from '../assets/mainLogo.gif';
import playerImg from '../assets/loginImg.png';
import messaging, {onTokenRefresh} from '@react-native-firebase/messaging';
import {
  checkNotifications,
  requestNotifications,
} from 'react-native-permissions';
import firebase from '@react-native-firebase/app';
import firestore, {FieldValue} from '@react-native-firebase/firestore';
import firebaseConfig from '../firebaseConfig.json';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';

const screenWidth = Dimensions.get('window').width;

const Login = ({navigation}) => {
  const [Id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingbtn, setLoadingBtn] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisible1, setModalVisible1] = useState(false);

  const closeModal = () => {
    setModalVisible(false);
    navigation.navigate('Home');
  };

  const closeModal1 = () => {
    setModalVisible1(false);
  };

  useEffect(() => {
    setTimeout(() => {
      setLoading(true);
    }, 900);
  }, []);

  const handleSubmit = async () => {
    try {
      setLoadingBtn(true);
      const {data} = await axios.post(
        'https://dev.admin.rxpl.digilateral.com/api/login-mr',
        {
          MRID: Id,
          PASSWORD: password,
        },
      );
      // setLoadingBtn(false);
      // we have to store token in react native async storage
      // we dont have localstoreage available like web
      await AsyncStorage.setItem('user-details', JSON.stringify(data));
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      await axios.post(
        'https://dev.admin.rxpl.digilateral.com/api/addCountLiveUser',
        {
          MRID: detailsParse.MRID || '-',
          MRName: detailsParse.mrName || '-',
          TeamName: detailsParse.TeamName || '-',
          userType: detailsParse.userType || '-',
          HQ: detailsParse.HQ || '-',
          Region: detailsParse.Region || '-',
          Zone: detailsParse.Zone || '-',
        },
      );
      const folder100x100 = RNFS.DocumentDirectoryPath + '/100x100';
      const folder200x200 = RNFS.DocumentDirectoryPath + '/200x200';

      const folder100x100Exists = await RNFS.exists(folder100x100);
      const folder200x200Exists = await RNFS.exists(folder200x200);

      const downloadImage = async (url, folder, fileName) => {
        try {
          // Construct the folder path where the image will be saved locally
          const folderPath = RNFS.DocumentDirectoryPath + '/' + folder;
          const filePath = folderPath + '/' + fileName;

          // Check if the folder exists, create it if not
          const folderExists = await RNFS.exists(folderPath);
          if (!folderExists) {
            await RNFS.mkdir(folderPath);
            // console.log(`Created folder: ${folderPath}`);
          }

          // Start the download process
          const result = await RNFS.downloadFile({
            fromUrl: url,
            toFile: filePath,
            progress: res => {
              // Track download progress
              const progress = (res.bytesWritten / res.contentLength) * 100;
              // console.log(`Download Progress: ${progress.toFixed(0)}%`);
            },
          });

          // Wait for the download to complete and log the result
          const downloadResult = await result.promise;
          if (downloadResult.statusCode === 200) {
            // console.log(`Download successful! File saved to: ${filePath}`);
          } else {
            console.error(
              `Download failed with status: ${downloadResult.statusCode}`,
            );
          }
        } catch (error) {
          console.error('Error downloading image:', error);
        }
      };

      const fetchAndDownloadImages = async () => {
        try {
          // Fetch the file data from the given URL
          const {data} = await axios.get(
            'https://somprazquiz.digilateral.com/downloadAll/SOLARES',
          );

          // Check if the fetched data has a 'files' field and it's an array
          if (!Array.isArray(data.files)) {
            throw new Error('The files field is not an array!');
          }

          // Iterate over the files array
          for (const folderData of data.files) {
            if (!folderData.files || !Array.isArray(folderData.files)) {
              console.error('Invalid files data:', folderData);
              continue;
            }

            const {folder, files} = folderData;

            // Loop through the files and download them
            for (const file of files) {
              const {fileName, url} = file;

              // Check if the URL is valid
              if (!url) {
                console.error('Invalid URL for file:', fileName);
                continue;
              }
              // Download the image
              await downloadImage(url, folder, fileName);
            }
          }

          // Alert.alert(
          //   'Download Complete',
          //   'All images have been downloaded successfully!',
          // );
          // setModalVisible(true);
          navigation.navigate('Home');
          setLoadingBtn(false);
          // navigation.navigate('Home');
        } catch (error) {
          setModalVisible1(true);
          console.error('Error fetching or downloading images:', error);
        }
      };

      if (!folder100x100Exists && !folder200x200Exists) {
        fetchAndDownloadImages();
      }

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
        const detailsParse = JSON.parse(details);
        const userId = detailsParse.MRID; // Correctly extract userId (MRID)

        if (!userId) {
          console.log('No user ID (MRID) found in details.');
          return;
        }

        const userRef = firestore().collection('users').doc(userId);
        const userDoc = await userRef.get();

        if (!userDoc.exists) {
          console.log('User document does not exist, creating it.');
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
        if (!folder100x100Exists && !folder200x200Exists) {
          navigation.navigate('AssetsDownload');
        } else {
          navigation.navigate('Home');
        }
        // navigation.navigate('Home');
        setLoadingBtn(false);
        return deviceToken;
      }
    } catch (error: any) {
      // Alert.alert(error.response.data.message);
      setModalVisible1(true);
      setLoadingBtn(false);
    }
  };

  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(false);
      },
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      },
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, [keyboardVisible]);

  return (
    <View style={styles.container}>
      <StatusBar hidden={false} backgroundColor={'black'} />
      <ImageBackground
        source={
          DeviceInfo.getDeviceType() === 'Tablet'
            ? backgroundImg1
            : backgroundImg
        } // Replace with your background image path
        style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}
        resizeMode="cover">
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Image
            source={mainLogo} // Replace with your image path
            style={styles.image1}
            resizeMode="contain"
          />

          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <LinearGradient
              colors={['rgba(76, 0, 196, 0.5)', 'rgba(240, 11, 81, 0.5)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}} // Ending on the right
              style={[
                styles.formContainer,
                {
                  marginBottom:
                    DeviceInfo.getDeviceType() === 'Tablet' && keyboardVisible
                      ? 0
                      : 0,
                },
              ]}>
              <Image
                source={playerImg} // Replace with your image path
                style={styles.image}
                resizeMode="contain"
              />
              <ScrollView
                style={{marginVertical: -8}}
                automaticallyAdjustKeyboardInsets={
                  DeviceInfo.getDeviceType() === 'Tablet' ? false : true
                }
                showsVerticalScrollIndicator={false} // Hide the default vertical scroll indicator
                // contentContainerStyle={{ flexGrow: 1 }}
              >
                <InputBox
                  inputLabel={'Username'}
                  keyboardType="default"
                  autoComplete="default"
                  value={Id}
                  setValue={setId}
                />
                <InputBox
                  inputLabel={'Password'}
                  keyboardType="default"
                  secureTextEntry={true}
                  autoComplete="password"
                  value={password}
                  setValue={setPassword}
                />
              </ScrollView>
            </LinearGradient>
          </TouchableWithoutFeedback>

          {DeviceInfo.getDeviceType() === 'Tablet' && keyboardVisible ? (
            ''
          ) : (
            <View style={styles.buttonContainer}>
              <LoginBtn
                btnTitle="Login"
                loading={loadingbtn}
                handleSubmit={handleSubmit}
              />
            </View>
          )}

          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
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
                    Assets Downloaded Success
                  </Text>
                  <View style={styles.buttonContainer1}>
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
            visible={modalVisible1}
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
                  <View style={styles.buttonContainer1}>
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
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    paddingTop: Platform.OS === 'ios' ? 10 : 0,
    height:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? 90
        : Platform.OS === 'ios'
        ? 90
        : 80,
    marginBottom: 0,
  },
  image1: {
    height: DeviceInfo.getDeviceType() === 'Tablet' ? 150 : 110,
    marginBottom: 40,
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Platform.OS === 'ios' ? 0 : 20,
    maxHeight: DeviceInfo.getDeviceType() === 'Tablet' ? 340 : 290,
    // width: Platform.OS === 'ios' ? screenWidth * 0.95 : 330, // 90% width on iOS, fixed 330 on Android
    width:
      DeviceInfo.getDeviceType() === 'Tablet'
        ? screenWidth * 0.6
        : Platform.OS === 'ios'
        ? screenWidth * 0.95
        : 330,
    shadowOpacity: 0.1,
    borderWidth: 1,
    borderColor: 'rgba(76, 0, 196, 0.1)',
    borderRadius: 20,
  },
  pageHeader: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonContainer: {
    width: 'auto',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottie: {
    width: 100,
    height: 100,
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
  buttonContainer1: {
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
});

export default Login;
