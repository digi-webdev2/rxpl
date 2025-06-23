import {
  View,
  Text,
  ImageBackground,
  StatusBar,
  SafeAreaView,
  Platform,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import React, {useState} from 'react';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import SubmitBtn from '../Form/SubmitBtn';
import LinearGradient from 'react-native-linear-gradient';

export default function CreateRoom() {
  const [maxAccept, setMaxAccept] = useState('');
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isDatePickerVisibleEnd, setDatePickerVisibilityEnd] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedEndDate, setSelectedEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleErr, setModalVisibleErr] = useState(false);

  const closeModal = () => {
    setModalVisible(false);
  };
  const closeModal1 = () => {
    setModalVisibleErr(false);
  };

  const handleChangeMaxAccept = (input: any) => {
    setMaxAccept(input);
  };

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const showDatePicker1 = () => {
    setDatePickerVisibilityEnd(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const hideDatePicker1 = () => {
    setDatePickerVisibilityEnd(false);
  };

  const handleConfirm = date => {
    const formattedDate = `${date.getDate().toString().padStart(2, '0')}-${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, '0')}-${date.getFullYear()}`;
    setSelectedDate(formattedDate);
    hideDatePicker();
  };

  const handleConfirm1 = date => {
    const formattedDate = `${date.getDate().toString().padStart(2, '0')}-${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, '0')}-${date.getFullYear()}`;
    setSelectedEndDate(formattedDate);
    hideDatePicker1();
  };

  const handleCreateRoom = async () => {
    try {
      setLoading(true);
      const Id = await AsyncStorage.getItem('user-details');
      const detailsParse = JSON.parse(Id);
      const mrId = detailsParse.ObjmrId;
      if (!selectedDate || !maxAccept) {
        // Alert.alert('Please Fill all Details');
        setModalVisibleErr(true)
        setLoading(false);
      }
      const data = await axios.post(
        `https://dev.admin.rxpl.digilateral.com/api/SendChallengeByManager/${mrId}`,
        {
          challengeDate: selectedDate,
          maxAccepts: maxAccept,
          challengeEndDate: selectedEndDate,
        },
      );
      setModalVisible(true);
      setLoading(false);
      setSelectedDate('');
      setSelectedEndDate('');
      setMaxAccept('');
      // Alert.alert('Challenge Request Sent Success...');
    } catch (error: any) {
      setLoading(false);
      // Alert.alert(error.message);
      setModalVisibleErr(true)
    }
  };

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
            <View
              style={{
                flexDirection: 'column',
                justifyContent: 'center',
              }}>
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: 20,
                }}>
                <TouchableOpacity onPress={showDatePicker}>
                  <TextInput
                    style={styles.inputBox1}
                    placeholder="Select Challenge Start Date"
                    placeholderTextColor="rgba(76, 0, 196, 1)"
                    value={selectedDate}
                    editable={false} // Makes the TextInput non-editable
                    onPress={showDatePicker}
                  />
                </TouchableOpacity>

                <DateTimePickerModal
                  isVisible={isDatePickerVisible}
                  mode="date"
                  onConfirm={handleConfirm}
                  onCancel={hideDatePicker}
                  display={Platform.OS === 'ios' ? 'inline' : 'default'} // Ensures consistent styling
                  minimumDate={new Date()}
                />

                <TextInput
                  style={styles.inputBox1}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  placeholder="Enter Max Accepts"
                  placeholderTextColor="rgba(76, 0, 196, 1)"
                  value={maxAccept}
                  onChangeText={handleChangeMaxAccept}
                />

                <TouchableOpacity onPress={showDatePicker1}>
                  <TextInput
                    style={styles.inputBox1}
                    placeholder="Select Challenge End Date"
                    placeholderTextColor="rgba(76, 0, 196, 1)"
                    value={selectedEndDate}
                    editable={false} // Makes the TextInput non-editable
                    onPress={showDatePicker1}
                  />
                </TouchableOpacity>

                <DateTimePickerModal
                  isVisible={isDatePickerVisibleEnd}
                  mode="date"
                  onConfirm={handleConfirm1}
                  onCancel={hideDatePicker1}
                  display={Platform.OS === 'ios' ? 'inline' : 'default'} // Ensures consistent styling
                  minimumDate={new Date()}
                />

                <View
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <SubmitBtn
                    btnTitle={loading ? 'Wait...' : 'SET CHALLENGE'}
                    handleSubmit={handleCreateRoom}
                    btnState={loading}
                  />
                </View>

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
                        <Text style={styles.modalText}>
                          Challenge Send Success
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
                  onRequestClose={closeModal1}>
                  <View style={styles.modalOverlay}>
                    <View>
                      <LinearGradient
                        colors={['rgba(76, 0, 196, 1)', 'rgba(240, 11, 81, 1)']}
                        start={{x: 0, y: 0}} // Starting from the left
                        end={{x: 1, y: 0}} // Ending on the right
                        style={styles.modalContent}>
                        <Text style={styles.modalText}>
                          Something Weng Wrong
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
            </View>
          </ScrollView>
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
