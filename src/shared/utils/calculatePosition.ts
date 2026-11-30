export const calculatePosition = (prev?: number, next?: number) => {
  if (prev !== undefined && next !== undefined) return (prev + next) / 2;
  if (next !== undefined) return next - 1;
  if (prev !== undefined) return prev + 1;
  return 1;
};
