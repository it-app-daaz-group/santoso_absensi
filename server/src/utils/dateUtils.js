const getTodayDate = () => {
  const now = new Date();
  // Get local date components
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  
  // Return UTC midnight for that local date
  // This ensures that when stored in a @db.Date column, it matches the local date
  return new Date(Date.UTC(year, month, date));
};

module.exports = {
  getTodayDate
};
