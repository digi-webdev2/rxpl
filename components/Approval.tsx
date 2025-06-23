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
  PermissionsAndroid,
  Modal,
  TextInput,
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
import AntdesignIcon from 'react-native-vector-icons/AntDesign';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';

export default function Approval() {
  const [approvalData, setApprovalData] = useState([]);
  const [spinner, setSpinner] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCaseNo, setActiveCaseNo] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisible1, setModalVisible1] = useState(false);

  const [uploadId1, setUploadId1] = useState(null);
  const [uploadId2, setUploadId2] = useState(null);

  const closeModal = () => {
    setModalVisible(false);
  };

  const closeModal1 = () => {
    setModalVisible(false)
    setModalVisible1(false);
  };

  const handleSubmit = async () => {
    try {
      const response = await axios.put(
        `https://dev.admin.rxpl.digilateral.com/api/reject/${mrId}/${uploadId}`,
      );
      setModalVisible1(true);
    } catch (error) {
      console.log(error);
    }
  };

  const toggleReply = caseNo => {
    setActiveCaseNo(prevCaseNo => (prevCaseNo === caseNo ? null : caseNo)); // Toggle the active caseNo
  };

  const [isRefreshEnabled, setIsRefreshEnabled] = useState(true);
  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setIsRefreshEnabled(scrollY === 0); // Enable refresh only at the top
  };

  // Responsive dimensions
  const {width} = Dimensions.get('window');
  const columnWidth = width / 6;

  const fetchData = async () => {
    try {
      const details = await AsyncStorage.getItem('user-details');
      if (details) {
        const detailsParse = JSON.parse(details);
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getUploadData/${detailsParse.ObjmrId}`,
        );
        setApprovalData(response.data.reverse());
        console.log(response.data.reverse());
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

  const requestPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'App needs access to your storage to save images',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.error('Permission error:', err);
        return false;
      }
    }
    return true;
  };

  const downloadImage = async fileName => {
    try {
        const apiUrl = `https://somprazquiz.digilateral.com/downloadObjectrx/${fileName}`;

        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const json = await response.json();
        const imageUrl = json.downloadUrl.url;

        if (!imageUrl) {
            throw new Error("Invalid image URL received from API");
        }

        const folderPath = `${RNFS.ExternalStorageDirectoryPath}/Download`;
        const filePath = `${folderPath}/${fileName}`;

        const folderExists = await RNFS.exists(folderPath);
        if (!folderExists) {
            await RNFS.mkdir(folderPath);
            console.log(`📂 Created folder: ${folderPath}`);
        }

        const downloadResult = await RNFS.downloadFile({ fromUrl: imageUrl, toFile: filePath }).promise;

        if (downloadResult.statusCode === 200) {
            console.log(`✅ Download successful! File saved to: ${filePath}`);

            const fileExists = await RNFS.exists(filePath);
            if (!fileExists) {
                console.log('❌ Downloaded file not found!');
                return;
            }

            // Save to Gallery (using @react-native-camera-roll/camera-roll)
            // try {
            //     const saved = await CameraRoll.save(filePath, { type: 'photo', album: 'MyAppImages' });
            //     console.log('📸 Image saved to Download Folder successfully!', saved);
            // } catch (galleryError) {
            //     console.error('❌ Error saving to gallery:', galleryError);
            // }


        } else {
            console.error(`❌ Download failed with status: ${downloadResult.statusCode}`);
        }
    } catch (error) {
        console.error('❌ Error downloading image:', error);
    }
};

  const handleOpenModal = async (mrId, uploadId) => {
    setUploadId1(mrId)
    setUploadId2(uploadId)
    setModalVisible(true);
  };

  const renderItem = ({item, index}) => {
    return (
      <View key={index}>
        {item?.MRUploadedData?.map((uploadItem, idx) => (
          <View key={idx}>
            <View
              key={idx}
              style={[
                styles.row,
                {backgroundColor: 'rgba(236, 240, 241,0.6)'},
              ]}>
              {/* Render the USERNAME only once for each uploadItem */}
              <Text
                style={[
                  styles.cell,
                  {
                    width: wp('20%'),
                    fontWeight: 500,
                    color: 'blue',
                    fontSize: 9,
                  },
                ]}>
                {item?.USERNAME}
              </Text>

              {/* Render the MRUploadedData details for each uploadItem */}
              <Text
                style={[
                  styles.cell,
                  {
                    width: wp('20%'),
                    fontWeight: 500,
                    color: 'blue',
                    fontSize: 9,
                    textAlign: 'left',
                  },
                ]}>
                {uploadItem?.DrName}
              </Text>
              <Text
                style={[
                  styles.cell,
                  {
                    width: wp('18%'),
                    fontWeight: 500,
                    color: 'blue',
                    textAlign: 'left',
                    fontSize: 9,
                  },
                ]}>
                {uploadItem?.Points}
              </Text>
              <Text
                style={[
                  styles.cell,
                  {
                    width: wp('18%'),
                    fontWeight: 500,
                    color: 'blue',
                    fontSize: 9,
                    textAlign: 'left',
                  },
                ]}>
                {uploadItem?.DateOfUpload}
              </Text>
              <Text
                style={[
                  styles.cell,
                  {
                    width: wp('20%'),
                    fontWeight: 500,
                    color: 'blue',
                    fontSize: 9,
                    textAlign: 'left',
                    flex: 1,
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  },
                ]}>
                {uploadItem?.TimeOfUpload}
              </Text>
              <TouchableOpacity
                onPress={() => toggleReply(uploadItem._id)}
                style={[
                  {
                    flex: 1,
                    justifyContent: 'space-around',
                    alignItems: 'flex-start',
                  },
                ]}>
                <AntdesignIcon
                  name={
                    activeCaseNo === uploadItem._id
                      ? 'minuscircleo'
                      : 'pluscircleo'
                  }
                  size={20}
                  color="blue"
                />
              </TouchableOpacity>
            </View>
            {activeCaseNo === uploadItem._id && (
              <View
                style={[
                  {
                    backgroundColor: 'rgba(236, 240, 241,0.6)',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    borderBottomWidth: 1,
                    paddingLeft: 10,
                    borderBottomColor: '#ddd',
                    //   marginTop: 8,
                  },
                ]}>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Edit:{' '}
                  <FontAwesome5
                    name="edit"
                    onPress={()=>handleOpenModal(item._id,uploadItem._id)}
                    size={17}
                    color="black"
                  />
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Status:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.Status}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Reason:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.Reason}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  ActionDate:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.ModifiedDate}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Speciality:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.Specility}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Brand Name:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.BrandName}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  No Rxns:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.NoRxns}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Rxn Duration:{' '}
                  <Text style={{color: 'black'}}>
                    {uploadItem?.RxnDuration}
                  </Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Score:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.Points}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Total Score:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.Points}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Challenger:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.role}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Previous_Team:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.teamA}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Opp_Team:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.teamB}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Mobile No:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.MOBNO}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  SCCode:{' '}
                  <Text style={{color: 'black'}}>{uploadItem?.ScCode}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  MRID: <Text style={{color: 'black'}}>{item?.MRID}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  HQ: <Text style={{color: 'black'}}>{item?.HQ}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  ZONE: <Text style={{color: 'black'}}>{item?.ZONE}</Text>
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  REGION: <Text style={{color: 'black'}}>{item?.REGION}</Text>
                </Text>
                <Text
                  onPress={() => downloadImage(uploadItem?.PrescriptionImage)}
                  style={[
                    styles.cell,
                    {textAlign: 'left', fontWeight: 'bold', fontSize: 10},
                  ]}>
                  Download: <Entypo name="download" size={20} color="black" />
                </Text>
              </View>
            )}
          </View>
        ))}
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
            <Text
              style={{
                textAlign: 'center',
                marginTop: 4,
                fontSize: 15,
                fontWeight: 'bold',
              }}>
              Approval Page
            </Text>
            <LinearGradient
              colors={
                Platform.OS === 'android'
                  ? ['rgba(76, 0, 196, 0.6)', 'rgba(240, 11, 81, 0.6)']
                  : ['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']
              }
              style={[styles.row, styles.header]}>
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
                MRNAME
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('20%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                DRNAME
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('18%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                POINTS
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('15%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}>
                DATE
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
                TIME
              </Text>
              <Text
                style={[
                  styles.headerText,
                  {
                    width: wp('20%'),
                    textAlign: 'left',
                    padding: 5,
                    fontSize: 10,
                    color: 'rgb(255,215,0)',
                  },
                ]}></Text>
            </LinearGradient>

            <FlatList
              data={approvalData}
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

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisible}
              onRequestClose={closeModal}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <View
                    style={[
                      styles.closeButton1,
                      {
                        flexDirection: 'row',
                        width: '110%',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                      },
                    ]}>
                    <TouchableOpacity onPress={() => setModalVisible(false)}>
                      <MaterialIcons name="cancel" size={30} color="purple" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.modalText}>Rejected</Text>
                  <TextInput
                    style={styles.inputBox}
                    keyboardType="default"
                    multiline
                    autoCorrect={false}
                    placeholder="Reason*"
                    placeholderTextColor="rgba(76, 0, 196, 1)"
                    // value={Query}
                    // onChangeText={handleChangeQuery}
                  />
                  <View style={styles.buttonContainer1}>
                    <TouchableOpacity
                      style={[styles.modalButton]}
                      onPress={handleSubmit}>
                      <Text style={styles.btnText}>Submit</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisible1}
              onRequestClose={closeModal1}>
              <View style={styles.modalOverlay1}>
                <View>
                  <LinearGradient
                    colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                    start={{x: 0, y: 0}} // Starting from the left
                    end={{x: 1, y: 0}} // Ending on the right
                    style={styles.modalContent1}>
                    <Text style={styles.modalText1}>
                      Status Updated Success
                    </Text>
                    <View style={styles.buttonContainer}>
                      <TouchableOpacity
                        style={[styles.modalButton1]}
                        onPress={closeModal1}>
                        <Text style={styles.btnText1}>OK</Text>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </View>
              </View>
            </Modal>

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
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    color: 'blue',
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
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    // borderRadius: Platform.OS === "ios" ? 10 : 10, // Different radius for gradient on Android
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
    borderRadius: 10,
  },
  closeButton1: {
    // marginTop: 20,
    borderRadius: 5,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: 310,
    height: 410,
  },
  modalText: {
    fontSize: 17,
    marginBottom: 20,
    textAlign: 'left',
    color: 'black',
  },
  buttonContainer1: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginTop: 10,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    // marginHorizontal: -30,',
    backgroundColor: 'rgba(240, 11, 81, 0.8)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
    width: 100,
  },
  inputBox: {
    height: Platform.OS === 'ios' ? 22 * 11 : 22 * 11,
    width: '100%',
    borderRadius: 5,
    borderColor: 'gray',
    borderWidth: 1,
    paddingLeft: wp('2%'),
    textAlign: 'left',
    textAlignVertical: 'top',
    backgroundColor: 'rgba(255,255,255,0.6)',
    fontSize: Platform.OS === 'ios' ? 15 : 17,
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
    // backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: 310,
    height: 110,
  },
  modalText1: {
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
  modalButton1: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText1: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});
