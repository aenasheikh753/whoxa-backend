// Simple script to test admin login
const axios = require('axios');

async function testLogin() {
  try {
    const response = await axios.post('http://localhost:3047/api/admin/login', {
      email: 'demo@whoxa.com',
      password: 'admin'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Login Success!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    console.log('Token:', response.data.data?.token);
  } catch (error) {
    console.error('❌ Login Failed!');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

testLogin();

