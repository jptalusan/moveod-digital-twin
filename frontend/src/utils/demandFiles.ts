// List of available demand CSV files
// In a production app, this could be dynamically generated or fetched from an API
export const demandFiles = [
  'replica.csv',
  'moveod_carta_1000.csv',
  // Add more files as needed
];

export const getDemandFiles = (): Promise<string[]> => {
  // Simulate API call - in a real app, this could fetch from a server
  return new Promise((resolve) => {
    setTimeout(() => resolve(demandFiles), 100);
  });
};