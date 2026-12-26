export interface User {
  id: string;
  email: string;
  username: string | null;
  name: string;
  passwordHash: string;
  phone: string | null;
  photo: string | null;
  bio: string | null;
  dob: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type Account = Omit<User, 'passwordHash'>;

export type PublicUser = Pick<
  User,
  'id' | 'username' | 'name' | 'photo' | 'bio' | 'createdAt'
>;
