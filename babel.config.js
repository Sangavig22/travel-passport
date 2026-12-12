const fs = require('node:fs');
const path = require('node:path');
const babelTypes = require('@babel/types');

function readLocalEnv(key) {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return process.env[key] || '';

  const line = fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find(entry => entry.trim().startsWith(`${key}=`));
  if (!line) return process.env[key] || '';

  const value = line.slice(line.indexOf('=') + 1).trim();
  const unquoted = value.replace(/^(['"])(.*)\1$/, '$2');
  return unquoted || process.env[key] || '';
}

const countriesApiKey = readLocalEnv('REST_COUNTRIES_API_KEY');

function inlineCountriesApiKey() {
  return {
    visitor: {
      MemberExpression(expressionPath) {
        const { node } = expressionPath;
        if (
          node.computed ||
          node.property.name !== 'REST_COUNTRIES_API_KEY' ||
          !babelTypes.isMemberExpression(node.object) ||
          node.object.computed ||
          node.object.property.name !== 'env' ||
          !babelTypes.isIdentifier(node.object.object, { name: 'process' })
        )
          return;

        expressionPath.replaceWith(babelTypes.stringLiteral(countriesApiKey));
      },
    },
  };
}

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    '@babel/plugin-transform-export-namespace-from',
    inlineCountriesApiKey,
  ],
};
