import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { META_ROLES } from 'src/auth/decorators/role-protected.decorator';

@Injectable()
export class UserRoleGuard implements CanActivate {
  
  constructor(
    private readonly reflector : Reflector
  ){

  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    console.log(context.getHandler());
    const validRoler : string[] = this.reflector.get(META_ROLES, context.getHandler()) 
    const req = context.switchToHttp().getRequest();
    const user = req.user

    if (!user){
       throw new BadRequestException("User not found!")
    }
   
    for ( const role of user.roles){
       console.log({validRoler}) 
       if (validRoler.includes(role)){
           return true;
       }
       
    }
    
    throw new ForbiddenException(` User ${user.name} need a valid rol`);
  }
}
