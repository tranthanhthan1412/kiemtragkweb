const http = require('http');

function checkEndpoint(path) {
    return new Promise((resolve) => {
        const options = {
            hostname: '252int440701.ap-1.evennode.com',
            path: path,
            method: 'GET',
            headers: {
                'Authorization': 'Bearer fake_token'
            }
        };
        const req = http.request(options, res => {
            resolve(`${path} -> ${res.statusCode}`);
        });
        req.on('error', () => resolve(`${path} -> ERROR`));
        req.end();
    });
}

(async () => {
    console.log(await checkEndpoint('/252INT440701/users/me'));
    console.log(await checkEndpoint('/252INT440701/me'));
    console.log(await checkEndpoint('/252INT440701/profile'));
})();
