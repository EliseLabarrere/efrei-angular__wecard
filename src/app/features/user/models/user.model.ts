import { Collection } from '../../collection/models/collection.model';

export interface User {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string | null;
  secretQuestion: string;
  secretAnswer: string;
  accountWeward?: string;
  accountInstagram?: string;
  accountDiscord?: string;
  createdAt: Date;
  updatedAt: Date;
  collection?: Collection;
}
