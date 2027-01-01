import React, {useEffect, useState} from 'react';
import {
  StatusBar,
  StyleSheet,
  ToastAndroid,
  useColorScheme,
  View,
} from 'react-native';
import {Provider, useSelector} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {connectStorage, createStore} from './src/store';
import {resolveTheme, ThemeContext} from './src/ui/theme';
import {Empty} from './src/ui/kit';
import Main from './src/screens/Main';

const onSaveError = () =>
  ToastAndroid.show('Değişiklikler kaydedilemedi', ToastAndroid.LONG);

const Content = ({failed, retry}) => {
  const {hydrated, themeMode} = useSelector(state => state.shop);
  const theme = resolveTheme(themeMode, useColorScheme());
  const [route, setRoute] = useState('home');
  // Liste ekranının başlığı her temada koyu renklidir.
  const lightBar = theme.dark || route === 'list';
  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar barStyle={lightBar ? 'light-content' : 'dark-content'} />
      {hydrated ? (
        <Main onRoute={setRoute} />
      ) : (
        <View style={[styles.center, {backgroundColor: theme.bg}]}>
          {failed && (
            <Empty
              icon="close"
              title="Listelerin okunamadı"
              text="Kayıtlarına dokunulmadı."
              action="Yeniden dene"
              onAction={retry}
            />
          )}
        </View>
      )}
    </ThemeContext.Provider>
  );
};

const App = () => {
  const [store] = useState(createStore);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const connection = connectStorage(store, onSaveError);
    connection.then(
      () => setFailed(false),
      () => setFailed(true),
    );
    return () => {
      connection.then(disconnect => disconnect()).catch(() => {});
    };
  }, [store, attempt]);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <Content failed={failed} retry={() => setAttempt(n => n + 1)} />
      </SafeAreaProvider>
    </Provider>
  );
};

const styles = StyleSheet.create({
  center: {flex: 1, justifyContent: 'center'},
});

export default App;
