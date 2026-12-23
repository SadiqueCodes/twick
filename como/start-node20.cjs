const path = require('path');
const { spawn } = require('child_process');

const polyfillPath = path.resolve(__dirname, 'node20-polyfill.cjs');
const expoCli = path.resolve(__dirname, 'node_modules/expo/bin/cli');

const env = { ...process.env };
const requireFlag = `--require ${polyfillPath}`;
env.NODE_OPTIONS = env.NODE_OPTIONS
  ? `${env.NODE_OPTIONS} ${requireFlag}`
  : requireFlag;

const args = ['start', ...process.argv.slice(2)];
const child = spawn(process.execPath, [expoCli, ...args], {
  stdio: 'inherit',
  env,
});

child.on('exit', (code) => process.exit(code ?? 0));
