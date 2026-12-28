// Brand colors first. The rest are the few naturals a poster needs: stone, leaf, straw and skin.
export const day = {
  navy: '#1D2A38', parasol: '#88BCD7', aqua: '#BEE9E8', cream: '#F6EFE0', white: '#FFFBF1', lemon: '#FFD23F',
  parasolShade: '#5E9ABB', creamShade: '#D5DDD9', navyLight: '#34485B',
  sky: '#F6EFE0', hillFar: '#D6E6E0', hill: '#B9D2C8',
  wall: '#FFFBF1', wallShade: '#C9DADF', soffit: '#9DB9C6', glass: '#88BCD7', glassDeep: '#5C97B5', drape: '#E9F3EF', room: '#3F6F8A',
  stone: '#F2EADA', stoneB: '#ECE1CE', stoneC: '#F7F1E5', joint: '#DDD0B9', coping: '#FFFCF5', copingShade: '#DCD2BF',
  lime: '#E5D3B0', limeB: '#DAC59D', limeC: '#EFE1C4',
  oak: '#6E9079', oakDark: '#48695F', oakLight: '#A3BA93', trunk: '#5F5450', trunkLight: '#8A7768',
  agave: '#8AB3AD', agaveDark: '#588885', agaveLight: '#C3DDD1',
  straw: '#E6CA94', strawShade: '#C5A36B', lip: '#B4544A',
  skinA: '#CF9670', skinAs: '#AB7150', skinB: '#8C5A40', skinBs: '#6B4131', skinC: '#E0AF8B', skinCs: '#BD8763',
  shadow: '#7FA3B0', shadowO: 0.5,
};
export const night = {
  navy: '#111A25', parasol: '#4C7F9F', aqua: '#7FC4C9', cream: '#B9C6C9', white: '#BFD0D4', lemon: '#FFD98A',
  parasolShade: '#33607F', creamShade: '#7D98A5', navyLight: '#22364A',
  sky: '#1D2A38', hillFar: '#22384A', hill: '#1F3444',
  wall: '#8FA9B5', wallShade: '#506B7D', soffit: '#F0C98A', glass: '#FFE3A6', glassDeep: '#F5C878', drape: '#FFF0CC', room: '#D99F58',
  stone: '#34495B', stoneB: '#2F4354', stoneC: '#3A5163', joint: '#263747', coping: '#9DBAC2', copingShade: '#4F6C7C',
  lime: '#4A5D69', limeB: '#40525F', limeC: '#566A75',
  oak: '#24423F', oakDark: '#182E33', oakLight: '#355A54', trunk: '#1A2530', trunkLight: '#33424E',
  agave: '#3D7077', agaveDark: '#234C57', agaveLight: '#68A5A6',
  straw: '#A89A7C', strawShade: '#75705F', lip: '#7E4449',
  skinA: '#94756B', skinAs: '#6A5553', skinB: '#6A4E49', skinBs: '#483838', skinC: '#A48A7E', skinCs: '#776660',
  shadow: '#16222F', shadowO: 0.55,
};
// A few more naturals for the spread: a dachshund, and the steel of the bistro chairs.
Object.assign(day, { dog: '#B8743F', dogShade: '#91552D', dogEar: '#6B3B22', steel: '#1D2A38' });
Object.assign(night, { dog: '#7E5A47', dogShade: '#5F4436', dogEar: '#45332B', steel: '#0D141C' });
// The suburban yard: lawn, the cedar privacy fence, the neighbor's roof over it, and the face of the pool's raised
// wall, in shade, which the hero's caption sits on (deep enough at night to keep cream words readable).
Object.assign(day, { lawn: '#B9CFA3', lawnB: '#AFC799', lawnLight: '#C9DBB4', wood: '#C8A17B', woodB: '#BE966F', woodLight: '#D8B791', woodShade: '#9A7656', roof: '#8E9EAB', roofShade: '#76899A', roofLight: '#A9B7C1', face: '#C9DADF' });
Object.assign(night, { lawn: '#2B4542', lawnB: '#283F3D', lawnLight: '#34504C', wood: '#4F5258', woodB: '#494C53', woodLight: '#5D6066', woodShade: '#32363E', roof: '#2C3D4E', roofShade: '#233241', roofLight: '#37495B', face: '#2E4253' });
