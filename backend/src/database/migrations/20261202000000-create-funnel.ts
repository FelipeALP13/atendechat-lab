import { QueryInterface, DataTypes } from "sequelize";

/** Funil de vendas: etapas por empresa, negócios (com valor) e histórico de movimentação. */
const ref = (model: string, onDelete: string) => ({
  type: DataTypes.INTEGER,
  references: { model, key: "id" },
  onUpdate: "CASCADE",
  onDelete
});
const id = { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false };
const stamps = {
  createdAt: { type: DataTypes.DATE, allowNull: false },
  updatedAt: { type: DataTypes.DATE, allowNull: false }
};

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("FunnelStages", {
      id,
      companyId: { ...ref("Companies", "CASCADE"), allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      kind: { type: DataTypes.STRING, allowNull: false, defaultValue: "open" },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      ...stamps
    });
    await queryInterface.createTable("Deals", {
      id,
      companyId: { ...ref("Companies", "CASCADE"), allowNull: false },
      contactId: { ...ref("Contacts", "CASCADE"), allowNull: false },
      stageId: { ...ref("FunnelStages", "RESTRICT"), allowNull: false },
      userId: { ...ref("Users", "SET NULL"), allowNull: true },
      title: { type: DataTypes.STRING, allowNull: false },
      value: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      notes: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      closedAt: { type: DataTypes.DATE, allowNull: true },
      ...stamps
    });
    await queryInterface.createTable("DealHistories", {
      id,
      companyId: { ...ref("Companies", "CASCADE"), allowNull: false },
      dealId: { ...ref("Deals", "CASCADE"), allowNull: false },
      userId: { ...ref("Users", "SET NULL"), allowNull: true },
      fromStage: { type: DataTypes.STRING, allowNull: true },
      toStage: { type: DataTypes.STRING, allowNull: false },
      ...stamps
    });
    await queryInterface.addIndex("FunnelStages", ["companyId", "position"]);
    await queryInterface.addIndex("Deals", ["companyId", "stageId", "position"]);
    await queryInterface.addIndex("DealHistories", ["companyId", "dealId"]);
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("DealHistories");
    await queryInterface.dropTable("Deals");
    await queryInterface.dropTable("FunnelStages");
  }
};
