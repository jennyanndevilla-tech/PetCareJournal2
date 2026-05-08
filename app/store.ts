export let deletedStore: any[] = [];

export const addDeleted = (item: any) => {
  deletedStore.push(item);
};

export const getDeleted = () => deletedStore;