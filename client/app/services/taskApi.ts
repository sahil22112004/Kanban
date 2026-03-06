import axios from 'axios';

const BASE_URL = 'http://localhost:4000';

export const apiGetAllTask = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/tasks`, {
      withCredentials: true
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Register failed');
  }
};

