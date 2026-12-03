require('total5');

const release = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 8510);

Total.run({ release: release, port: port, ip: '0.0.0.0' });
