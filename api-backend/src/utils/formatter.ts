function formatValue(val: string | number) {
  const num = parseFloat(val.toString());

  // kalau integer (misal 1.00000, 9.00000) -> "1" atau "9"
  if (Number.isInteger(num)) {
    return num.toString();
  }

  // kalau desimal -> maksimal 5 digit, tapi buang trailing zero
  return parseFloat(num.toFixed(5)).toString();
}

export { formatValue };
