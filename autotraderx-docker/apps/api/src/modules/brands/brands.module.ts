import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandsController } from './brands.controller';
import { BrandsService }    from './brands.service';
import { VehicleBrand }     from './entities/vehicle-brand.entity';
import { VehicleModel }     from './entities/vehicle-model.entity';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleBrand, VehicleModel])],
  controllers: [BrandsController],
  providers: [BrandsService],
  exports: [BrandsService],   // ← so VisionService can resolve the hierarchy
})
export class BrandsModule {}
