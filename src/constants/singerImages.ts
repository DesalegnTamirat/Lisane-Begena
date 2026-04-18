import { ImageSourcePropType } from 'react-native';

export const singerImageRegistry: Record<string, ImageSourcePropType> = {
  'abawerknehtesema.jpg': require('../../assets/Images/abawerknehtesema.jpg'),
  'adanechasfaw.jpg': require('../../assets/Images/adanechasfaw.jpg'),
  'alemayehufanta.jpg': require('../../assets/Images/alemayehufanta.jpg'),
  'alekatesemaweldeamanuel.jpg': require('../../assets/Images/alekatesemaweldeamanuel.jpg'),
  'antenehsolomon.jpg': require('../../assets/Images/antenehsolomon.jpg'),
  'aschalewdechasa.jpg': require('../../assets/Images/aschalewdechasa.jpg'),
  'demissedasta.jpg': require('../../assets/Images/demissedasta.jpg'),
  'dnAbelTesfaye.jpg': require('../../assets/Images/dnAbelTesfaye.jpg'),
  'dnKedametsega.jpg': require('../../assets/Images/dnKedametsega.jpg'),
  'dnYihunselam].jpg': require('../../assets/Images/dnYihunselam].jpg'),
  'ermiyasBegena.jpg': require('../../assets/Images/ermiyasBegena.jpg'),
  'fikrusahilu.jpg': require('../../assets/Images/fikrusahilu.jpg'),
  'genetalemayehu.jpg': require('../../assets/Images/genetalemayehu.jpg'),
  'luelsegedgetachew.jpg': require('../../assets/Images/luelsegedgetachew.jpg'),
  'megabesibhatnega.jpg': require('../../assets/Images/megabesibhatnega.jpg'),
  'sisaydemissie.jpg': require('../../assets/Images/sisaydemissie.jpg'),
  'sosina.jpg': require('../../assets/Images/sosina.jpg'),
  'tadelededif.jpg': require('../../assets/Images/tadelededif.jpg'),
  'tafeseTesfaye.jpg': require('../../assets/Images/tafeseTesfaye.jpg'),
  'yetimwerkmulat.jpg': require('../../assets/Images/yetimwerkmulat.jpg'),
  'yilmahailu.jpg': require('../../assets/Images/yilmahailu.jpg'),
  'zewudugetachew.jpg': require('../../assets/Images/zewudugetachew.jpg'),
  'zerfudemise.jpg': require('../../assets/Images/zerfudemise.jpg'),
  'kesisakalu.jpg': require('../../assets/Images/kesisakalu.jpg'),
};

export function getSingerImageSource(imageFile?: string | null): ImageSourcePropType | null {
  if (!imageFile) return null;
  return singerImageRegistry[imageFile] ?? null;
}
