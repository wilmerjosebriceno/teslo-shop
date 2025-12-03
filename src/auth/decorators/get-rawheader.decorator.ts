import { createParamDecorator, ExecutionContext } from "@nestjs/common";


export const GetRowHeader = createParamDecorator (
    ( data , ctx: ExecutionContext) => {
        const req = ctx.switchToHttp().getRequest();
        const raw = req.rawHeaders;    
        return raw;
    }
)
