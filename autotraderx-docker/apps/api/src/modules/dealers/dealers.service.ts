import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dealer } from './entities/dealer.entity';
@Injectable()
export class DealersService {
  constructor(@InjectRepository(Dealer) private repo: Repository<Dealer>) {}
  async findAll(freeZone?: string) {
    const where: any = { is_active: true };
    if (freeZone) where.free_zone = freeZone;
    return this.repo.find({ where, order: { is_featured: 'DESC', rating: 'DESC' } });
  }
  async findOne(id: string) {
    const d = await this.repo.findOne({ where: { id } });
    if (!d) throw new NotFoundException('Dealer not found');
    return d;
  }
  async create(dto: Partial<Dealer>) { return this.repo.save(dto); }
  async update(id: string, dto: Partial<Dealer>) {
    await this.repo.update(id, dto);
    return this.findOne(id);
  }
  async verify(id: string) { return this.update(id, { is_verified: true, is_active: true }); }
}
