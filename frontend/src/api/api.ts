import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

export default api;

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
};

export type Availability = {
  id: number;
  userId: number;
  date: string;
  startTime: string;
  endTime: string;
  createdAt: string;
};

export type BookingLinkResponse = {
  id: number;
  userId: number;
  slug: string;
  createdAt: string;
  publicUrl: string;
};
