export interface NurseRecord {
  id: number;
  name: string | null;
  username: string | null;
  email: string | null;
  status: string | null;
  profileImage: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface NurseRegistrationData {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface NurseUpdateData {
  name: string;
  username: string;
  email: string;
  status: string;
  profileImage: string | null;
}

export class Nurse {
  readonly id: number;
  readonly name: string;
  readonly username?: string;
  readonly email?: string;
  readonly status?: string;
  readonly profileImage?: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;

  constructor(record: NurseRecord) {
    this.id = record.id;
    this.name = record.name?.trim() || record.username?.trim() || record.email?.trim() || 'Enfermera';
    this.username = record.username ?? undefined;
    this.email = record.email ?? undefined;
    this.status = record.status ?? undefined;
    this.profileImage = record.profileImage ?? undefined;
    this.createdAt = record.createdAt ?? undefined;
    this.updatedAt = record.updatedAt ?? undefined;
  }
}
