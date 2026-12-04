import { AutoIncrement, BelongsTo, Column, CreatedAt, DataType, ForeignKey, Model, PrimaryKey, Table, UpdatedAt } from "sequelize-typescript";
import Company from "./Company";
import Contact from "./Contact";
import Deal from "./Deal";
import User from "./User";

@Table({ tableName: "Proposals" })
class Proposal extends Model<Proposal> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @ForeignKey(() => Deal)
  @Column
  dealId: number;

  @BelongsTo(() => Deal)
  deal: Deal;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column
  title: string;

  @Column(DataType.TEXT)
  content: string;

  @Column(DataType.DECIMAL(14, 2))
  amount: number;

  @Column
  status: string;

  @Column
  sentVia: string;

  @Column
  sentAt: Date;

  @Column
  decidedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default Proposal;
