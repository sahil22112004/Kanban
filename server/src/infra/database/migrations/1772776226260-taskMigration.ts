import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class TaskMigration1772776226260 implements MigrationInterface {


    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.createTable(
            new Table({
                name: "tasks",
                columns: [
                    {
                        name: "id",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment"
                    },
                    {
                        name: "taskTitle",
                        type: "varchar",
                        isNullable: false
                    },
                    {
                        name: "task",
                        type: "varchar",
                        isNullable: false
                    },
                    {
                        name: "assignTo",
                        type: "int",
                        isNullable: true
                    },
                    {
                        name: "status",
                        type: "enum",
                        enum: [
                            "pending",
                            "inProgress",
                            "blocked",
                            "inReview",
                            "beingTested",
                            "completed"
                        ],
                        default: "'pending'"
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP"
                    }
                ]
            }),
            true
        );

        await queryRunner.createForeignKey(
            "tasks",
            new TableForeignKey({
                columnNames: ["assignTo"],
                referencedTableName: "users",
                referencedColumnNames: ["id"],
                onDelete: "SET NULL"
            })
        );

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.dropTable("tasks");

    }

}
