fetch('https://api.coincap.io/v2/assets?search=BTC')
  .then(res => res.json())
  .then(data => console.log(JSON.stringify(data, null, 2)))
  .catch(err => console.error(err));
