import React, { useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import {
  Avatar,
  Button,
  Tooltip,
  Typography,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import { format, parseISO, isSameDay } from 'date-fns';
import { useHistory } from 'react-router-dom';
import { Draggable } from 'react-beautiful-dnd';
import api from '../../services/api';

const useStyles = makeStyles(theme => ({
  card: {
    padding: theme.spacing(1.5),
    background: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 16,
    boxShadow: 'var(--shadow-sm)',
    marginBottom: theme.spacing(1),
    cursor: 'grab',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  header: { display: 'flex', alignItems: 'center', marginBottom: theme.spacing(1), justifyContent: 'space-between', gap: 8 },
  leftHeader: { display: 'flex', alignItems: 'center', minWidth: 0 },
  avatar: { marginRight: theme.spacing(1), width: 28, height: 28, borderRadius: 9 },
  cardTitle: { fontSize: 13.5, fontWeight: 700, color: theme.palette.text.primary },
  ticketNumber: { fontSize: 11, fontWeight: 600, color: theme.palette.text.secondary, whiteSpace: 'nowrap' },
  divider: {},
  lastMessageTime: { fontSize: 11, color: theme.palette.text.secondary },
  lastMessageTimeUnread: { fontSize: 11, color: theme.palette.success.main, fontWeight: 700 },
  cardDescription: { fontSize: 12.5, color: theme.palette.text.secondary, flexGrow: 1, marginRight: theme.spacing(1) },
  valueRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: theme.spacing(1) },
  descriptionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: theme.spacing(0.5, 0, 1) },
  footer: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto' },
  cardButton: { fontSize: 12, padding: '3px 10px', color: theme.palette.primary.main, backgroundColor: `${theme.palette.primary.main}17` },
  connectionTag: {
    background: theme.palette.tabHeaderBackground,
    color: theme.palette.text.secondary,
    padding: '2px 8px',
    fontWeight: 700,
    borderRadius: 6,
    fontSize: 11,
    marginLeft: 'auto',
  },
  opportunityValue: { fontSize: 13, color: theme.palette.primary.main, fontWeight: 700, cursor: 'pointer' },
  removeValueButton: { padding: 0, marginLeft: theme.spacing(1), color: theme.palette.error.main },
  textField: {},
  dialogPaper: {},
  dialogButton: {},
}));

const KanbanCard = ({ ticket, index, updateTicket }) => {
  const classes = useStyles();
  const history = useHistory();

  const [open, setOpen] = useState(false);
  const [newValue, setNewValue] = useState('');

  const handleCardClick = () => {
    history.push(`/tickets/${ticket.uuid}`);
  };

  const lastMessageTimeClass =
    Number(ticket.unreadMessages) > 0
      ? classes.lastMessageTimeUnread
      : classes.lastMessageTime;

  const customFields = ticket.contact.extraInfo || [];
  const valueFieldIndex = customFields.findIndex(field => field.name === 'valor');
  const valueField = valueFieldIndex !== -1 ? customFields[valueFieldIndex] : null;
  const opportunityValue = valueField ? parseFloat(valueField.value) : null;

  const handleOpenModal = () => {
    setNewValue(valueField ? valueField.value.toString() : '');
    setOpen(true);
  };

  const handleCloseModal = () => {
    setOpen(false);
  };

  // O servidor apaga todo campo personalizado ausente da lista: sempre enviar os atuais.
  const saveCustomValue = async (value) => {
    const { data } = await api.get(`/contacts/${ticket.contact.id}`);
    const others = (data.extraInfo || [])
      .filter(field => field.name !== 'valor')
      .map(({ name, value }) => ({ name, value }));
    const extraInfo = value === null ? others : [...others, { name: 'valor', value: value.toString() }];
    await api.put(`/contacts/${ticket.contact.id}`, { extraInfo });
  };

  const updateContactValue = async (contactId, value) => {
    try {
      await saveCustomValue(value);
    } catch (error) {
      console.error('Erro ao atualizar o valor:', error);
    }
  };

  const removeContactValue = async () => {
    try {
      await saveCustomValue(null);

      if (valueFieldIndex !== -1) {
        customFields.splice(valueFieldIndex, 1);
      }

      updateTicket({ ...ticket });

    } catch (error) {
      console.error('Erro ao remover o valor:', error);
    }
  };

  const handleSaveValue = async () => {
    await updateContactValue(ticket.contact.id, newValue);

    if (valueField) {
      valueField.value = newValue;
    } else {
      if (!ticket.contact.extraInfo) {
        ticket.contact.extraInfo = [];
      }
      ticket.contact.extraInfo.push({ name: 'valor', value: newValue });
    }

    updateTicket({ ...ticket });

    setOpen(false);
  };

  return (
    <Draggable draggableId={ticket.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          className={classes.card}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          <div className={classes.header}>
            <div className={classes.leftHeader}>
              <Avatar src={ticket.contact.urlPicture} className={classes.avatar} />
              <Tooltip title={ticket.contact.name}>
                <Typography className={classes.cardTitle}>
                  {ticket.contact.name?.substring(0, 18) || ' '}
                </Typography>
              </Tooltip>
            </div>
            <Typography className={classes.ticketNumber}>
              Ticket nº {ticket.id}
            </Typography>
          </div>
          <Divider className={classes.divider} />
          <div className={classes.valueRow}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Typography
                className={classes.opportunityValue}
                onClick={handleOpenModal}
              >
                {opportunityValue !== null
                  ? `Valor: R$ ${opportunityValue.toFixed(2)}`
                  : 'Atribuir Valor'}
              </Typography>
              {opportunityValue !== null && (
                <Tooltip title={"Remover"}>
                  <IconButton
                    className={classes.removeValueButton}
                    onClick={removeContactValue}
                    size="small"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </div>
          </div>
          <div className={classes.descriptionRow}>
            <Tooltip title={ticket.lastMessage || ' '}>
              <Typography className={classes.cardDescription}>
                {ticket.lastMessage?.substring(0, 20) || ' '}
              </Typography>
            </Tooltip>
            <Typography className={lastMessageTimeClass}>
              {isSameDay(parseISO(ticket.updatedAt), new Date())
                ? format(parseISO(ticket.updatedAt), 'HH:mm')
                : format(parseISO(ticket.updatedAt), 'dd/MM/yyyy')}
            </Typography>
          </div>
          <div className={classes.footer}>
            <Button
              size="small"
              className={classes.cardButton}
              onClick={handleCardClick}
            >
              Abrir conversa
            </Button>
            {ticket.user && (
              <Typography className={classes.connectionTag}>
                {ticket.user.name}
              </Typography>
            )}
          </div>
          <Dialog
            open={open}
            onClose={handleCloseModal}
            classes={{ paper: classes.dialogPaper }}
          >
            <DialogTitle>{valueField ? 'Editar' : 'Atribuir'} Valor da Oportunidade</DialogTitle>
            <DialogContent>
              <TextField
                label="Valor"
                type="number"
                fullWidth
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                variant="outlined"
                size="small"
                className={classes.textField} personalizados
              />
            </DialogContent>
            <DialogActions>
              <Button
                onClick={handleCloseModal}
                variant="outlined"
                className={classes.dialogButton}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveValue}
                color="primary"
                variant="outlined"
                className={classes.dialogButton}
              >
                Salvar
              </Button>
            </DialogActions>
          </Dialog>
        </div>
      )}
    </Draggable>
  );
};

export default KanbanCard;
