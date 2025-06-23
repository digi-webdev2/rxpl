import { View, Text, StyleSheet, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import FastImage from 'react-native-fast-image'
import { useNavigation } from '@react-navigation/native';
import splashGif from "../assets/splash.gif";

export default function SplashScreen1() {
    const navigation = useNavigation();
    const [showGif, setShowGif] = useState(true);

    // useEffect(() => {
    //     // Hide GIF after 3 seconds (adjust to your GIF's duration)
    //     const timer = setTimeout(() => {
    //       setShowGif(false);
    //       navigation.replace('SplashPage');
    //     }, 800); // Adjust based on your GIF length
    
    //     return () => clearTimeout(timer);
    //   }, []);

    // useEffect(() => {
    //   const timer = setTimeout(() => {
    //     navigation.replace('SplashPage'); // Navigate to SplashPage after 3 seconds
    //   }, 1000);
  
    //   return () => clearTimeout(timer); // Clear timeout when component unmounts
    // }, []);
  return (
    <View style={{flex: 1, justifyContent: "center",backgroundColor: 'white'}}>
       {showGif ? <FastImage
              source={require('../assets/splash.gif')} // Replace with your image path
              //   style={styles.image1}
              style={{height: 250}}
              resizeMode="contain"
              onLoadEnd={()=>setTimeout(() => {
                setShowGif(false);
                navigation.replace('SplashPage');
              }, 200)}
            /> : ""}
    </View>
  )
}