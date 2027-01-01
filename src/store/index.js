import {configureStore} from '@reduxjs/toolkit';
import slice, {actions} from './slice';
import {loadState, saveState} from './storage';

export const createStore = () =>
  configureStore({reducer: {shop: slice.reducer}});

// Kayıtlar okunmadan hiçbir şey yazılmaz; okuma hatası veriyi silemez.
export const connectStorage = async (store, onError) => {
  store.dispatch(actions.hydrate(await loadState()));
  let last = store.getState().shop;
  let queue = Promise.resolve();
  return store.subscribe(() => {
    const current = store.getState().shop;
    if (current !== last) {
      last = current;
      queue = queue.then(() => saveState(current)).catch(onError);
    }
  });
};
