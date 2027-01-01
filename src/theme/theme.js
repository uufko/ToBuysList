import {useSelector} from 'react-redux';

export const FONT = 'IndieFlower-Regular';

const light = {
  container: '#f6f5fa',
  view: 'white',
  font: 'black',
  placeholder: '#5f5f66',
  barStyle: 'dark-content',
  icons: {
    theme: require('../../assets/images/lightTheme.png'),
    add: require('../../assets/images/lightAdd.png'),
    addCancel: require('../../assets/images/lightAddCancel.png'),
    edit: require('../../assets/images/lightEdit.png'),
    remove: require('../../assets/images/lightRemove.png'),
  },
};

const dark = {
  container: '#020202',
  view: '#101112',
  font: 'white',
  placeholder: '#b0b0b6',
  barStyle: 'light-content',
  icons: {
    theme: require('../../assets/images/darkTheme.png'),
    add: require('../../assets/images/darkAdd.png'),
    addCancel: require('../../assets/images/darkAddCancel.png'),
    edit: require('../../assets/images/dartEdit.png'),
    remove: require('../../assets/images/darkRemove.png'),
  },
};

export const useTheme = () =>
  useSelector(state => (state.list.lightTheme ? light : dark));
