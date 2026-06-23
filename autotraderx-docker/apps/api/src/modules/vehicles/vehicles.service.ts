import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Vehicle } from './entities/vehicle.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle) private repo: Repository<Vehicle>,
    private events: EventEmitter2,
  ) {}

  async create(dealerId: string, dto: Partial<Vehicle>): Promise<Vehicle> {
    const vehicle = this.repo.create({ ...dto, dealer_id: dealerId });
    const saved = await this.repo.save(vehicle);
    this.events.emit('vehicle.created', { vehicle: saved });
    return saved;
  }

  async findAll(dealerId: string, status?: string) {
    const where: any = { dealer_id: dealerId };
    if (status) where.status = status;
    return this.repo.find({ where, order: { listed_at: 'DESC' } });
  }

  async findOne(id: string): Promise<Vehicle> {
    const v = await this.repo.findOne({ where: { id } });
    if (!v) throw new NotFoundException('Vehicle not found');
    return v;
  }

  async update(id: string, dealerId: string, dto: Partial<Vehicle>): Promise<Vehicle> {
    const v = await this.findOne(id);
    if (v.dealer_id !== dealerId) throw new ForbiddenException();
    Object.assign(v, dto);
    return this.repo.save(v);
  }

  async updateStatus(id: string, status: string): Promise<Vehicle> {
    const v = await this.findOne(id);
    v.status = status;
    if (status === 'sold') v.sold_at = new Date();
    const saved = await this.repo.save(v);
    if (status === 'available') this.events.emit('vehicle.available', { vehicle: saved });
    return saved;
  }

  async remove(id: string, dealerId: string): Promise<void> {
    const v = await this.findOne(id);
    if (v.dealer_id !== dealerId) throw new ForbiddenException();
    await this.repo.update(id, { status: 'archived' });
  }

  async getDealerStats(dealerId: string) {
    const result = await this.repo
      .createQueryBuilder('v')
      .select('v.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(v.price_aed)', 'total_value')
      .where('v.dealer_id = :dealerId', { dealerId })
      .groupBy('v.status')
      .getRawMany();

    return result.reduce((acc, row) => {
      acc[row.status] = { count: +row.count, total_value: +row.total_value || 0 };
      return acc;
    }, {} as Record<string, { count: number; total_value: number }>);
  }
}
