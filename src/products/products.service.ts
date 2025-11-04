import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDtos } from '../common/dtos/pagination.dto';
import { Product } from './entities/product.entity';
import { NotFoundError } from 'rxjs';
import {validate as IsUUID} from 'uuid';

@Injectable()
export class ProductsService {

  private readonly  logger = new  Logger('ProductsService');

  constructor(
     @InjectRepository(Product)
     private readonly productRepository : Repository<Product>,
  ){

  }

  
  async create(createProductDto: CreateProductDto) {

     try {
      
        const product = this.productRepository.create(createProductDto);
        await this.productRepository.save(product);
        return product;
      
     } catch (error) {      
       this.handleExceptions(error);
     }

  }

  
  async findAll(paginationDtos : PaginationDtos) {
     const {limit = 10 , offset=0} =  paginationDtos;

     const products = await this.productRepository.find({ 
         take : limit, 
         skip : offset 
     });

     return products;
  }


  async findOne(termino: string) {
      
      let product : Product; 

      if (IsUUID(termino)){
          let product_id =  await this.productRepository.findOneBy({id : termino});

          if (!product_id){
              throw new NotFoundException(`Product ${termino} not found!`)
              
          }
          return product_id;
      }
      else {
          const queryBuilder = this.productRepository.createQueryBuilder();
          let product = await queryBuilder.where(' UPPER(title) = :title or slug=:slug',{ title : termino.toUpperCase() , slug :termino.toLowerCase() }).getOne();
          return product;
      }      
     
  }

  
  async update(id: string, updateProductDto: UpdateProductDto) {
     
     try {
      
         const product = await this.productRepository.preload({
            id : id,
            ...updateProductDto
         });   

         if (!product){
               throw new NotFoundException(` Product with id ${id} not found!`)
         }
         
         await this.productRepository.save(product);

         return product;
      
     } catch (error) {      
       this.handleExceptions(error);
     }

  }

  
  async remove(id: string) {

      const product = await this.findOne(id);
      
      if(product){
         await this.productRepository.delete({id}) 
      }

      return product;
  }


  private handleExceptions(error:any){
     this.logger.error(error);
     switch (error.code) {
        case '23505':      
          throw new BadRequestException(error.detail);    
          break;
        default:
          throw new InternalServerErrorException('Unexpect Error, check server logs');  
          break;
     }

     
  } 


}
