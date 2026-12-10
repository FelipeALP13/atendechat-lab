import { QueryInterface, DataTypes } from "sequelize";

/** Prioridade e situação do suporte na conversa. Só acrescenta colunas. */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Tickets", "priority", {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "normal"
    });
    await queryInterface.addColumn("Tickets", "supportStatus", {
      type: DataTypes.STRING,
      allowNull: true
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Tickets", "supportStatus");
    await queryInterface.removeColumn("Tickets", "priority");
  }
};
