import { BeforeInsert, BeforeUpdate, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'users' }) // Incorporamos el decorador entidad y le damos un nombre
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { unique: true, default: '@gmail.com', length: 200 })
  email: string;

  @Column({
    type: 'text',
    nullable: false,
    select: false, // Ojo Indica que en la busqueda find no va a salir dicho campo en el endposint
  })
  password: string;

  @Column('varchar', { unique: false, default: 'full name', length: 200 })
  name: string;

  @Column({ default: true })
  active: boolean;

  @Column({
    type: 'text',
    array: true,
    nullable: false,
    default: ['user'],
  })
  roles: string[];

  @BeforeInsert()
  lowerEmailInsert() {
    if (!this.email) {
      this.email = this.email.toLowerCase().trim();
    }
  }

  @BeforeUpdate()
  lowerEmailUpdate() {
    this.lowerEmailInsert();
  }

}
