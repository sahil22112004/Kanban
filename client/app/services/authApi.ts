import axios from 'axios';

const BASE_URL = 'http://localhost:4000';

export const apiRegister = async (user: any) => {
  try {
    const response = await axios.post(`${BASE_URL}/auth/register`, user, {
      withCredentials: true
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Register failed');
  }
};

export const apiGoogleLogin = async (user: any) => {
  try {
    const response = await axios.post(`${BASE_URL}/auth/google-login`, user, {
      withCredentials: true
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Google login failed');
  }
};

export const apiLogin = async (user: any) => {
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, user, {
      withCredentials: true
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};


export const apiGetAllUser = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/auth/users`, {
      withCredentials: true
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};