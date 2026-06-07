import { Person } from '@/types/models';

export const PEOPLE: Person[] = [
  { id: 'u1', name: 'Alex Mercer', handle: 'alex.mercer', avatarUri: 'https://i.pravatar.cc/150?img=12' },
  { id: 'u2', name: 'Mira Devon', handle: 'mira.devon', avatarUri: 'https://i.pravatar.cc/150?img=47' },
  { id: 'u3', name: 'Jordan Hale', handle: 'jordan.hale', avatarUri: 'https://i.pravatar.cc/150?img=33' },
  { id: 'u4', name: 'Sasha Kim', handle: 'sasha.kim', avatarUri: 'https://i.pravatar.cc/150?img=25' },
  { id: 'u5', name: 'Noah Chen', handle: 'noah.chen', avatarUri: 'https://i.pravatar.cc/150?img=56' },
  { id: 'u6', name: 'Iris Park', handle: 'iris.park', avatarUri: 'https://i.pravatar.cc/150?img=44' },
  { id: 'u7', name: 'Theo West', handle: 'theo.west', avatarUri: 'https://i.pravatar.cc/150?img=59' },
  { id: 'u8', name: 'Lena Rao', handle: 'lena.rao', avatarUri: 'https://i.pravatar.cc/150?img=31' },
];

export const CURRENT_USER: Person = {
  id: 'me',
  name: 'Riya Kapoor',
  handle: 'user_id',
  avatarUri: 'https://i.pravatar.cc/150?img=68',
  bio: 'Living each day as it comes :)',
  website: 'www.yoursite.com',
  connectionCount: 121,
};
