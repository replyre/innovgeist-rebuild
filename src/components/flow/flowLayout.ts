export type Source = { name: string; via: string; markets?: string[] };
export type Output = { text: string; brand?: string };
export type Layout = "row" | "column";

export const ROW = { srcGap: 54, outGap: 80, hubX: 330, outX: 650, hubH: 190 };
export const COL = { srcGap: 54, colW: 160, hubH: 190, outGap: 80 };
