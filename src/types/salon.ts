export type ServiceType =
  | 'Мужская стрижка'
  | 'Женская стрижка'
  | 'Стрижка бороды'
  | 'Окрашивание'
  | 'Детская стрижка';

export type MasterGrade = 'Мастер' | 'Топ-мастер' | 'Арт-директор';

export type BookingDay = 'today' | 'tomorrow';

export type SalonType = 'Барбершоп' | 'Салон красоты' | 'Парикмахерская';

export interface TimeSlot {
  time: string;
  isAvailable: boolean;
}

export interface MasterService {
  name: ServiceType;
  priceByn: number;
  durationMinutes: number;
}

export interface MasterSchedule {
  today: TimeSlot[];
  tomorrow: TimeSlot[];
}

export interface Master {
  id: string;
  name: string;
  avatarUrl: string;
  grade: MasterGrade;
  rating: number;
  specialization: string;
  services: MasterService[];
  schedule: MasterSchedule;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  masterName: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Salon {
  id: string;
  name: string;
  type: SalonType;
  district: string;
  address: string;
  coordinates: Coordinates;
  rating: number;
  reviewsCount: number;
  photoUrl: string;
  masters: Master[];
  reviews: Review[];
}

export interface Booking {
  id: string;
  salonId: string;
  salonName: string;
  salonAddress: string;
  masterName: string;
  serviceName: ServiceType;
  priceByn: number;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  createdAt: string;
}
