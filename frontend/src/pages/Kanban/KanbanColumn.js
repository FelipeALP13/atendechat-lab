import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import KanbanCard from './KanbanCard';
import { Typography, IconButton } from '@material-ui/core';
import DragIndicatorIcon from '@material-ui/icons/DragIndicator';

const useStyles = makeStyles(theme => ({
  column: props => ({
    backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,.035)' : '#eef0f4',
    border: `1px solid ${theme.palette.divider}`,
    borderTop: `3px solid ${props.color || theme.palette.primary.main}`,
    borderRadius: 22,
    minWidth: 288,
    maxWidth: 288,
    padding: theme.spacing(1.25),
    marginRight: theme.spacing(1.5),
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
  }),
  columnTitle: {
    fontWeight: 750,
    fontSize: 14,
    color: theme.palette.text.primary,
  },
  cardList: {
    flexGrow: 1,
    minHeight: 60,
    overflowY: 'auto',
    ...theme.scrollbarStylesSoft,
    maxHeight: 'calc(100vh - 220px)',
  },
  totalValue: {
    fontSize: 12,
    fontWeight: 700,
    color: theme.palette.text.secondary,
    fontVariantNumeric: 'tabular-nums',
  },
  columnHeader: {
    marginBottom: theme.spacing(1.25),
    padding: '0 4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dragHandle: {
    cursor: 'grab',
    color: theme.palette.text.secondary,
    padding: theme.spacing(0.5),
    display: 'flex',
  },
  columnContent: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
}));

const KanbanColumn = ({ id, title, tickets, color, index, updateTicket, isAdmin }) => {
  const classes = useStyles({ color });

  const totalValue = tickets.reduce((acc, ticket) => {
    const customFields = ticket.contact.extraInfo || [];
    const valueField = customFields.find(field => field.name === 'valor');
    const opportunityValue = valueField ? parseFloat(valueField.value) : 0;
    return acc + opportunityValue;
  }, 0);

  return (
    <Draggable draggableId={id} index={index}>
      {(provided, snapshot) => (
        <div
          className={classes.column}
          ref={provided.innerRef}
          {...provided.draggableProps}
        >
          <div className={classes.columnHeader}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              {isAdmin && (
                <div
                  {...provided.dragHandleProps}
                  className={classes.dragHandle}
                >
                  <DragIndicatorIcon fontSize="small" />
                </div>
              )}
              <Typography className={classes.columnTitle}>{title}</Typography>
            </div>
            <Typography className={classes.totalValue}>
              Total: R$ {totalValue.toFixed(2)}
            </Typography>
          </div>
          <Droppable droppableId={id} type="CARD">
            {(provided, snapshot) => (
              <div
                className={classes.cardList}
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                {tickets.map((ticket, index) => (
                  <KanbanCard
                    key={ticket.id}
                    ticket={ticket}
                    index={index}
                    updateTicket={updateTicket}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      )}
    </Draggable>
  );
};

export default KanbanColumn;
