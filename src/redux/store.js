import {configureStore} from '@reduxjs/toolkit';
import listSlice, {hydrate} from './listSlice';
import {loadList, saveList} from './storage';

export const createStore = () =>
  configureStore({reducer: {list: listSlice.reducer}});

// Kayıtlar okunmadan hiçbir şey yazılmaz; okuma hatası eski listeyi silemez.
export const connectStorage = async (store, onError) => {
  store.dispatch(hydrate(await loadList()));
  let last = store.getState().list;
  let queue = Promise.resolve();
  return store.subscribe(() => {
    const current = store.getState().list;
    if (current === last) {
      return;
    }
    last = current;
    queue = queue.then(() => saveList(current)).catch(onError);
  });
};
