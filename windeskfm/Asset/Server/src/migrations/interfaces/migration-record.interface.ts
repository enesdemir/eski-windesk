export interface MigrationRecord {
  id: string;                    // Migration ID (001, 002, etc.)
  name: string;                  // Migration adı
  className: string;             // Class adı
  status: MigrationStatus;       // PENDING, RUNNING, COMPLETED, FAILED, ROLLED_BACK
  executedAt?: Date;             // Çalıştırıldığı zaman
  completedAt?: Date;            // Tamamlandığı zaman
  rolledBackAt?: Date;          // Rollback edildiği zaman
  executionTimeMs?: number;      // Çalışma süresi
  errorMessage?: string;         // Hata mesajı (varsa)
  checksum: string;              // Migration dosyasının hash'i
  version: string;               // Migration sistemi versiyonu
}

export enum MigrationStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  ROLLED_BACK = 'ROLLED_BACK'
} 