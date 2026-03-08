const axios = require('axios');

async function callApi() {
  try {
    const response = await axios.get('http://localhost:3000/users');
    console.log('API response:', response.data);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

callApi();