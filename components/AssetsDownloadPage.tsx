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
  Platform,
  StyleSheet,
  Animated,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import * as RNFS from 'react-native-fs';
import DeviceInfo from 'react-native-device-info';
import axios from 'axios';

export default function AssetsDownloadPage({navigation}) {
  const [loadingbtn, setLoadingBtn] = useState(false);
  const [authenticateUser, setAuthenticateUser] = useState('');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [downloadedFiles, setDownloadedFiles] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    const fetchToken = async () => {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      setAuthenticateUser(detailsParse?.token);
    };
    fetchToken();
  }, []);

  // const downloadImage = async (url, folder, fileName) => {
  //     try {
  //         // const folderPath = RNFS.DocumentDirectoryPath + '/' + folder;
  //         // const filePath = folderPath + '/' + fileName;

  //         console.log("Attempting to download:", url); // Debug: Log the URL
  //         console.log("Target file path:", filePath); // Debug: Log the file path

  //         const folderExists = await RNFS.exists(folderPath);
  //         if (!folderExists) {
  //             console.log("Folder does not exist, creating:", folderPath); // Debug: Log folder creation
  //             await RNFS.mkdir(folderPath);
  //         }

  //         const result = await RNFS.downloadFile({
  //             fromUrl: url,
  //             toFile: filePath,
  //         });

  //         const downloadResult = await result.promise;
  //         if (downloadResult.statusCode === 200) {
  //             console.log("Download successful:", filePath); // Debug: Log success
  //             setDownloadedFiles(prev => prev + 1);
  //             const progress = ((downloadedFiles + 1) / totalFiles) * 100;
  //             setDownloadProgress(progress);
  //         } else {
  //             console.error(`Download failed with status: ${downloadResult.statusCode}`, filePath); //Log path on failure
  //         }
  //     } catch (error) {
  //         console.error('Error downloading image:', error, filePath); //Log path on error
  //     }
  // };

  useEffect(() => {
    const DownloadPage = async () => {
      const folder100x100 = RNFS.DocumentDirectoryPath + '/100x100';
      const folder200x200 = RNFS.DocumentDirectoryPath + '/200x200';

      let totalFiles = 0;
      let totalBytes = 0;
      let downloadedBytes = 0;
      let previousDownloadedBytes = 0; // Track previous downloaded bytes

      // const downloadImage = async (url, size, folder, fileName) => {
      //     try {
      //         let percentage1;
      //         const folderPath = `${RNFS.DocumentDirectoryPath}/${folder}`;
      //         const filePath = `${folderPath}/${fileName}`;

      //         if (!(await RNFS.exists(folderPath))) {
      //             await RNFS.mkdir(folderPath);
      //         }

      //         totalBytes += size;

      //         let previousDownloadedBytes = 0;

      //         const downloadBegin = (response: any) => {
      //             console.log('📥 DOWNLOAD STARTED! JobId:', response.JobId);
      //             // setDownloadProgress(30)
      //         };

      //         const downloadProgress = (response: any) => {
      //             const percentage = Math.floor((response.bytesWritten / response.contentLength) * 100);
      //             console.log(`⬇️ DOWNLOAD PROGRESS: ${percentage}% DONE`);
      //             percentage1 = percentage
      //             setDownloadProgress(percentage);
      //             // if(percentage === 100) {
      //             //     navigation.navigate("Home")
      //             // }
      //         };

      //         const result = RNFS.downloadFile({
      //             fromUrl: url,
      //             toFile: filePath,
      //             progressInterval: 500, // ✅ Use interval-based tracking instead of divider
      //             begin: downloadBegin,
      //             progress: downloadProgress,
      //             progressDivider: 1200
      //         });

      //         const downloadResult = await result.promise;
      //         if (downloadResult.statusCode === 200) {
      //         } else {
      //             console.error(`Download failed for ${fileName}, Status: ${downloadResult.statusCode}`);
      //         }
      //     } catch (error) {
      //         console.error('Error downloading image:', error);
      //     }
      // };

      const downloadImage = async (url, size, folder, fileName) => {
        try {
            const folderPath = `${RNFS.DocumentDirectoryPath}/${folder}`;
            const filePath = `${folderPath}/${fileName}`;
    
            if (!(await RNFS.exists(folderPath))) {
                await RNFS.mkdir(folderPath);
            }
    
            let previousDownloadedBytes = 0;
    
            const downloadBegin = (response) => {
                // ✅ Start interval to increment progress every 2s
                intervalRef.current = setInterval(() => {
                    setDownloadProgress((prev) => {
                        if (prev >= 100) {
                            clearInterval(intervalRef.current); // ✅ Stop interval at 100%
                            return 100;
                        }
                        return prev + 10;
                    });
                }, 2000);
            };
    
            const downloadProgress = (response) => {
                const percentage = Math.floor((response.bytesWritten / response.contentLength) * 100);
                console.log(`⬇️ DOWNLOAD PROGRESS: ${percentage}% DONE`);
                setDownloadProgress(percentage);
    
                if (percentage >= 100) {
                    setTimeout(()=>{
                        navigation.navigate("Home")
                    })
                    clearInterval(intervalRef.current); // ✅ Stop interval if 100% reached from actual download
                }
            };
    
            const result = RNFS.downloadFile({
                fromUrl: url,
                toFile: filePath,
                progressInterval: 10,
                begin: downloadBegin,
                progress: downloadProgress,
                progressDivider: 1200
            });
    
            const downloadResult = await result.promise;
    
            if (downloadResult.statusCode === 200) {
                console.log(`✅ Downloaded: ${fileName}`);
            } else {
                console.error(`❌ Download failed for ${fileName}, Status: ${downloadResult.statusCode}`);
            }
        } catch (error) {
            console.error('Error downloading image:', error);
        }
    };

      const fetchAndDownloadImages = async () => {
        try {
          const {data} = await axios.get(
            'https://somprazquiz.digilateral.com/downloadAll/SOLARES',
          );

          if (!Array.isArray(data.files)) {
            throw new Error('The files field is not an array!');
          }

          for (const folderData of data.files) {
            if (!folderData.files || !Array.isArray(folderData.files)) {
              console.error('Invalid files data:', folderData);
              continue;
            }

            totalFiles += folderData.files.length;

            for (const file of folderData.files) {
              const {fileName, url, size} = file;
              if (!url) {
                console.error('Invalid URL for file:', fileName);
                continue;
              }

              await downloadImage(url, size, folderData.folder, fileName);
            }
          }

          // Alert.alert('Download Complete', 'All images have been downloaded successfully!');
          // setDownloadProgress(0)
        } catch (error) {
          console.error('Error fetching or downloading images:', error);
        }
      };

      fetchAndDownloadImages();
    };
    DownloadPage();
  }, []);

  return (
    <ImageBackground
      source={
        DeviceInfo.getDeviceType() === 'Tablet'
          ? require('../assets/NewFirstPage.png')
          : require('../assets/firstPageBg.jpeg')
      } // Replace with your background image path
      // source={Platform.OS === "ios" && Platform.isPad ?
      //   require('../assets/NewFirstPage.PNG') :
      //   require('../assets/firstPageBg.jpeg')
      // }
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
          }}>
          <Text style={{color: 'white'}}>Downloading Assets</Text>
          <View
            style={{
              height: 30,
              flexDirection: 'row',
              width: '100%',
              backgroundColor: 'black',
              borderRadius: 5,
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden', // Prevents overflow outside borders
            }}>
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: 'purple',
                  width: `${downloadProgress.toFixed(0)}%`,
                  justifyContent: 'center',
                  alignItems: 'center',
                  position: 'absolute',
                  left: 0,
                  right: 0,
                },
              ]}>
              {/* Optional: Add text in center */}

              <Animated.Text
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                {/* {`${downloadProgress.toFixed(0)}%`} */}
                <Text>{downloadProgress.toFixed(0)}%</Text>
              </Animated.Text>
            </Animated.View>
          </View>
        </SafeAreaView>
        {/* <Text style={{
                    marginBottom: 70,
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: 300,
                    textAlign: 'center',
                    color: "white"
                }}>Download Progress {downloadProgress}</Text> */}
        {/* <Text style={{
                    marginBottom: 70,
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: 300,
                    textAlign: 'center',
                    color: "white"
                }}>
                    {downloadProgress.toFixed(0)}% downloaded

                </Text> */}

        {/*<TouchableOpacity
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
          </TouchableOpacity>*/}
      </View>
    </ImageBackground>
  );
}
