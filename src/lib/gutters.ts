export interface Gutter { readonly from: number; readonly to: number }

const CLEARANCE = 48;
const MIN_WIDTH = 72;

/** The strips beside the reading column that are wide enough for trails. */
export const guttersBeside = (left: number, right: number, width: number): readonly Gutter[] =>
  [{ from: 0, to: left - CLEARANCE }, { from: right + CLEARANCE, to: width }].filter(({ from, to }) => to - from >= MIN_WIDTH);
