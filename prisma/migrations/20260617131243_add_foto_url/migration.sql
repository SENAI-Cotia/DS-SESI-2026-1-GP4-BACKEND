/*
  Warnings:

  - Added the required column `fotoUrl` to the `Alimento` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Alimento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "preco" REAL NOT NULL,
    "validade" TEXT NOT NULL,
    "ingredientes" TEXT NOT NULL,
    "unidades" INTEGER NOT NULL,
    "categoria" TEXT NOT NULL,
    "fotoUrl" TEXT NOT NULL
);
INSERT INTO "new_Alimento" ("categoria", "id", "ingredientes", "nome", "preco", "unidades", "validade") SELECT "categoria", "id", "ingredientes", "nome", "preco", "unidades", "validade" FROM "Alimento";
DROP TABLE "Alimento";
ALTER TABLE "new_Alimento" RENAME TO "Alimento";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
