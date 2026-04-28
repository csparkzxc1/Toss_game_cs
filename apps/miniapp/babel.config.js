module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // Reanimated plugin MUST be last. Worklets won't work without it.
    'react-native-reanimated/plugin',
  ],
};
