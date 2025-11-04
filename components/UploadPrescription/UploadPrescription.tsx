import {
  View,
  Text,
  ImageBackground,
  TextInput,
  StyleSheet,
  Platform,
  Button,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  Modal,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import {SelectList} from 'react-native-dropdown-select-list';
import axios from 'axios';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import * as ImagePicker from 'react-native-image-picker';
// import * as ImageManipulator from "@oguzhnatly/react-native-image-manipulator";
import SubmitBtn from '../Form/SubmitBtn';
import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';
import * as FileSystem from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import ImageResizer from 'react-native-image-resizer';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

export default function UploadPrescription({navigation}) {
  const [selectedSpecility, setSelectedSpecility] = useState('');
  const [brands, setBrands] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [file, setFile] = useState(null);
  const [doctorName, setDoctorname] = useState('');
  const [phone, setPhone] = useState('');
  const [scCode, setScCode] = useState('');
  const [noRXNS, setNoRXNS] = useState('');
  const [rxnDuration, setRxnDuration] = useState('');
  const [loading, setLoading] = useState(false);
  const [key, setKey] = useState(1);
  const [key1, setKey1] = useState(2);

  const [StatusCheck, setStatusCheck] = useState(false);
  const [matchIds, setMatchId] = useState([]);
  const [mrId, setMrId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleErr, setModalVisibleErr] = useState(false);

  const insets = useSafeAreaInsets(); // Get safe area insets for iOS devices with a notch

  const isTablet = DeviceInfo.getDeviceType() === 'Tablet';

  const closeModal = () => {
    setModalVisible(false);
    navigation.navigate('ProfilePage');
  };

  const closeModal1 = () => {
    setModalVisibleErr(false);
  };

  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  useEffect(() => {
    // Cleanup function to reset the state
    return () => {
      setSelectedBrand(null);
      setSelectedSpecility('');
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        setMrId(detailsParse.ObjmrId);

        // Fetch initial data
        const response = await axios.get(
          `${socketUrl}/api/profile/${detailsParse.ObjmrId}`,
        );
        const isMatchOn = response.data.data[0].isMatchOn;
        setStatusCheck(isMatchOn);
      } catch (error) {
        setStatusCheck(false);
        // console.log("Error fetching data:", error);
      }
    };

    fetchData();
    console.log('StatusCheck', StatusCheck);

    const socket = io(socketUrl);

    // Listen for the "Join_Status_Updated_All" event
    let arr = [];
    // socket.on("Join_Status_Updated",(data) => {
    //   arr.push(data)
    //   const updatedPlayer = arr.find((player:any) => player._id === mrId);
    //   if (updatedPlayer) {
    //     setStatusCheck(updatedPlayer.isMatchOn);
    //   }
    // });
    socket.on('Join_Status_Updated', async data => {
      const details = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(details);
      const mrId = detailsParse.ObjmrId;

      const updatedPlayer = data.find(player => player._id === mrId);
      if (updatedPlayer) {
        setStatusCheck(updatedPlayer.isMatchOn);
      }
    });

    return () => {
      socket.off('Join_Status_Updated');
      socket.disconnect();
    };
  }, [StatusCheck]);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo', // Specify media type as photo
        allowsEditing: true, // Allow editing the image
        aspect: [4, 3], // Aspect ratio
        quality: 1, // High quality
      });

      if (!result.didCancel && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;

        // Compress the image using react-native-image-resizer
        const resizedImage = await ImageResizer.createResizedImage(
          imageUri, // Original image URI
          800, // New width (adjust as needed)
          800, // New height (adjust as needed)
          'JPEG', // Format (e.g., 'JPEG', 'PNG')
          30, // Compression quality (adjust as needed)
        );

        // Get file info to determine the size of the resized image
        const compressedFileInfo = await FileSystem.stat(resizedImage.uri);

        // Combine original and resized image details
        const compressedImageDetails = {
          ...result.assets[0], // Retain original details
          uri: resizedImage.uri, // Compressed image URI
          fileSize: compressedFileInfo.size, // File size after compression
        };

        setFile(compressedImageDetails);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'An error occurred while picking the image.');
    }
  };

  const cancelImage = () => {
    setFile(null); // Reset image to show upload icon again
  };

  // const data = [
  //   {key: 'General Practice', value: 'General Practice'},
  //   {key: 'Internal Medicine', value: 'Internal Medicine'},
  //   {key: 'Cardiology', value: 'Cardiology'},
  //   {key: 'Obstetrics', value: 'Obstetrics'},
  //   {key: 'Gynecology', value: 'Gynecology'},
  //   {key: 'Diabetes', value: 'Diabetes'},
  //   {key: 'Endocrinology', value: 'Endocrinology'},
  //   {key: 'Oncology', value: 'Oncology'},
  //   {key: 'Otolaryngology', value: 'Otolaryngology'},
  //   {key: 'Hematology', value: 'Hematology'},
  //   {key: 'Critical Care', value: 'Critical Care'},
  //   {key: 'Emergency Medicine', value: 'Emergency Medicine'},
  //   {key: 'Orthopedics', value: 'Orthopedics'},
  //   {key: 'Surgery', value: 'Surgery'},
  //   {key: 'Urology', value: 'Urology'},
  //   {key: 'Anesthesiology', value: 'Anesthesiology'},
  //   {key: 'Pediatrics', value: 'Pediatrics'},
  //   {key: 'Dermatology', value: 'Dermatology'},
  //   {key: 'Gastroenterology', value: 'Gastroenterology'},
  //   {key: 'Neurology', value: 'Neurology'},
  //   {key: 'Multispciality', value: 'Multispciality'},
  //   {key: 'Pulmonology', value: 'Pulmonology'},
  //   {key: 'Ophthalmology', value: 'Ophthalmology'},
  //   {key: 'Nephrology', value: 'Nephrology'},
  //   {key: 'Rheumatology', value: 'Rheumatology'},
  // ];

   const data = [
    {key: 'Distributor', value: 'Distributor'},
    {key: 'Stockist', value: 'Stockist'},
    {key: 'Retailer', value: 'Retailer'},
    {key: 'Mall', value: 'Mall'},
    {key: 'Department Store', value: 'Department Store'},
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          'https://dev.admin.rxpl.digilateral.com/api/fetchedBrandName',
        );

        // Map the API data to fit the required SelectList format (with `key` and `value` fields)
        const formattedData = response.data.map((item, index) => ({
          key: index.toString(),
          value: item.BrandName,
        }));

        setBrands(formattedData);
      } catch (error) {
        // console.log(error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const Id = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(Id);
        const mrId = detailsParse.ObjmrId;
        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/onlyGetMatchId/${mrId}`,
        );
        setMatchId(response.data.matchIds);
      } catch (error) {
        // console.log(error);
      }
    };

    fetchData();
  }, []);

  const handleDoctorNameChange = text => {
    // If the user deletes "Dr", reset it back
    if (!text.startsWith('Mr ')) {
      setDoctorname('Mr ' + text.replace('Mr ', '')); // Ensure "Dr " is always in the front
    } else {
      setDoctorname(text); // Allow normal text input after "Dr "
    }
  };

  const handleUploadPrescription = async () => {
    try {
      setLoading(true);
      // Get the current date and format it as dd-mm-yyyy
      const currentDate = new Date();
      const day = String(currentDate.getDate()).padStart(2, '0');
      const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are zero-based
      const year = currentDate.getFullYear();
      const formattedDate = `${day}-${month}-${year}`;

      // Get the file extension from the file URI
      if (file) {
        const uriParts = file?.uri?.split('.');
        const fileExtension = uriParts[uriParts?.length - 1];
        const fileName = `prescription_${Date.now()}.${fileExtension}`;
        const mimeType = file?.mimeType || `image/${fileExtension}`;

        // Get a presigned URL for S3 upload
        const { data: presignedData } = await axios.post(
          'https://somprazquiz.digilateral.com/getPresignedUrlrx',
          {
            fileName: fileName,
            fileType: mimeType,
          },
        );

        const { uploadUrl, key } = presignedData;

        const fileData = await FileSystem.readFile(file?.uri, 'base64');

        const byteArray = Uint8Array.from(atob(fileData), char =>
          char?.charCodeAt(0),
        );

        // Upload the file to S3 using fetch (Base64 encoded data)
        const response = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': mimeType, // Set content type explicitly
          },
          body: byteArray, // Send the Base64 encoded file data
        });

        if (response.ok) {
          const Id = await AsyncStorage.getItem('user-details');
          const detailsParse = JSON.parse(Id);
          const mrId = detailsParse.ObjmrId;
          // const matchIds = detailsParse.matchIds; // Assuming matchIds is an array

          if (!Array.isArray(matchIds) || matchIds.length === 0) {
            Alert.alert('No match IDs available for update');
            setLoading(false);
            return;
          }

          try {
            // Prepare the data for the API request
            const requestData = {
              Name: doctorName,
              Specility: selectedSpecility,
              MOBNO: phone,
              ScCode: scCode,
              BrandName: selectedBrand,
              NoRxns: noRXNS,
              RxnDuration: '1',
              PrescriptionImage: key,
              DateOfUpload: formattedDate,
            };

            // Make simultaneous API requests for all matchIds
            await Promise.all(
              matchIds.map(matchId =>
                axios.post(
                  `https://dev.admin.rxpl.digilateral.com/api/uploadPrescriptionData/${mrId}/${matchId}`,
                  requestData,
                ),
              ),
            );

            // Clear form data and navigate after successful updates
            setDoctorname('');
            setSelectedSpecility('');
            setScCode('');
            setPhone('');
            setSelectedBrand(null);
            setFile(null);
            setNoRXNS('');
            setLoading(false);
            setKey(prevKey => prevKey + 1);
            setKey1(prevKey => prevKey + 1);

            setModalVisible(true);

            // Alert.alert('Proof Uploaded Successfully');
          } catch (error) {
            setModalVisible(false);
            setLoading(false);
            setKey(prevKey => prevKey + 1);
            setKey1(prevKey => prevKey + 1);
            setModalVisibleErr(true);
            // Alert.alert('Failed to upload prescription data for all matches');
          }
        }
      }
      else if(selectedBrand && noRXNS){
        const Id = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(Id);
        const mrId = detailsParse.ObjmrId;
        // const matchIds = detailsParse.matchIds; // Assuming matchIds is an array

        if (!Array.isArray(matchIds) || matchIds.length === 0) {
          Alert.alert('No match IDs available for update');
          setLoading(false);
          return;
        }
        try {
          // Prepare the data for the API request
          const requestData = {
            Name: doctorName || "",
            Specility: selectedSpecility || "",
            MOBNO: phone || "",
            ScCode: scCode || "",
            BrandName: selectedBrand || "",
            NoRxns: noRXNS || "",
            RxnDuration: '1',
            PrescriptionImage: key || "",
            DateOfUpload: formattedDate,
          };

          // Make simultaneous API requests for all matchIds
          await Promise.all(
            matchIds.map(matchId =>
              axios.post(
                `https://dev.admin.rxpl.digilateral.com/api/uploadPrescriptionData/${mrId}/${matchId}`,
                requestData,
              ),
            ),
          );

          // Clear form data and navigate after successful updates
          setDoctorname('');
          setSelectedSpecility('');
          setScCode('');
          setPhone('');
          setSelectedBrand(null);
          setFile(null);
          setNoRXNS('');
          setLoading(false);
          setKey(prevKey => prevKey + 1);
          setKey1(prevKey => prevKey + 1);

          setModalVisible(true);

          // Alert.alert('Proof Uploaded Successfully');
        } catch (error) {
          console.log(error)
          setModalVisible(false);
          setLoading(false);
          setKey(prevKey => prevKey + 1);
          setKey1(prevKey => prevKey + 1);
          setModalVisibleErr(true);
          // Alert.alert('Failed to upload prescription data for all matches');
        }
      }
    } catch (error) {
      setModalVisibleErr(true);
      setLoading(false);
    }
  };

  const handleChangePhone = (input: any) => {
    const formattedInput = input.replace(/[^0-9]/g, '').slice(0, 10);
    setPhone(formattedInput);
  };

  const handleChangeScCode = (input: any) => {
    setScCode(input);
  };

  const handleChangeNoRxns = (input: any) => {
    setNoRXNS(input);
  };

  const handleChangeRxnDuration = (input: any) => {
    setRxnDuration(input);
  };

  const [checkDoctorName, setCheckDoctorName] = useState(false);
  const [checkSpciality, setCheckSpeciality] = useState(false);
  const [checkPhone, setCheckPhone] = useState(false);
  const [checkCustomerCode, setCheckCustomerCode] = useState(false);
  const [checkUploadProof, setCheckUploadProof] = useState(false);
  const [checkSubmitBtn, setCheckSubmitBtn] = useState(false);



  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;

        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getRestrictedComapanyDetails/${CompanyName}`,
        );
        console.log(response?.data?.data[0]?.UserRestrict[0])
        if (response?.data?.data[0]?.UserRestrict[0].DoctorName === 'true') {
          setCheckDoctorName(true);
        }
        if (
          response?.data?.data[0]?.UserRestrict[0].Speciality === 'true'
        ) {
          setCheckSpeciality(true);
        } if (response?.data?.data[0]?.UserRestrict[0].Phone === 'true') {
          setCheckPhone(true);
        } if (response?.data?.data[0]?.UserRestrict[0].ScCode === 'true') {
          setCheckCustomerCode(true);
        } if (
          response?.data?.data[0]?.UserRestrict[0].UploadProof === 'true'
        ) {
          setCheckUploadProof(true);
        } if (
          response?.data?.data[0]?.UserRestrict[0].SubmitProof === 'true'
        ) {
          setCheckSubmitBtn(true);
        } else {
          setCheckDoctorName(false);
          setCheckSpeciality(false);
          setCheckPhone(false);
          setCheckCustomerCode(false);
          setCheckUploadProof(false);
          setCheckSubmitBtn(false);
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
          updatedData?.UserRestrict[0]?.DoctorName === 'true'
        ) {
          setCheckDoctorName(true);
        }  if (
          updatedData?.CompanyName === CompanyName &&
          updatedData?.UserRestrict[0]?.Speciality === 'true'
        ) {
          setCheckSpeciality(true);
        }  if (
          updatedData?.CompanyName === CompanyName &&
          updatedData?.UserRestrict[0]?.Phone === 'true'
        ) {
          setCheckPhone(true);
        }  if (
          updatedData?.CompanyName === CompanyName &&
          updatedData?.UserRestrict[0]?.ScCode === 'true'
        ) {
          setCheckCustomerCode(true);
        }  if (
          updatedData?.CompanyName === CompanyName &&
          updatedData?.UserRestrict[0]?.UploadProof === 'true'
        ) {
          setCheckUploadProof(true);
        }  if (
          updatedData?.CompanyName === CompanyName &&
          updatedData?.UserRestrict[0]?.SubmitProof === 'true'
        ) {
          setCheckSubmitBtn(true);
        } else {
          setCheckDoctorName(false);
          setCheckSpeciality(false);
          setCheckPhone(false);
          setCheckCustomerCode(false);
          setCheckUploadProof(false);
          setCheckSubmitBtn(false);
        }
      } catch (error) {
        console.log('Error in Match_Updated:', error);
      }
    });
  }, []);

  return (
    <View style={{flex: 1}}>
      {StatusCheck ? (
        <ImageBackground
          source={require('../../assets/bgImage1.png')} // Replace with your background image path
          style={{flex: 1}}
          resizeMode="cover">
          <StatusBar hidden={false} backgroundColor={'black'} />
          <SafeAreaView style={styles.container}>
            <ScrollView
              automaticallyAdjustKeyboardInsets={true}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}>
              <View
                style={{
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}>
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={{
                    // position: 'absolute',
                    marginTop: -2
                  }}>
                  <MaterialIcons
                    name="arrow-back-ios"
                    size={34}
                    color="white"
                  />
                </TouchableOpacity>
                <TextInput
                  style={[styles.inputBox1,{backgroundColor: checkDoctorName
                    ? 'rgba(255,255,255,0.6)'
                    : 'lightgray'}]}
                  keyboardType="default"
                  autoCorrect={false}
                  placeholder="Name"
                  // placeholder="Customer Name"
                  placeholderTextColor="rgba(76, 0, 196, 1)"
                  value={doctorName}
                  editable={checkDoctorName ? true : false}
                  onChangeText={handleDoctorNameChange}
                />
               <View
                  style={{ opacity: checkSpciality ? 1 : 0.5 }} // Visually indicate it's disabled
                  pointerEvents={checkSpciality ? 'auto' : 'none'} // Disable interactions when false
                >
                  <SelectList
                    key={key1}
                    setSelected={val => setSelectedSpecility(val)}
                    data={data}
                    save="value"
                    boxStyles={[
                      styles.inputBox1,
                      {
                        backgroundColor: checkSpciality
                          ? 'rgba(255,255,255,0.6)'
                          : 'lightgray',
                      },
                    ]}
                    dropdownStyles={styles.dropdown}
                    dropdownTextStyles={styles.dropdownText}
                    defaultOption={{ key: '-', value: 'Select Customer Type' }}
                    inputStyles={
                      selectedSpecility
                        ? styles.selectedText
                        : styles.defaultOptionText
                    }
                  />
                </View>

                <TextInput
                  style={[styles.inputBox1,{backgroundColor: checkPhone
                    ? 'rgba(255,255,255,0.6)'
                    : 'lightgray'}]}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  placeholder="Phone"
                  placeholderTextColor="rgba(76, 0, 196, 1)"
                  value={phone}
                  maxLength={10}
                  editable={checkPhone ? true : false}
                  onChangeText={handleChangePhone}
                />
                <TextInput
                   style={[styles.inputBox1,{backgroundColor: checkCustomerCode
                    ? 'rgba(255,255,255,0.6)'
                    : 'lightgray'}]}
                  keyboardType="default"
                  autoCorrect={false}
                  placeholder="Customer Code"
                  placeholderTextColor="rgba(76, 0, 196, 1)"
                  value={scCode}
                  editable={checkCustomerCode ? true : false}
                  onChangeText={handleChangeScCode}
                />
                <SelectList
                  key={key}
                  setSelected={val => setSelectedBrand(val)}
                  data={brands}
                  save="value"
                  boxStyles={styles.inputBox1}
                  dropdownStyles={styles.dropdown}
                  dropdownTextStyles={styles.dropdownText}
                  defaultOption={{key: '-', value: 'Select Brand'}}
                  inputStyles={
                    selectedBrand
                      ? styles.selectedText
                      : styles.defaultOptionText
                  }
                />

                <TextInput
                  style={styles.inputBox1}
                  keyboardType="number-pad"
                  autoCorrect={false}
                  placeholder="No. of Purchase(s)"
                  placeholderTextColor="rgba(76, 0, 196, 1)"
                  value={noRXNS}
                  onChangeText={handleChangeNoRxns}
                />

                <TextInput
                  style={[styles.inputBox1,{backgroundColor: "lightgray"}]}
                  keyboardType="number-pad"
                  autoCorrect={false}
                  placeholder="Rxn Duration"
                  placeholderTextColor="rgba(76, 0, 196, 1)"
                  value={'1 (Default Factor)'}
                  editable={false}
                  // onChangeText={handleChangeRxnDuration}
                />

                <TouchableOpacity disabled={!checkUploadProof} onPress={checkUploadProof ? (file ? pickImage : pickImage) : ''}>
                  {file ? (
                    <>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                          padding: 20,
                          height: 170,
                          marginBottom: 20,
                          zIndex: 2,
                          backgroundColor: 'rgba(255,255,255,0.6)',
                        }}>
                        <FastImage
                          source={{uri: file.uri}}
                          style={styles.imagePreview}
                        />
                      </View>
                      <FontAwesome5
                        name="times-circle"
                        size={30}
                        color="red"
                        style={styles.closeIcon}
                        onPress={cancelImage}
                      />
                    </>
                  ) : (
                    <>
                      <View
                        style={{
                          alignItems: 'center',
                        }}>
                        <FontAwesome5
                          name="file-upload"
                          size={85}
                          color="pink"
                          style={styles.icon}
                          onPress={checkUploadProof ? (file ? cancelImage : pickImage) : null}
                        />
                        <View style={{alignItems: 'center'}}>
                          <Text
                            style={{
                              paddingTop: 10,
                              position: 'absolute',
                              color: 'rgba(76, 0, 196, 1)',
                              zIndex: 1,
                            }}>
                            Upload Proof
                          </Text>
                        </View>
                      </View>
                      <TextInput
                        onPress={checkUploadProof ? (file ? cancelImage : pickImage) : null}
                        style={styles.inputBox}
                        // placeholder="Upload Prescription"
                        editable={false}
                        placeholderTextColor="#888"
                      />
                    </>
                  )}
                </TouchableOpacity>

                <View
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <SubmitBtn
                    btnTitle={loading ? 'Wait...' : 'Submit'}
                    handleSubmit={handleUploadPrescription}
                    btnState={checkSubmitBtn ? loading : true}
                  />
                </View>
              </View>
            </ScrollView>
          </SafeAreaView>
        </ImageBackground>
      ) : (
        <View style={{flex: 1}}>
          <ImageBackground
            source={require('../../assets/bgImage1.png')} // Replace with your background image path
            style={{flex: 1}}
            resizeMode="cover">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                position: 'absolute',
                top: insets.top + (isTablet ? 15 : 10), // Adjusting top padding dynamically
                left: 10,
                zIndex: 10,
                padding: 8,
                borderRadius: 20,
                marginBottom: 30,
              }}>
              <MaterialIcons name="arrow-back-ios" size={34} color="white" />
            </TouchableOpacity>
            <StatusBar hidden={false} backgroundColor={'black'} />
            <SafeAreaView style={{flex: 1}}>
              <LinearGradient
                colors={['rgba(76, 0, 196, 0.4)', 'rgba(240, 11, 81, 0.5)']}
                start={{x: 0, y: 0}} // Starting from the left
                end={{x: 1, y: 0}} // Ending on the right
                style={{
                  flex: 1,
                  // flexDirection: "row",
                  // alignItems: "center",
                  justifyContent: 'space-between',
                  padding: 8,
                  // backgroundColor: "rgba(76, 0, 196, 0.2)",
                }}>
                <Text
                  style={{
                    textAlign: 'center',
                    fontSize: 15,
                    marginTop: 20,
                    fontFamily: 'Dosis-Medium',
                  }}>
                  No Live Match Available Today
                </Text>
              </LinearGradient>
            </SafeAreaView>
          </ImageBackground>
        </View>
      )}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View>
            <LinearGradient
              colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}} // Ending on the right
              style={styles.modalContent}>
              <Text style={styles.modalText}>Proof Uploaded Success</Text>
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
        onRequestClose={closeModal1}>
        <View style={styles.modalOverlay}>
          <View>
            <LinearGradient
              colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
              start={{x: 0, y: 0}} // Starting from the left
              end={{x: 1, y: 0}} // Ending on the right
              style={styles.modalContent}>
              <Text style={styles.modalText}>
                Failed to upload prescription data for all matches
              </Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    marginRight: 8,
    paddingTop: 40,
    position: 'absolute',
  },
  imagePreview: {
    width: 240,
    height: 160,
    borderRadius: 5,
    marginRight: 10,
  },
  closeIcon: {
    padding: 5,
    position: 'absolute',
    right: 10,
    zIndex: 10,
  },
  inputBox1: {
    height: Platform.OS === 'ios' ? hp('5%') : hp('auto'),
    width: wp('90%'),
    borderRadius: 5,
    borderColor: 'gray',
    borderWidth: 1,
    paddingLeft: wp('2%'),
    marginBottom: hp('2%'),
    backgroundColor: 'rgba(255,255,255,0.6)',
    fontSize: Platform.OS === 'ios' ? 15 : 17,
  },
  inputBox: {
    height: hp('22%'),
    width: wp('90%'),
    borderRadius: 5,
    borderColor: 'gray',
    borderWidth: 1,
    textAlign: 'center',
    paddingLeft: wp('2%'),
    marginBottom: hp('2%'),
    backgroundColor: 'rgba(255,255,255,0.6)',
    fontSize: Platform.OS === 'ios' ? 15 : 17,
  },
  // container: {
  //   flex: 1,
  //   marginTop: Platform.OS === "ios" ? hp("5%") : hp("8%"),
  //   marginBottom: Platform.OS === "ios" ? hp("2%") : hp("5%"),
  //   paddingHorizontal: wp("4%"),
  //   alignSelf: "center",
  //   backgroundColor: "rgba(76, 0, 196, 0.5)",
  //   marginLeft: 10,
  //   marginRight: 10,
  // },

  container: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? hp('5%') : hp('1%'),
    marginBottom: Platform.OS === 'ios' ? hp('2%') : hp('1%'),
    paddingHorizontal: wp('4%'),
    padding: 15,
    // paddingVertical: Platform.OS === 'ios' ? '-20%' : '35%',
    width: '95%', // Set the width to 90% to add equal spacing on both sides
    alignSelf: 'center', // Center the view horizontally
    backgroundColor: 'rgba(76, 0, 196, 0.5)',
    borderRadius: 10, // Optional: round corners for a cleaner look
  },

  dropdown: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Change background color of dropdown
    borderRadius: 5, // Optional: to match input box style
    borderColor: 'gray', // Optional: to add a border
    borderWidth: 1, // Optional: to add a border
  },
  dropdownText: {
    color: 'rgba(76, 0, 196, 1)', // Change text color of dropdown items
    fontSize: Platform.OS === 'ios' ? 15 : 17,
  },
  selectedText: {
    color: 'black', // Change color once an option is selected
    fontSize: Platform.OS === 'ios' ? 15 : 16,
    width: 300,
  },
  defaultOptionText: {
    color: 'rgba(76, 0, 196, 1)', // Change color once an option is selected
    fontSize: Platform.OS === 'ios' ? 15 : 16,
    width: 300,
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
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: 310,
    height: 110,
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
    borderRadius: 5,
    marginHorizontal: 10,
    backgroundColor: 'rgba(240, 11, 81, 0.4)',
    borderWidth: 1,
    borderColor: 'pink',
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});
