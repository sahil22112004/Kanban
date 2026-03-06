import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class UserMigration1772734187290 implements MigrationInterface {

public async up(queryRunner: QueryRunner): Promise<void> {

    await queryRunner.createTable(
        new Table({
            name: "users",
            columns: [
                {
                    name: "id",
                    type: "int",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "firebase_id",
                    type: "varchar",
                    isNullable: false,
                    isUnique: true
                },
                {
                    name: "email",
                    type: "varchar",
                    isNullable: false,
                    isUnique: true
                },
                {
                    name: "role",
                    type: "enum",
                    enum: ["admin","user"],
                    default: "'user'"
                }
            ]
        }),
        true
    );

}

public async down(queryRunner: QueryRunner): Promise<void> {

    await queryRunner.dropTable("users");

}

}
