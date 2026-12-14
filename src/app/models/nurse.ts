export interface NurseRecord {
  id: string | number;
  name: string | null;
  username: string | null;
  email: string | null;
  status: string | null;
  profile_image: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export class Nurse {
  readonly id: string;
  readonly name: string;
  readonly username?: string;
  readonly email?: string;
  readonly status?: string;
  readonly profileImage?: string;

  constructor(record: NurseRecord) {
    this.id = String(record.id);
    this.name = record.name?.trim() || record.username?.trim() || record.email?.trim() || 'Enfermera';
    this.username = record.username ?? undefined;
    this.email = record.email ?? undefined;
    this.status = record.status ?? undefined;
    this.profileImage = record.profile_image ?? undefined;
  }
}
