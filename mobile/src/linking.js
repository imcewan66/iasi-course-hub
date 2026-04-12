// React Navigation linking configuration.
// Handles:
//   infiniski://members/<path>   -> Members tab with deep path
//   infiniski://book/<path>      -> Book tab with deep path
//   infiniski://contact          -> Contact tab
//   https://www.infini.ski/members/*  (universal link, iOS/Android App Links)
//   https://www.infini.ski/book/*

export const linking = {
  prefixes: [
    'infiniski://',
    'https://www.infini.ski',
    'https://infini.ski',
  ],
  config: {
    screens: {
      Home: '',
      Members: {
        path: 'members/:rest*',
        parse: { rest: (v) => (v ? '/' + v : '') },
      },
      Book: {
        path: 'book/:rest*',
        parse: { rest: (v) => (v ? '/' + v : '') },
      },
      Contact: 'contact',
    },
  },
};
