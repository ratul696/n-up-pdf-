export type Unit = "mm" | "cm" | "in" | "pt";
export type FlowAxis = "row" | "column";
export type Orientation = "auto" | "portrait" | "landscape";
export type OpticalOptions = { invert: boolean; bw: boolean; contrast: number };
export type Margin = { value: number; unit: Unit };
export type NupOptions = {
  mode: "nup" | "standard"; perSheet: number; border: boolean;
  axis: FlowAxis; horizontal: "ltr" | "rtl"; vertical: "ttb" | "btt";
  sheet: "A4" | "A3" | "A5" | "Letter" | "Legal" | "Tabloid";
  orientation: Orientation;
  margins: { top: Margin; left: Margin; right: Margin; bottom: Margin };
  locked: boolean; gutter: Margin; spacingMode: "minimum" | "exact";
  optical: OpticalOptions;
};
export const defaultOptions: NupOptions = {
  mode: "nup", perSheet: 4, border: true, axis: "row", horizontal: "ltr", vertical: "ttb",
  sheet: "A4", orientation: "auto",
  margins: { top: {value:0,unit:"mm"}, left:{value:0,unit:"mm"}, right:{value:0,unit:"mm"}, bottom:{value:0,unit:"mm"} },
  locked: false, gutter: {value:5,unit:"mm"}, spacingMode:"minimum",
  optical: { invert:false, bw:false, contrast:100 }
};