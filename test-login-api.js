const https = require('http');

const testLogin = () => {
  const postData = JSON.stringify({
    email: 'admin@jayakody.lk',
    password: 'Admin@123'
  });

  const options = {
    hostname: 'localhost',
    port: 8070,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = https.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Headers: ${JSON.stringify(res.headers)}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Response:', data);
      try {
        const response = JSON.parse(data);
        if (response.success) {
          console.log('✅ Login successful!');
          console.log('Token:', response.token ? 'Present' : 'Missing');
          console.log('User:', response.user ? response.user.name : 'Missing');
        } else {
          console.log('❌ Login failed:', response.message);
        }
      } catch (error) {
        console.log('❌ Error parsing response:', error.message);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Request error:', error.message);
  });

  req.write(postData);
  req.end();
};

console.log('🔑 Testing Admin Login...');
testLogin();







