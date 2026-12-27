export interface UserProfile {
  fullName: string;
  email: string;
  password: string;
  mobileNumber: string;
  address: string;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  fullName: 'Mohamed Mohamed Nabil',
  email: 'mohamed.N@gmail.com',
  password: '**********************',
  mobileNumber: '01122118855',
  address: '6th October, street 11.....',
};
