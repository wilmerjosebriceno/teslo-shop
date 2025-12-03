import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDtos } from '../common/dtos/pagination.dto';
import { NotFoundError } from 'rxjs';
import { validate as IsUUID } from 'uuid';
import { Product, ProductImage } from './entities';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger('ProductsService');

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly productImagesRepository: Repository<ProductImage>,

    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto) {
    try {
      const { images = [], ...propiedadesProductDto } = createProductDto;
      const product = this.productRepository.create({
        ...propiedadesProductDto,
        images: images.map((images) =>
          this.productImagesRepository.create({ url: images }),
        ),
      });
      await this.productRepository.save(product);
      return product;
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  async findAll(paginationDtos: PaginationDtos) {
    const { limit = 10, offset = 0 } = paginationDtos;

    const products = await this.productRepository.find({
      take: limit,
      skip: offset,
      relations: {
        images: true,
      },
    });

    return products.map((product) => ({
      ...product,
      images: product.images?.map((img) => img.url),
    }));
  }

  async findOne(termino: string) {
    let product: Product;

    if (IsUUID(termino)) {
      let product_id = await this.productRepository.findOneBy({ id: termino });

      if (!product_id) {
        throw new NotFoundException(`Product ${termino} not found!`);
      }
      return product_id;
    } else {
      const queryBuilder = this.productRepository.createQueryBuilder('prod');
      let product = await queryBuilder
        .where(' UPPER(title) = :title or slug=:slug', {
          title: termino.toUpperCase(),
          slug: termino.toLowerCase(),
        })
        .leftJoinAndSelect('prod.images', 'productImages')
        .getOne();
      return product;
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const { images, ...dataRecord } = updateProductDto;

    const product = await this.productRepository.preload({ id, ...dataRecord });

    if (!product) {
      throw new NotFoundException(` Product with id ${id} not found!`);
    }

    // Manejo de transaction Query Runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (images) {
        await queryRunner.manager.delete(ProductImage, { product: { id } });
        product.images = images.map((image) =>
          this.productImagesRepository.create({ url: image }),
        );
      }

      await queryRunner.manager.save(product);

      await queryRunner.commitTransaction();
      await queryRunner.release();

      return product;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();

      this.handleExceptions(error);
    }

    /* No basado en transaction
     try {
      
         const product = await this.productRepository.preload({
            id : id,
            ...updateProductDto,
            images:  [],
         });   

         if (!product){
               throw new NotFoundException(` Product with id ${id} not found!`)
         }
         
         await this.productRepository.save(product);

         return product;
      
     } catch (error) {      
       this.handleExceptions(error);
     }*/
  }

  async remove(id: string) {
    const product = await this.findOne(id);

    if (product) {
      await this.productRepository.delete({ id });
    }

    return product;
  }

  private handleExceptions(error: any) {
    this.logger.error(error);
    switch (error.code) {
      case '23505':
        throw new BadRequestException(error.detail);
        break;
      default:
        throw new InternalServerErrorException(
          'Unexpect Error, check server logs',
        );
        break;
    }
  }

  async deleteAllProducts() {
    const query = this.productRepository.createQueryBuilder('product');

    try {
      return await query.delete().where({}).execute();
    } catch (error) {
      this.handleExceptions(error);
    }
  }
}
