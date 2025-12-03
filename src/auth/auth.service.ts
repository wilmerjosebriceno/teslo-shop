import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { CreateUserDto, LoginUserDto } from './dto';
import { JwtPayload } from 'src/interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger('UserService');

  constructor(
    @InjectRepository(User) // Inyectamos la entidad User en el repositorio
    private readonly userRepository: Repository<User>, // Definimos una propiedad del usuario respositorio en el servicio    
    private readonly jwtService: JwtService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      // Desestructuramos el dto para obtener la contrasena y encriptarla y el resto de los atributos dto
      const { password, ...userData } = createUserDto;

      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10),
      });

      await this.userRepository.save(user);

      // Procedemos a borrar el password pero solo el la data tmp user para no se mostrado en el endpoint

      const { password: pass, ...userInfo } = user;

      // eslint-disable-next-line prettier/prettier
      return {...userInfo, 
        token: this.getJwtToken({ id: userInfo.id }),
      };
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  // eslint-disable-next-line prettier/prettier
  private getJwtToken( payload: JwtPayload) {
      const token = this.jwtService.sign(payload);
      return token;
  }

  async login(loginUserDto: LoginUserDto) {
    // Desestructuramos el dto para obtener la contrasena y encriptarla y el resto de los atributos dto
    const { password, email } = loginUserDto;

    //const user = await this.userRepository.findOneBy({ email });
    // En este codigo que sustituye el anterior nos basaremos en que el login va a requerir la contrasena pero esta desactivado
    // en la entidad con la propiedad select = false. para ellos se hace lo siguiente
    const user = await this.userRepository.findOne({
      where: { email },
      select: { email: true, password: true, id: true },
    });

    if (!user) {
      throw new UnauthorizedException(`No valid credential ${email}!`);
    } else {
      if (!bcrypt.compareSync(password, user.password)) {
        throw new UnauthorizedException(`No valid credential password!`);
      }
    }

    // eslint-disable-next-line prettier/prettier
    return {...user, 
            token : this.getJwtToken({id:user.id}),
    };
  }

  private handleExceptions(error: any): never {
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
}
