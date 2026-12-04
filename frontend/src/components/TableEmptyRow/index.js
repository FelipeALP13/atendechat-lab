import React from "react";
import TableRow from "@material-ui/core/TableRow";
import TableCell from "@material-ui/core/TableCell";
import Typography from "@material-ui/core/Typography";

/** Linha de estado vazio das listagens. Use só quando o carregamento já terminou. */
const TableEmptyRow = ({ columns, title = "Nada por aqui ainda", hint }) => (
  <TableRow>
    <TableCell colSpan={columns} align="center" style={{ padding: "48px 16px", borderBottom: 0 }}>
      <Typography style={{ fontWeight: 750, fontSize: 15 }}>{title}</Typography>
      {hint && (
        <Typography variant="body2" color="textSecondary" style={{ marginTop: 4 }}>
          {hint}
        </Typography>
      )}
    </TableCell>
  </TableRow>
);

export default TableEmptyRow;
