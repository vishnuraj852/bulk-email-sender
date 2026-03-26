import api from '../../../api/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { type AuthResponse, type  ApiError } from '../types';

export const useAuth = () => {
  const navigate = useNavigate();

  const login = async (data: Record<string, string>): Promise<AuthResponse> => {
    try {
      const res = await api.post<AuthResponse>('login/', data);
      navigate('/dashboard');
      return res.data;
    } catch (err) {
      const error = err as ApiError;
      throw error.response?.data?.error || 'Login failed';
    }
  };

  const signup = async (data: Record<string, string>): Promise<boolean> => {
    try {
      await api.post('signup/', data);
      return true;
    } catch (err) {
      const error = err as ApiError;
      // Extract specific field errors (like "email already exists")
      throw error.response?.data || 'Signup failed';
    }
  };

  return { login, signup };
};