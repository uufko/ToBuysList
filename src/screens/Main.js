import React, {useCallback, useEffect, useRef, useState} from 'react';
import {BackHandler, Keyboard, KeyboardAvoidingView, View} from 'react-native';
import {StyleSheet} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Appear, Snackbar} from '../ui/kit';
import {useTheme} from '../ui/theme';
import Home from './Home';
import ListScreen from './ListScreen';
import History from './History';
import {page} from './page';

const Main = ({onRoute}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [route, setRoute] = useState({name: 'home'});
  const [snack, setSnack] = useState(null);
  const [keyboard, setKeyboard] = useState(false);
  const snackId = useRef(0);
  const notify = useCallback((text, action, onAction) => {
    snackId.current += 1;
    setSnack({id: snackId.current, text, action, onAction});
  }, []);
  const go = useCallback(
    next => {
      Keyboard.dismiss();
      setRoute(next);
      onRoute(next.name);
    },
    [onRoute],
  );

  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', () => setKeyboard(true)),
      Keyboard.addListener('keyboardDidHide', () => setKeyboard(false)),
    ];
    return () => subscriptions.forEach(s => s.remove());
  }, []);
  useEffect(() => {
    if (route.name === 'home') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        go({name: 'home'});
        return true;
      },
    );
    return () => subscription.remove();
  }, [route, go]);

  const home = route.name === 'home';
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[
        page.fill,
        {
          backgroundColor: theme.bg,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}>
      <Appear
        key={`${route.name}${route.id ?? ''}`}
        style={[
          page.fill,
          home && {paddingTop: insets.top, paddingBottom: insets.bottom},
        ]}>
        {home && <Home go={go} notify={notify} />}
        {route.name === 'list' && (
          <ListScreen
            id={route.id}
            go={go}
            notify={notify}
            keyboard={keyboard}
          />
        )}
        {route.name === 'history' && <History go={go} notify={notify} />}
      </Appear>
      <View
        pointerEvents="box-none"
        style={[
          styles.snacks,
          {bottom: insets.bottom + (route.name === 'list' ? 136 : 76)},
        ]}>
        <Snackbar snack={snack} onHide={() => setSnack(null)} />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  snacks: {position: 'absolute', left: 0, right: 0, height: 80, alignItems: 'center'},
});

export default Main;
