import { QueryInterface, DataTypes } from "sequelize";

/** Propostas comerciais por empresa, ligadas a um contato e, opcionalmente, a um negócio do funil. */
const ref = (model: string, onDelete: string) => ({
  type: DataTypes.INTEGER,
  references: { model, key: "id" },
  onUpdate: "CASCADE",
  onDelete
});

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("Proposals", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      companyId: { ...ref("Companies", "CASCADE"), allowNull: false },
      contactId: { ...ref("Contacts", "CASCADE"), allowNull: false },
      dealId: { ...ref("Deals", "SET NULL"), allowNull: true },
      userId: { ...ref("Users", "SET NULL"), allowNull: true },
      title: { type: DataTypes.STRING, allowNull: false },
      content: { type: DataTypes.TEXT, allowNull: false },
      amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: "draft" },
      sentVia: { type: DataTypes.STRING, allowNull: true },
      sentAt: { type: DataTypes.DATE, allowNull: true },
      decidedAt: { type: DataTypes.DATE, allowNull: true },
      createdAt: { type: DataTypes.DATE, allowNull: false },
      updatedAt: { type: DataTypes.DATE, allowNull: false }
    });
    await queryInterface.addIndex("Proposals", ["companyId", "status", "updatedAt"]);
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("Proposals");
  }
};
