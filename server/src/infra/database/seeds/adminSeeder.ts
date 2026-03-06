import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { authRole, User } from '../../../domain/entities/user.entity';

export default class adminSeeder implements Seeder {
    public async run(
        dataSource: DataSource,
        factoryManager: SeederFactoryManager
    ): Promise<any> {
        const repository = dataSource.getRepository(User);

        await repository.insert([
            {
                id:1000,
                firebase_id: "b17f77ae5d5d4183a1f5979c45a5f57f",
                email: "sahil.1178@zenmonk.tech",
                role:authRole.admin
            },
        ]
        );

    }
}