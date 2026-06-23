import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './entities/lead.entity';
@Injectable()
export class CrmService {
  constructor(@InjectRepository(Lead) private repo: Repository<Lead>) {}
  findByDealer(dealerId: string, stage?: string) {
    const where: any = { dealer_id: dealerId };
    if (stage) where.stage = stage;
    return this.repo.find({ where, order: { created_at: 'DESC' } });
  }
  create(dealerId: string, dto: Partial<Lead>) { return this.repo.save({ ...dto, dealer_id: dealerId }); }
  update(id: string, dto: Partial<Lead>) { return this.repo.update(id, dto); }
  async pipeline(dealerId: string) {
    return this.repo.createQueryBuilder('l')
      .select('l.stage','stage').addSelect('COUNT(*)','count')
      .where('l.dealer_id = :dealerId', { dealerId })
      .groupBy('l.stage').getRawMany();
  }
}
