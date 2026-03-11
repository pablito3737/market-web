const https = require('https');
https.get('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log(data));
});
