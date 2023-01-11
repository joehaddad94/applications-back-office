let counter = 0;

function generateID() {
  const dateToday = new Date();
  const year = dateToday.getFullYear().toString().slice(-2);
  counter += 1;
  const id = `SEFST${year}${('0000' + counter).slice(-4)}`;
  return id;
}

export default generateID