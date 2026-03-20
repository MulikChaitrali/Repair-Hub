export interface Serviceman {
  id: string;
  name: string;
  address: string;
  contactDetails: string;
  contactPerson: string;
  classOfRegistration: string;
  eligibleCriteria: string;
  verified: boolean;
  rating: number;
  reviews: number;
  reports: number;
  specializations: string[];
}

export interface User {
  id: string;
  username: string;
  role: 'customer' | 'serviceman' | 'admin';
  name?: string;
  servicemanId?: string;
  age?: number;
  country?: string;
  city?: string;
  email?: string;
  address?: string;
  mobile?: string;
  gender?: string;
}

export interface DashboardStats {
  repairsCompleted: number;
  itemsReused: number;
  repairTypes: { type: string; count: number }[];
}

export interface Booking {
  id: string;
  customerId: string;
  servicemanId: string;
  customerName: string;
  phone: string;
  address: string;
  serviceType: string;
  preferredDate: string;
  preferredTime: string;
  problemDescription: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  imageUrl: string;
  publishedAt: string;
  category: string;
}
