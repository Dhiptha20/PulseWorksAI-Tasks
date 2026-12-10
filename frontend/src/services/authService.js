import { authApi } from '../api.js';

export const signUp = (user) => authApi.post('/auth/signup', user);
export const signIn = (credentials) => authApi.post('/auth/login', credentials);
