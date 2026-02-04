import { Credit, CreditStatus } from '../entities/Credit';

export interface CreditRepository {
  findById(id: string): Promise<Credit | null>;
  findByStatus(status: CreditStatus): Promise<Credit[]>;
  findAvailable(): Promise<Credit[]>;
  findByCreatedBy(masterId: string): Promise<Credit[]>;
  findByUsedBy(organizerId: string): Promise<Credit[]>;
  save(credit: Credit): Promise<void>;
  update(credit: Credit): Promise<void>;
  countByStatus(status: CreditStatus): Promise<number>;
}