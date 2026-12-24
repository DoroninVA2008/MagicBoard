module.exports = {
  process() {
    return {
      code: `
        const React = require('react');
        const { View } = require('react-native');
        function SvgMock(props) {
          return React.createElement(View, props);
        }
        SvgMock.__esModule = true;
        SvgMock.default = SvgMock;
        module.exports = SvgMock;
      `,
    };
  },
};