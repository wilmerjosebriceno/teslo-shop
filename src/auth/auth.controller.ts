import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Req,
  SetMetadata,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto, LoginUserDto } from './dto';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from './decorators/get-user.decorator';
import { User } from './entities/user.entity';
import { GetRowHeader } from './decorators/get-rawheader.decorator';
import { UserRoleGuard } from './guards/user-role/user-role.guard';
import { RoleProtected } from './decorators/role-protected.decorator';
import { ValidRoles } from 'src/interfaces';
import { Auth } from './decorators';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.authService.create(createUserDto);
  }

  @Post('login')
  loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.authService.login(loginUserDto);
  }

  @Get('private')
  @UseGuards( AuthGuard() )
  testingPrivateRoute(
    @Req() request : Express.Request,
    @GetUser('email') user : User, // Decorador personalizado para obtener usuario    
    @GetRowHeader() raw : any,
  ){
    return {
       ok: true,
       msg: 'Hello!',
       user : user,
       raw : raw
    }
  }

  //@SetMetadata('roles',['admin','super-user'])

  @Get('private2') 
  @RoleProtected(ValidRoles.superUser, ValidRoles.admin ) 
  @UseGuards( AuthGuard() , UserRoleGuard )
  testingPrivateRoute2(
    @GetUser('email') user : User, // Decorador personalizado para obtener usuario    
  ){
    //console.log(UserRoleGuard)
    return {
       ok: true,
       msg: 'Hello!',
       user: user
    }
  }


  @Get('private3') 
  @Auth(ValidRoles.admin)
  testingPrivateRoute3(
    @GetUser('email') user : User, // Decorador personalizado para obtener usuario    
  ){
    //console.log(UserRoleGuard)
    return {
       ok: true,
       msg: 'Hello!',
       user: user
    }
  }

}
