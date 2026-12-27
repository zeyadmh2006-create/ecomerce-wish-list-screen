import React, {useEffect} from 'react';
import {Pressable, StatusBar, StyleSheet, View} from 'react-native';
import {Colors} from '../theme/colors';
import {RouteLogoIcon} from '../components/icons';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({onFinish}) => {
  useEffect(() => {
    const timer = setTimeout(onFinish, 1600);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <Pressable
      style={styles.container}
      onPress={onFinish}
      accessibilityLabel="Route E-Commerce Splash Screen">
      <StatusBar barStyle="light-content" />
      <View style={styles.topGlow} />
      <View style={styles.bottomGlow} />
      <View style={styles.logoWrap}>
        <RouteLogoIcon width={190} height={68} color={Colors.white} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    top: -110,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  bottomGlow: {
    position: 'absolute',
    bottom: -120,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  logoWrap: {
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
