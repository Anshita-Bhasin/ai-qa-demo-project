exports.config = {
  runner: 'local',
  specs: ['./webdriverio/test/specs/**/*.js'],
  maxInstances: 1,
  capabilities: [
    {
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: ['--headless=new', '--disable-gpu', '--window-size=1280,900']
      }
    }
  ],
  logLevel: 'error',
  baseUrl: 'http://localhost:4173',
  waitforTimeout: 5000,
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: {
    ui: 'bdd',
    timeout: 30000
  },
  onPrepare: async function () {
    const { spawn } = require('child_process');
    global.__demoServer = spawn('npx', ['http-server', 'app', '-p', '4173'], {
      stdio: 'ignore',
      shell: true
    });
    await new Promise((resolve) => setTimeout(resolve, 1500));
  },
  onComplete: function () {
    if (global.__demoServer) {
      global.__demoServer.kill();
    }
  }
};
