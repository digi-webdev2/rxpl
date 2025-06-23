import {
  View,
  Text,
  ScrollView,
  Image,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';

import * as RNFS from 'react-native-fs';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import DeviceInfo from 'react-native-device-info';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

// Extend Day.js with plugins
dayjs.extend(utc);
dayjs.extend(timezone);

export default function ThirdMonthMatches({
  brandSelect,
  navigation,
  selectedMonth,
}) {
   const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState([]);
  const socketUrl = 'https://dev.admin.rxpl.digilateral.com';

  const [companyMonthFirst, setCompanyMonthFirst] = useState(selectedMonth);
  const [month, year] = companyMonthFirst?.split(' ');
  const [companyImg, setCompanyImg] = useState(null);

  useEffect(() => {
    const fetchApiData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse?.BusinessUnit;
        // const getDetails = await axios.get(
        //   `https://dev.admin.rxpl.digilateral.com/api/getAllCompanyMonths/${CompanyName}`,
        // );
        setCompanyMonthFirst(selectedMonth);
      } catch (error) {
        console.log('Error', error);
      }
    };
    fetchApiData();
  }, []);

  useEffect(() => {
    if (!month || !year) return; // 🛑 Skip fetch if values are missing

    const fetchApiData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        if (!details) throw new Error('No user details found in AsyncStorage');

        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse?.BusinessUnit;

        const response = await axios.get(
          `https://dev.admin.rxpl.digilateral.com/api/getAllImagesByAdminCompany/${CompanyName}`,
        );
        const images = response.data.images || [];

        let matchedImage = images.find(
          url =>
            typeof url === 'string' &&
            url.includes(CompanyName) &&
            url.includes(`${month}-${year}`),
        );

        setCompanyImg(matchedImage || null);
      } catch (error) {
        console.log('Error fetching image:', error);
      }
    };

    fetchApiData();
  }, [month, year]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const details = await AsyncStorage.getItem('user-details');
        const detailsParse = JSON.parse(details);
        const CompanyName = detailsParse.BusinessUnit;
        const TeamName = detailsParse.TeamName;
        const mrId = detailsParse.ObjmrId;

        if (brandSelect === 'Nucoxia') {
          const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getAdminUploadMatchesMonthWiseNpl/${CompanyName}/${month}/${year}/${TeamName}/${brandSelect}`,
          );

          // Filter out objects where TeamB is null, undefined, or an empty string
          const filteredData = response.data.data.filter(
            item =>
              item.TeamB !== null &&
              item.TeamB !== undefined &&
              item.TeamB.trim() !== '',
          );

          setData(filteredData);
        } else if (brandSelect === 'ONG') {
          const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getAdminUploadMatchesMonthWiseNpl/${CompanyName}/${month}/${year}/${TeamName}/${brandSelect}`,
          );

          // Filter out objects where TeamB is null, undefined, or an empty string
          const filteredData = response.data.data.filter(
            item =>
              item.TeamB !== null &&
              item.TeamB !== undefined &&
              item.TeamB.trim() !== '',
          );

          setData(filteredData);
        }
         else {
          const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getAdminUploadMatchesMonthWise/${CompanyName}/${month}/${year}/${TeamName}`,
          );

          // Filter out objects where TeamB is null, undefined, or an empty string
          const filteredData = response.data.data.filter(
            item =>
              item.TeamB !== null &&
              item.TeamB !== undefined &&
              item.TeamB.trim() !== '',
          );

          setData(filteredData);
        }

        if(selectedMonth === "Q1" || "Q2" || "Q3" || "Q4"){
const response = await axios.get(
            `https://dev.admin.rxpl.digilateral.com/api/getAdminUploadMatchesNplQTR/${CompanyName}/${month}/${TeamName}`,
          );

          // Filter out objects where TeamB is null, undefined, or an empty string
          const filteredData = response.data.data.filter(
            item =>
              item.TeamB !== null &&
              item.TeamB !== undefined &&
              item.TeamB.trim() !== '',
          );

          setData(filteredData);
        }
      } catch (error) {
        // console.log('Error fetching match data:', error.message);
      }
    };

    fetchData();
  }, [companyMonthFirst, year, brandSelect]);

  // const [checkMatchType, setMatchType] = useState(false);
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const details = await AsyncStorage.getItem('user-details');
  //       const detailsParse = JSON.parse(details);
  //       const CompanyName = detailsParse.BusinessUnit;

  //       const response = await axios.get(
  //         `https://dev.admin.rxpl.digilateral.com/api/getRestrictedComapanyDetails/${CompanyName}`,
  //       );
  //       if (response?.data?.data[0]?.UserRestrict[0].MatchType === 'true') {
  //         setMatchType(true);
  //       } else {
  //         setMatchType(false);
  //       }
  //     } catch (error) {
  //       console.error('Error', error.message || error);
  //     }
  //   };

  //   fetchData();
  //   const socket = io(socketUrl);

  //   socket.on('restrictCompanyDetails_Updated', async updatedData => {
  //     try {
  //       const details = await AsyncStorage.getItem('user-details');
  //       const detailsParse = JSON.parse(details);
  //       const CompanyName = detailsParse.BusinessUnit;
  //       if (
  //         updatedData?.CompanyName === CompanyName &&
  //         updatedData?.UserRestrict[0]?.MatchType === 'true'
  //       ) {
  //         setMatchType(true);
  //       } else {
  //         setMatchType(false);
  //       }
  //     } catch (error) {
  //       console.log('Error in Match_Updated:', error);
  //     }
  //   });
  // }, []);

  const ItemSeparator = () => (
    <View
      style={{
        height: 1.3,
        backgroundColor: 'rgba(240, 11, 81, 1)',
      }}
    />
  );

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
      return fullMonthYear; // fallback safely
    }

    const date = new Date(`${year}-${monthNumber}-01`);

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: '2-digit',
    }).format(date);
  }

  return (
    <LinearGradient
      colors={['rgba(76, 0, 196, 0.5)', 'rgba(240, 11, 81, 0.4)']}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 0}}
      style={{flex: 1}}>
      {data.length > 0 ? (
        <FlatList
          data={data}
           keyExtractor={(item, index) => `${item?.TeamA}-${item?.TeamB}-${item?.MatchDates}-${index}`}
          renderItem={({item, index}) => {
            const calculatedIndex = data.length - index;
            const teamAScore = item?.TeamAScore || '0';

            const teamBScore = item?.TeamBScore || '0';


            return (
              <TouchableOpacity
                style={{flex: 1}}
                onPress={() => {
                  navigation.navigate('MonthWisePreview', {
                    item,
                    index: calculatedIndex,
                    month: companyMonthFirst,
                    year: year,
                    monthData: month,
                  });
                }}>
                <LinearGradient
                  colors={['rgba(76, 0, 196, 0.1)', 'rgba(240, 11, 81, 0.1)']}
                  start={{x: 0, y: 0}} // Starting from the left
                  end={{x: 1, y: 0}} // Ending on the right
                  style={{
                    // flexDirection: "row",
                    // alignItems: "center",
                    justifyContent: 'space-between',
                    // paddingLeft: 22,
                    // paddingRight: 22,
                    padding: Platform.OS === 'ios' ? 0 : 8,
                    //   backgroundColor: "rgba(76, 0, 196, 0.2)",
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        alignContent: 'center',
                      }}>
                      {item?.TeamA ? (
                        <>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Image
                              // source={teamLogos[item.teamA]}
                              source={{
                                uri: `file://${
                                  RNFS.DocumentDirectoryPath
                                }/100x100/${item?.TeamA?.replace(
                                  /\s+/g,
                                  '',
                                )}.png`,
                              }}
                              style={{
                                width:
                                  DeviceInfo.getDeviceType() === 'Tablet'
                                    ? 65
                                    : 50,
                                height:
                                  DeviceInfo.getDeviceType() === 'Tablet'
                                    ? 65
                                    : 50,
                              }}
                            />
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize:
                                  DeviceInfo.getDeviceType() === 'Tablet'
                                    ? 15
                                    : 14,
                                marginLeft: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                                width: 40,
                              }}>
                              {teamAScore}
                            </Text>
                          </View>
                        </>
                      ) : (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}>
                          <Text
                            style={{
                              fontWeight: 'bold',
                              color: 'white',
                              fontSize: Platform.OS === 'ios' ? 20 : 17,
                              fontFamily: 'Dosis-SemiBold',
                              marginLeft: 10,
                            }}>
                            {item.TeamA}
                          </Text>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginLeft: 20,
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize: 18,
                                marginRight: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                              }}>
                              {teamAScore}
                            </Text>
                          </View>
                        </View>
                      )}
                    </View>

                    <View
                      style={{
                        width: Platform.OS === 'ios' ? 37 : 37,
                        height: Platform.OS === 'ios' ? 37 : 37,
                        // backgroundColor: "white",
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 20,
                        borderWidth: 1,
                        borderColor: 'rgba(76, 0, 196, 0.6)',
                      }}>
                      <Text

                        style={{
                          marginHorizontal: 10,
                          fontStyle: 'italic',
                          fontSize:
                            DeviceInfo.getDeviceType() === 'Tablet' ? 15 : 12,
                          fontFamily: 'Dosis-SemiBold',
                        }}>
                        vs
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        alignContent: 'center',
                      }}>
                      {item?.TeamB ? (
                        <>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize:
                                  DeviceInfo.getDeviceType() === 'Tablet'
                                    ? 15
                                    : 14,
                                marginRight: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                                width: 40,
                              }}>
                              {teamBScore}
                            </Text>
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Image
                              // source={teamLogos[item.teamB]}
                              source={{
                                uri: `file://${
                                  RNFS.DocumentDirectoryPath
                                }/100x100/${item?.TeamB?.replace(
                                  /\s+/g,
                                  '',
                                )}.png`,
                              }}
                              style={{
                                width:
                                  DeviceInfo.getDeviceType() === 'Tablet'
                                    ? 65
                                    : 50,
                                height:
                                  DeviceInfo.getDeviceType() === 'Tablet'
                                    ? 65
                                    : 50,
                              }}
                            />
                          </View>
                        </>
                      ) : (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginRight: 20,
                            }}>
                            <Text
                              style={{
                                textAlign: 'center',
                                fontSize: 18,
                                marginRight: 10,
                                fontFamily: 'Dosis-Bold',
                                color: 'white',
                              }}>
                              {teamBScore}
                            </Text>
                          </View>
                          <Text
                            style={{
                              fontWeight: 'bold',
                              color: 'white',
                              fontSize: Platform.OS === 'ios' ? 20 : 17,
                              fontFamily: 'Dosis-SemiBold',
                              marginRight: 10,
                            }}>
                            {item.TeamB}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text
                      style={{
                        color: 'white',
                        fontFamily: 'Dosis-Bold',
                        fontSize:
                          DeviceInfo.getDeviceType() === 'Tablet'
                            ? 14
                            : Platform.OS === 'ios'
                            ? 12
                            : 15,
                        paddingBottom: Platform.OS === 'ios' ? 4 : 0,
                      }}>
                      {item?.Winner}
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            );
          }}
          ItemSeparatorComponent={ItemSeparator} // Add the separator component here
        />
      ) : companyImg !== null ? (
        <Image
          source={{
            uri: `${companyImg}`,
          }}
          style={{
            width: DeviceInfo.getDeviceType() === 'Tablet' ? '100%' : '100%',
            height: DeviceInfo.getDeviceType() === 'Tablet' ? '100%' : '100%',
          }}
        />
      ) : (
        <Text
          style={{
            textAlign: 'center',
            fontSize: 8,
            marginTop: 20,
            fontWeight: 300,
            fontFamily: 'Dosis-SemiBold',
          }}>
          Data Not Found For{' '}
          {['Q1', 'Q2', 'Q3', 'Q4'].includes(companyMonthFirst.trim())
            ? companyMonthFirst.trim()
            : formatMonthYear(companyMonthFirst.trim())}
        </Text>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
