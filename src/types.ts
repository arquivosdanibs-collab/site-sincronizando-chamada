export type AthleteStatus = 'ativo' | 'inativo' | 'desligado';
export type SchoolShift = 'Manhã' | 'Tarde' | 'Noite';
export type TrainingType = 'Físico' | 'Técnico' | 'Tático' | 'Jogo Coletivo' | 'Amistoso';
export type UserRole = 'admin' | 'colaborador';

export interface Category {
  name: string;
  min: number;
  max: number;
}

export interface Athlete {
  id: string;
  name: string;
  dob: string; // YYYY-MM-DD
  cpf: string;
  posField: string;
  posFutsal: string;
  guardian1: string;
  guardian1Phone: string;
  guardian1Email: string;
  guardian1Document: string;
  guardian2: string;
  guardian2Phone: string;
  guardian2Email: string;
  guardian2Document: string;
  location: string;
  entryDate: string; // YYYY-MM-DD
  status: AthleteStatus;
  allergies: string;
  medications: string;
  restrictions: string;
  emergencyContact: string;
  emergencyPhone: string;
  authGames: boolean;
  authImage: boolean;
  notes: string;
  shift: SchoolShift;
  photoUrl?: string;
}

export interface Presence {
  id: string;
  athleteId: string;
  date: string; // YYYY-MM-DD
  present: boolean;
  justification: string;
  location: string;
  type: TrainingType;
  start: string; // e.g. "08:00"
  end: string;   // e.g. "09:30"
  createdBy: string;
}

export interface Evaluation {
  id: string;
  athleteId: string;
  date: string; // YYYY-MM-DD
  notes: string;
  dribble: number;     // 0.0 - 10.0
  shoot: number;       // 0.0 - 10.0
  finish: number;      // 0.0 - 10.0
  pass: number;        // 0.0 - 10.0
  control: number;     // 0.0 - 10.0
  positioning: number; // 0.0 - 10.0
  vision: number;      // 0.0 - 10.0
  fitness: number;     // 0.0 - 10.0
  avg: number;         // calculated mean
  createdBy: string;
}

export interface AllowedUser {
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  password?: string;
}

export interface AppConfig {
  appName: string;
  logoEmoji: string;
  primaryColor: string; // Hex e.g. "#00C853"
  techName: string;
  techPhone: string;
  techEmail: string;
  locations: string[];
  categories: Category[];
  msgBirthday: string;
  msgAthlete: string;
  msgEvaluation: string;
  msgPresence: string;
  msgEvasion: string;
  sheetsUrl: string;
  sheetsSyncEnabled: boolean;
  userEmail: string;
  userName: string;
  isEmailAuthorized: boolean;
  isUserAdmin: boolean;
}

export interface AppState {
  athletes: Athlete[];
  presence: Presence[];
  evaluations: Evaluation[];
  allowedUsers: AllowedUser[];
  config: AppConfig;
  deletedIds: string[];
  lastSyncedAt?: string;
}
