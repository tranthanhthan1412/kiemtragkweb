const http = require('http');

const data = JSON.stringify({ username: '231A290160', password: '1' });

const options = {
    hostname: '252int440701.ap-1.evennode.com',
    path: '/252INT440701/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, res => {
    console.log(`STATUS: ${res.statusCode}`);
    let body = '';
    res.on('data', d => {
        body += d;
    });
    res.on('end', () => {
        console.log('BODY:', body);
    });
});

req.on('error', error => {
    console.error(error);
});

req.write(data);
req.end();
