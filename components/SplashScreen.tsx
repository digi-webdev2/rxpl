import {
  View,
  Text,
  ImageBackground,
  SafeAreaView,
  Image,
  StatusBar,
  TouchableOpacity,
  BackHandler,
  Alert,
  Dimensions,
  Modal,
  StyleSheet,
  Platform,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import * as RNFS from 'react-native-fs';
import {getScreenTime} from '../OfflineDatabase';
import DeviceInfo from 'react-native-device-info';
import LinearGradient from 'react-native-linear-gradient';

export default function SplashPage({navigation}) {
  const [loadingbtn, setLoadingBtn] = useState(false);
  const [authenticateUser, setAuthenticateUser] = useState('');
  const [modalVisible1, setModalVisible1] = useState(false);

  // const handleDownload = async () => {
  //   const url = 'https://digilateral.com/zip/emcure-emcutix.zip'; // Replace with the actual URL of your zip file
  //   const downloadDir = RNFS.DocumentDirectoryPath  + '/images'; // Path to your "assets" directory
  //   const filePath = `${downloadDir}/zipFile`;

  //   try {
  //     // 1. Create the assets directory if it doesn't exist
  //     const dirExists = await RNFS.exists(downloadDir);
  //     if (!dirExists) {
  //       await RNFS.mkdir(downloadDir);
  //     }

  //     // 2. Download the file
  //     const result = await RNFS.downloadFile({
  //       fromUrl: url,
  //       toFile: filePath,
  //       progress: (res) => {
  //         // You can optionally track download progress here
  //         const progress = (res.bytesWritten / res.contentLength) * 100;
  //         console.log(`Download Progress: ${progress.toFixed(0)}%`);
  //       },
  //     });

  //     if (result.jobId) {
  //       console.log('ZIP file downloaded successfully to:', filePath);
  //       Alert.alert('Download Complete', `File saved to: ${filePath}`);
  //     } else {
  //       console.error('Download failed:', result);
  //       Alert.alert('Download Failed', 'An error occurred during download.');
  //     }
  //   } catch (error) {
  //     console.error('Download error:', error);
  //     Alert.alert('Download Failed', 'An error occurred during download.');
  //   }
  // };

  useEffect(() => {
    const fetchToken = async () => {
      const details = await AsyncStorage.getItem('user-details');
      const appExpire = await AsyncStorage.getItem("AppExpiryes");
      const userDetails = details ? JSON.parse(details) : null;
      if(appExpire === "true"){
        setModalVisible1(true);
      }
      const detailsParse = JSON.parse(details);
      setAuthenticateUser(detailsParse?.token);
    };
    fetchToken();
  }, []);

  const handleNavigate = () => {
    if (authenticateUser) {
      navigation.navigate('Home');
    } else {
      navigation.navigate('Login');
    }
  };

  const {width, height} = Dimensions.get('window');
  const aspectRatio = height / width;

  const isTablet = width >= 600 || aspectRatio < 1.6; // Adjust as needed


  return (
    <ImageBackground
      source={
        isTablet
          ? require('../assets/NewFirstPage.png')
          : require('../assets/firstPageBg.jpeg')
      } // Replace with your background image path
      style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}
      resizeMode="cover">
      <View style={{flex: 1, justifyContent: 'center', marginTop: 110}}>
        <FastImage
          source={require('../assets/mainLogo.gif')}
          style={{height: 130}}
          resizeMode="contain"
        />
        <StatusBar hidden={false} backgroundColor={'black'} />
        <SafeAreaView
          style={{
            width: 250, 
            flex: 1,
            justifyContent: 'flex-end',
            alignItems: 'center',
            alignSelf: 'center',
            marginBottom: 80,
            // paddingBottom: 20,
          }}></SafeAreaView>
        <TouchableOpacity
          onPress={handleNavigate}
          style={{
            marginBottom: 70,
            // flex: 1,
            // justifyContent: 'center',
            // alignItems: 'center',
            // marginTop: 300,
          }}>
          <FastImage
            source={require('../assets/btn.gif')} // Replace with your image path
            //   style={styles.image1}
            style={{height: 40}}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

       <Modal
                  animationType="fade"
                  transparent={true}
                  visible={modalVisible1}
                  supportedOrientations={['portrait', 'landscape']}
                 >
                  <View style={styles.modalOverlay1}>
                    <View>
                      <LinearGradient
                        colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                        start={{ x: 0, y: 0 }} // Starting from the left
                        end={{ x: 1, y: 0 }} // Ending on the right
                        style={styles.modalContent1}>
                        <Text style={styles.modalText1}>Oops! App Expired</Text>
                      </LinearGradient>
                    </View>
                  </View>
                </Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
 modalOverlay1: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    // borderRadius: 10,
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
      marginTop: 15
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
})
