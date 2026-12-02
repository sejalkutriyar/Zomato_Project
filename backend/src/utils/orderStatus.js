const STATUS_FLOW = ['PREP', 'PICKED', 'ON_ROUTE', 'DELIVERED'];

const STATUS_LABELS = {
  PREP: 'Preparing',
  PICKED: 'Picked up',
  ON_ROUTE: 'On the way',
  DELIVERED: 'Delivered',
};

function isOrderStatus(value) {
  return STATUS_FLOW.includes(value);
}

function getNextStatus(current) {
  const index = STATUS_FLOW.indexOf(current);
  if (index === -1 || index === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[index + 1];
}

module.exports = { STATUS_FLOW, STATUS_LABELS, isOrderStatus, getNextStatus };
