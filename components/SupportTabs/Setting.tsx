import {
  View,
  Text,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Image,
  Modal,
  ActivityIndicator,
  Linking,
  TouchableWithoutFeedback,
} from 'react-native';
import React, {useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {CommonActions} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import SubmitBtn from '../Form/SubmitBtn';
import DeviceInfo from 'react-native-device-info';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Setting({navigation}) {
  const [Mobile, setMobile] = useState('');
  const [Query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalVisibleDisclamer, setModalVisibleDisclamer] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleSend, setModalVisibleSend] = useState(false);
  const [modalVisibleSendError, setModalVisibleSendError] = useState(false);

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

  const handleOpenDisclamer = () => {
    setModalVisibleDisclamer(true);
  };

  const closeModal1 = () =>{
    setModalVisibleSend(false);
  }

  const closeModal2 = () =>{
    setModalVisibleSendError(false);
  }

  const closeModal = () => {
    setModalVisible(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'SplashPage'}], // Only the SplashPage route remains in the stack
      }),
    );
  };

  const handleNavigateBack = async () => {
    navigation.goBack();  
  };

  const handleChangeMobile = (input: any) => {
    setMobile(input);
  };

  const handleChangeQuery = (input: any) => {
    setQuery(input);
  };

  const handleSendQuery = async () => {
    try {
      setLoading(true);
      const Id = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(Id);
      const mrId = detailsParse.ObjmrId;
      if (!Mobile || !Query) {
        setModalVisibleSendError(true)
        // Alert.alert('Please Fill all Details');
        setLoading(false);
      }
      const data = await axios.post(
        `https://dev.admin.rxpl.digilateral.com/api/sendQueryMr/${mrId}`,
        {
          Mobile: Mobile,
          Query: Query,
        },
      );
      setLoading(false);
      setMobile('');
      setQuery('');
      setModalVisibleSend(true)
    } catch (error: any) {
      setLoading(false);
      setModalVisibleSend(false)
      setModalVisibleSendError(true)
      console.log(error.message);
    }
  };

  const handleNavigateToPrivacyPage = async () => {
    await Linking.openURL('https://digilateral.com/privacy-policy/');
  };

  const insets = useSafeAreaInsets(); // Get safe area insets for iOS devices with a notch

  const isTablet = DeviceInfo.getDeviceType() === 'Tablet';

  return (
    <View style={{flex: 1}}>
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
             <TouchableOpacity onPress={() => navigation.goBack()} style={{
              width: 40,
              flexDirection: 'row',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              marginTop: 10,
              borderRadius: 50,
              borderColor: "blue"
            }}>
              <MaterialIcons name="arrow-back-ios" size={34} color="white" />

            </TouchableOpacity>
            <View
              style={{
                flexDirection: 'column',
                justifyContent: 'center',
                marginTop: 10
              }}>
              {/* <Text
                style={{
                  padding: 4,
                  textAlign: 'left',
                  fontFamily: 'Dosis-Bold',
                  fontSize: Platform.OS === 'ios' ? 35 : 30,
                  fontWeight: 500,
                  color: 'purple',
                  marginBottom: 6,
                  // textShadowColor: "black",
                  // textShadowRadius: 3,
                }}>
                Support
              </Text> */}
              <TextInput
                style={styles.inputBox1}
                keyboardType="number-pad"
                autoCorrect={false}
                placeholder="Mobile No*"
                placeholderTextColor="rgba(76, 0, 196, 1)"
                value={Mobile}
                maxLength={10}
                onChangeText={handleChangeMobile}
              />
              <TextInput
                style={styles.inputBox}
                keyboardType="default"
                multiline
                autoCorrect={false}
                placeholder="Your Query*"
                placeholderTextColor="rgba(76, 0, 196, 1)"
                value={Query}
                onChangeText={handleChangeQuery}
              />
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <SubmitBtn
                  btnTitle={loading ? 'Wait...' : 'Send'}
                  handleSubmit={handleSendQuery}
                  btnState={loading}
                />
              </View>
            </View>
            {/* <View
              style={{
                marginTop: 30,
                flex: 1,
                justifyContent: 'center',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 30,
              }}>
              <TouchableOpacity
                onPress={handleOpenDisclamer}
                style={{alignItems: 'center'}}>
                <Image
                  source={require('../../assets/danger.png')}
                  style={{width: 30, height: 30}}
                />
                <Text
                  style={{
                    color: 'white',
                    marginTop: 1,
                    width: 80,
                    textAlign: 'center',
                  }}>
                  Disclaimer
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleNavigateToPrivacyPage}
                style={{alignItems: 'center'}}>
                <Image
                  source={require('../../assets/privacy-policy.png')}
                  style={{width: 30, height: 30}}
                />
                <Text
                  style={{
                    color: 'white',
                    marginTop: 1,
                    width: 100,
                    textAlign: 'center',
                  }}>
                  Privacy Policy
                </Text>
              </TouchableOpacity>
            </View> */}
          </ScrollView>
          <Modal
            visible={modalVisibleDisclamer}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setModalVisibleDisclamer(false)}
            onTouchCancel={() => setModalVisibleDisclamer(false)}>
            {/* <TouchableWithoutFeedback
                onPress={() => setModalVisibleDisclamer(false)}
              > */}
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 0.4)', 'rgba(240, 11, 81, 0.4)']}
                  start={{x: 0, y: 0}} // Starting from the left
                  end={{x: 1, y: 0}}
                  style={{padding: 14, borderRadius: 10}}>
                  <View style={{alignItems: 'flex-end'}}>
                    <TouchableOpacity
                      onPress={() => setModalVisibleDisclamer(false)}>
                      <Entypo name="cross" size={25} color="rgba(76,0,126,1)" />
                    </TouchableOpacity>
                  </View>
                  <Text
                    style={{
                      textAlign: 'center',
                      fontFamily: 'Dosis-Bold',
                      fontSize: 25,
                      color: 'purple',
                    }}>
                    Disclaimer
                  </Text>
                  <ScrollView
                    style={{padding: 20}}
                    showsVerticalScrollIndicator={false}>
                    <Text
                      style={{
                        fontFamily: 'times',
                        fontSize: 18,
                        color: 'white',
                      }}>
                      © 2024 DIGI-LATERAL Solutions. All rights reserved. The
                      application, RxPL, and all associated names, themes, and
                      elements are designed as a motivational and gamified tool
                      to encourage healthy competition and enhance productivity.
                      {'\n\n'}
                      While RxPL incorporates sports-inspired themes, it does
                      not claim any association with or endorsement by any
                      real-world sports leagues, teams, players, or
                      organizations. All representations within the application
                      are intended for engagement and entertainment purposes
                      only.
                      {'\n\n'}
                      All trademarks, logos, and names of actual teams, leagues,
                      or organizations remain the property of their respective
                      owners. The team names and logos used in RxPL are entirely
                      fictional and created solely for thematic engagement. Any
                      resemblance to existing names, logos, or entities is
                      coincidental and unintentional.
                      {'\n\n'}
                      RxPL awards points based on user inputs and interactions
                      within the application, using a gamified scoring system
                      inspired by sports. This application is designed for
                      internal use within participating organizations and is not
                      intended for public or commercial use.
                      {'\n\n'}
                      If any individual, team, organization, or association has
                      concerns regarding the content or representation within
                      RxPL, they are encouraged to contact us at
                      info@digilateral.com. We will address any legitimate
                      concerns promptly and reasonably.
                      {'\n\n'}
                      Digilateral Solutions has taken reasonable efforts to
                      ensure compliance with applicable laws and regulations. By
                      using RxPL, participants agree to its terms, conditions,
                      and the intended purpose of its gamified design.
                      Digilateral Solutions assumes no liability for any
                      misinterpretation of the content or functionality of RxPL.
                    </Text>
                  </ScrollView>
                </LinearGradient>
              </View>
            </View>
            {/* </TouchableWithoutFeedback> */}
          </Modal>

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
                  <Text style={styles.modalText}>Logout Success</Text>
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
            visible={modalVisibleSend}
            onRequestClose={closeModal1}>
            <View style={styles.modalOverlay}>
              <View>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                  start={{x: 0, y: 0}} // Starting from the left
                  end={{x: 1, y: 0}} // Ending on the right
                  style={styles.modalContent}>
                  <Text style={styles.modalText}>Message Sent Success. We'll get back to you here shortly.</Text>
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

          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisibleSendError}
            onRequestClose={closeModal2}>
            <View style={styles.modalOverlay}>
              <View>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                  start={{x: 0, y: 0}} // Starting from the left
                  end={{x: 1, y: 0}} // Ending on the right
                  style={styles.modalContent}>
                  <Text style={styles.modalText}>Something went wrong</Text>
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={[styles.modalButton]}
                      onPress={closeModal2}>
                      <Text style={styles.btnText}>OK</Text>
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? hp('5%') : hp('1%'),
    marginBottom: Platform.OS === 'ios' ? hp('2%') : hp('1%'),
    paddingHorizontal: wp('4%'),
    // paddingVertical: Platform.OS === 'ios' ? '-20%' : '20%',
    width: '95%', // Set the width to 90% to add equal spacing on both sides
    alignSelf: 'center', // Center the view horizontally
    backgroundColor:
    Platform.OS === "ios" ? "rgba(76, 0, 196, 0.5)" : "rgba(76, 0, 196, 0.5)",
    // backgroundColor: 'rgba(76, 0, 196, 0.5)',
    // borderRadius: 10, // Optional: round corners for a cleaner look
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
    height: Platform.OS === 'ios' ? 22 * 15 : 22 * 15,
    width: '100%',
    borderRadius: 5,
    borderColor: 'gray',
    borderWidth: 1,
    paddingLeft: wp('2%'),
    marginBottom: hp('2%'),
    textAlign: 'left',
    textAlignVertical: 'top',
    backgroundColor: 'rgba(255,255,255,0.6)',
    fontSize: Platform.OS === 'ios' ? 15 : 17,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Semi-transparent background
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    backgroundColor: 'lightgray',
    padding: 0,
    // alignItems: "center",
    borderRadius: 10,
    marginLeft: 10,
    marginRight: 10,
    height: 500,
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
    height: 120,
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
    backgroundColor: "rgba(240, 11, 81, 0.4)",
    borderWidth: 1,
    borderColor: "pink"
  },
  btnText: {
    color: 'white',
    fontSize: Platform.OS === 'ios' ? 15 : 12,
    textAlign: 'center',
    fontWeight: Platform.OS === 'ios' ? '600' : 'bold', // Different font weight
  },
});
