// Remembers the order that is being saved in the background, so the
// "order confirmed" page can show whether the save worked.
let pending = null;

export const setPendingOrder = (value) => {
  pending = value;
};

export const getPendingOrder = () => pending;
