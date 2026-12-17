import { modern } from './modern.mjs';
// Page colour, foreground, weather sticker and the corresponding ink on the gallery.
export const editions = {
  blue: ['#dcff37', '#10100e', '#ff5726', '#dcff37', 'The blue'],
  persimmon: ['#2321d7', '#fffbee', '#ff722f', '#ffa273', 'Persimmon'],
  silt: ['#ff562d', '#110f0c', '#dfff4c', '#ff673b', 'Low'],
  petals: ['#ff89d4', '#150c1a', '#ffed31', '#ff89d4', 'Pink'],
  cedar: ['#ffbf19', '#101611', '#5cf3a4', '#ffbf19', 'Under the'],
  moon: ['#241446', '#eee5ff', '#c3a1ff', '#c3a1ff', 'After'],
  crossing: ['#ff752f', '#13100b', '#ffade3', '#ff893d', 'Ferry'],
  salt: ['#64eddc', '#071913', '#ff7258', '#64eddc', 'A silver'],
  apricot: ['#b699ff', '#1c0d2f', '#ffc12a', '#b699ff', 'Borrowed'],
};

for (const day of modern) editions[day.id] = day.palette;
