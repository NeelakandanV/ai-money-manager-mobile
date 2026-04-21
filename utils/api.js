// For Android Emulator, use '10.0.2.2' instead of 'localhost'
// For iOS Simulator, 'localhost' works.
// For Physical devices, use your machine's local IP (e.g., '192.168.1.5')
const API_BASE_URL = 'http://192.168.31.150:5000/api'; 

export const apiCall = async (endpoint, method = 'GET', body = null, token = null) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
};
