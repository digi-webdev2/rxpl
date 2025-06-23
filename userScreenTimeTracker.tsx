import {useEffect, useState, useRef} from 'react';
import {AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useScreenTimeTracker = () => {
  const [screenTime, setScreenTime] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const appState = useRef(AppState.currentState);
  const startTime = useRef(null);

  useEffect(() => {
    const loadScreenTime = async () => {
      try {
        const storedTime = await AsyncStorage.getItem('screenTime');
        console.log('Loaded screen time:', storedTime); // Debugging log

        const initialTime = storedTime ? parseInt(storedTime, 10) : 0;
        setScreenTime(initialTime);
        setIsLoaded(true);
        startTime.current = Date.now();
      } catch (error) {
        console.error('Error loading screen time:', error);
      }
    };

    loadScreenTime();

    const handleAppStateChange = async nextAppState => {
      console.log('App State Changed:', appState.current, '->', nextAppState); // Debugging log

      if (!isLoaded) return;

      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log('App moved to foreground, setting start time');
        startTime.current = Date.now();
      } else if (
        appState.current === 'active' &&
        nextAppState.match(/inactive|background/)
      ) {
        if (startTime.current) {
          const timeSpent = Math.floor((Date.now() - startTime.current) / 1000);
          console.log('Time spent before update:', timeSpent); // Debugging log

          setScreenTime(prevTime => {
            const newTime = prevTime + timeSpent;
            console.log('Updated screen time:', newTime); // Debugging log
            AsyncStorage.setItem('screenTime', newTime.toString());
            return newTime;
          });
        }
      }

      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [isLoaded]);

  // 🕒 Convert seconds to HH:MM:SS
  const formatTime = seconds => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hours > 0 ? hours : '00'}:${
      minutes > 9 ? minutes : '0' + minutes
    }:${secs > 9 ? secs : '0' + secs}`;
  };

  return formatTime(screenTime);
};

export default useScreenTimeTracker;
