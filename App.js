import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, ToastAndroid, View} from 'react-native';
import {Provider, useSelector} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {connectStorage, createStore} from './src/redux/store';
import ToBuyList from './src/screens/ToBuyList';

const onSaveError = () =>
  ToastAndroid.show('Liste kaydedilemedi', ToastAndroid.LONG);

const Content = ({failed}) => {
  const hydrated = useSelector(state => state.list.hydrated);
  if (hydrated) {
    return <ToBuyList />;
  }
  return (
    <View style={styles.center}>
      {failed && (
        <Text style={styles.error}>
          Kayıtlı liste okunamadı. Uygulamayı kapatıp yeniden aç.
        </Text>
      )}
    </View>
  );
};

const App = () => {
  const [store] = useState(createStore);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const connection = connectStorage(store, onSaveError);
    connection.catch(() => setFailed(true));
    return () => {
      connection.then(disconnect => disconnect()).catch(() => {});
    };
  }, [store]);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <Content failed={failed} />
      </SafeAreaProvider>
    </Provider>
  );
};

const styles = StyleSheet.create({
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  error: {fontSize: 16, textAlign: 'center', margin: 24, color: '#b3261e'},
});

export default App;
