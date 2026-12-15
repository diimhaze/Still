// Settings for the extracted background. Reload after editing.
// Palette tuned to Still's cool blue; grain and trail values are the template defaults.
export const settings = {
  palette: [
    {value:'#ffffff',position:0},
    {value:'#8e97ad',position:.217},
    {value:'#3f5384',position:.4782608695652174},
    {value:'#131b36',position:.7282608695652174},
    {value:'#04050a',position:1},
  ],
  grain: {intensity:1,minInkGrain:.8,maxInkGrain:1.8,ampNoise:.2,ampStroke:.32,strokeGrain:.5,strokeWidth:8,grainAmount:.32,minGrain:-.6,maxGrain:.4},
  hero: {blur:8,inkLow:.19,inkHigh:.8},
  heroTrail: {stampSize:.035,bleedSpeed:4,spread:.6,dissolve:1},
  laterTrail: {stampSize:.11,bleedSpeed:4,spread:0,dissolve:0},
};
