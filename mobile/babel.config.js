module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      // jsxImportSource: 'nativewind' lets className work on RN components.
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    // Reanimated 4 uses the worklets plugin (renamed from react-native-reanimated/plugin).
    // It MUST be the last plugin.
    plugins: ['react-native-worklets/plugin'],
  };
};
