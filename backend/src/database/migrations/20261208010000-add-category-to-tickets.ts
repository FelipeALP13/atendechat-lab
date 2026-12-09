import { QueryInterface, DataTypes } from "sequelize";

/**
 * Categoria (motivo de contato) da conversa. Reaproveita a tabela de motivos,
 * que já existia; excluir o motivo só limpa o campo da conversa.
 */
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Tickets", "categoryId", {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "TicketFinalizationReasons", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL"
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Tickets", "categoryId");
  }
};
