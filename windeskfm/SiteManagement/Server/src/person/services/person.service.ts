import { Injectable } from '@nestjs/common';
import { PersonRepository } from '../repositories/person.repository';
import { CreatePersonInput } from 'src/graphql/gql-types';

@Injectable()
export class PersonService {
  constructor(private readonly personRepository: PersonRepository) {}

  async createPerson(person: CreatePersonInput, header) {
    return await this.personRepository.create(person, header);
  }
}
