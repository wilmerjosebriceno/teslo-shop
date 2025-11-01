<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

## Descripcion

  Proyecto del curso.  

## Project instalación

Ubicar directorio donde se creará el proyecto.
```cmd
   nest new teslo-shop
```

Which package manager would you ❤️  to use? 
```cmd
   npm
```

Ejecutar el proyecto 
```cmd
   npm run start:dev
```

Abrir el visual code y proyecto donde procedes a :
Eliminar los siguientes archivos de la carpeta src
```
- archivo de prueba.
- archivo controlador.
- archivo de servicio.

Solo dejar module y main
```

Iniciar base de datos en postgres mediante DOCKER COMPOSE
```cmd
   docker-compose up -d 
```

Instalar paquetes para el manejo de variables de entrono en nest
```cmd
   npm i @nestjs/config 
```

Instalar paquetes ORM base de datos
```cmd
   npm install --save @nestjs/typeorm typeorm 
```

Instalar driver postgres
```cmd
   npm install --save pg 
```

Se instalan Librerías externas útiles para el manejo de validaciones DTO
```cmd
   npm i class-validator class-transformer 
```

Se instalan libreria uuid
```cmd
   npm i uuid 
```


Luego se copia el siguiente codigo en el main.ts

```
app.useGlobalPipes(
   new ValidationPipe({
     whitelist: true,
     forbidNonWhitelisted: true,
   })
); 
```

puta madre 