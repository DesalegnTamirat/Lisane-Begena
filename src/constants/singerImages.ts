import { ImageSourcePropType } from 'react-native';

export const singerImageRegistry: Record<string, ImageSourcePropType> = {
  'abawerknehtesema.jpg': require('../../assets/Images/abawerknehtesema.jpg'),
  'adanechasfaw.png': require('../../assets/Images/adanechasfaw.png'),
  'alemayehufanta.jpg': require('../../assets/Images/alemayehufanta.jpg'),
  'alekatesemaweldeamanuel.jpg': require('../../assets/Images/alekatesemaweldeamanuel.jpg'),
  'antenehsolomon.jpg': require('../../assets/Images/antenehsolomon.jpg'),
  'aschalewdechasa.jpg': require('../../assets/Images/aschalewdechasa.jpg'),
  'demissedasta.jpg': require('../../assets/Images/demissedasta.jpg'),
  'dnAbelTesfaye.jpg': require('../../assets/Images/dnAbelTesfaye.jpg'),
  'dnbesufkadandargachew.jpg': require('../../assets/Images/dnbesufkadandargachew.jpg'),
  'dnKedametsega.jpg': require('../../assets/Images/dnKedametsega.jpg'),
  'dnYihunselam].jpg': require('../../assets/Images/dnYihunselam].jpg'),
  'dnselomonminwuyelet.jpg': require('../../assets/Images/dnselomonminwuyelet.jpg'),
  'ermiyasBegena.jpg': require('../../assets/Images/ermiyasBegena.jpg'),
  'fikrusahilu.jpg': require('../../assets/Images/fikrusahilu.jpg'),
  'genetalemayehu.jpg': require('../../assets/Images/genetalemayehu.jpg'),
  'kesisakalu.jpg': require('../../assets/Images/kesisakalu.jpg'),
  'luelsegedgetachew.jpg': require('../../assets/Images/luelsegedgetachew.jpg'),
  'megabesibhatnega.jpg': require('../../assets/Images/megabesibhatnega.jpg'),
  'mekdelawitngatu.jpg': require('../../assets/Images/mekdelawitngatu.jpg'),
  'sosina.jpg': require('../../assets/Images/sosina.jpg'),
  'tadelededif.jpg': require('../../assets/Images/tadelededif.jpg'),
  'tafeseTesfaye.jpg': require('../../assets/Images/tafeseTesfaye.jpg'),
  'sibuh.png': require('../../assets/Images/sibuh.png'),
  'tewodrosyosef.jpg': require('../../assets/Images/tewodrosyosef.jpg'),
  'yetimwerkmulat.jpg': require('../../assets/Images/yetimwerkmulat.jpg'),
  'yilmahailu.jpg': require('../../assets/Images/yilmahailu.jpg'),
  'zewudugetachew.jpg': require('../../assets/Images/zewudugetachew.jpg'),
  'zerfudemise.jpg': require('../../assets/Images/zerfudemise.jpg'),
  'sisaydemissie.jpg': require('../../assets/Images/sisaydemissie.jpg'),
  'siyummengistu.jpg': require('../../assets/Images/siyummengistu.jpg'),
  'beletemengesha.png': require('../../assets/Images/beletemengesha.png'),
};

export function getSingerImageSource(
  imageFile?: string | null,
): ImageSourcePropType | null {
  if (!imageFile) return null;
  return singerImageRegistry[imageFile] ?? null;
}
