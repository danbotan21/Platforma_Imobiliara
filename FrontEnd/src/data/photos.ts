/**
 * All photos used by the demo data. Building and area photos are real photos of
 * Chișinău from Wikimedia Commons; see `photoCredits` for authors and licenses.
 */

import areaBotanica from '@/assets/photos/area-botanica.jpg'
import areaBuiucani from '@/assets/photos/area-buiucani.jpg'
import areaCentru from '@/assets/photos/area-centru.jpg'
import areaCiocana from '@/assets/photos/area-ciocana.jpg'
import areaRiscani from '@/assets/photos/area-riscani.jpg'
import bedroom1 from '@/assets/photos/bedroom-1.jpg'
import bedroom2 from '@/assets/photos/bedroom-2.jpg'
import bedroom3 from '@/assets/photos/bedroom-3.jpg'
import building1 from '@/assets/photos/building-1.jpg'
import building10 from '@/assets/photos/building-10.jpg'
import building2 from '@/assets/photos/building-2.jpg'
import building3 from '@/assets/photos/building-3.jpg'
import building4 from '@/assets/photos/building-4.jpg'
import building5 from '@/assets/photos/building-5.jpg'
import building6 from '@/assets/photos/building-6.jpg'
import building7 from '@/assets/photos/building-7.jpg'
import building8 from '@/assets/photos/building-8.jpg'
import building9 from '@/assets/photos/building-9.jpg'
import dining1 from '@/assets/photos/dining-1.jpg'
import kitchen1 from '@/assets/photos/kitchen-1.jpg'
import kitchen2 from '@/assets/photos/kitchen-2.jpg'
import living1 from '@/assets/photos/living-1.jpg'
import living2 from '@/assets/photos/living-2.jpg'
import living3 from '@/assets/photos/living-3.jpg'
import living4 from '@/assets/photos/living-4.jpg'
import living5 from '@/assets/photos/living-5.jpg'
import living6 from '@/assets/photos/living-6.jpg'
import living7 from '@/assets/photos/living-7.jpg'

export const photos = {
  areaBotanica,
  areaBuiucani,
  areaCentru,
  areaCiocana,
  areaRiscani,
  bedroom1,
  bedroom2,
  bedroom3,
  building1,
  building10,
  building2,
  building3,
  building4,
  building5,
  building6,
  building7,
  building8,
  building9,
  dining1,
  kitchen1,
  kitchen2,
  living1,
  living2,
  living3,
  living4,
  living5,
  living6,
  living7,
}

export interface PhotoCredit {
  file: string
  author: string
  license: string
  source: string
}

export const photoCredits: PhotoCredit[] = [
  {
    file: 'area-botanica.jpg',
    author: 'Kalatorul (Wikimedia Commons)',
    license: 'CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Botanica_Chisinau.jpg',
  },
  {
    file: 'area-buiucani.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Looking_East_from_Renasterii_Nationale_bd_-_panoramio.jpg',
  },
  {
    file: 'area-centru.jpg',
    author: 'Dave Proffer',
    license: 'CC BY 2.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Looking_out_over_Chisinau_-_Flickr_-_Dave_Proffer.jpg',
  },
  {
    file: 'area-ciocana.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Ceucari_street_-_panoramio.jpg',
  },
  {
    file: 'area-riscani.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:5-1_Nicolae_Dimo,_apartment_building_-_panoramio.jpg',
  },
  {
    file: 'bedroom-1.jpg',
    author: 'Joe Lewis',
    license: 'CC BY-SA 2.0',
    source:
      'https://commons.wikimedia.org/wiki/File:2007-02-26_apartment_bedroom_(on_display)_in_Zuoying_District,_Kaohsiung.jpg',
  },
  {
    file: 'bedroom-2.jpg',
    author: 'Chris Olszewski',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Bedroom,_Interior_of_apartment_in_Brisbane,_2025,_02.jpg',
  },
  {
    file: 'bedroom-3.jpg',
    author: 'Kotivalo',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Bedroom_in_loft_apt_2.jpg',
  },
  {
    file: 'building-1.jpg',
    author: 'Avereanu',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Grand_Park_Residences,_C,_MD.JPG',
  },
  {
    file: 'building-10.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Newly_built_apartment_house_at_Nadejda_Russo_st,_looking_East_-_panoramio.jpg',
  },
  {
    file: 'building-2.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:158_Cetatea_Alba_st,_apartment_building_-_panoramio.jpg',
  },
  {
    file: 'building-3.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Newly_built_apartment_houses_at_Nadejda_Russo_st,_looking_NW_-_panoramio.jpg',
  },
  {
    file: 'building-4.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Newly_built_apartment_house_at_Nadejda_Russo_st,_looking_East_-_panoramio_(1).jpg',
  },
  {
    file: 'building-5.jpg',
    author: 'marktristan from Bristol, UK',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:My_apartment_(3105483106).jpg',
  },
  {
    file: 'building-6.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:141-1_Cetatea_Alba_street_-_panoramio.jpg',
  },
  {
    file: 'building-7.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Mircea_cel_Batran_bd,_looking_NE_from_Zadnipru_st_corner_-_panoramio.jpg',
  },
  {
    file: 'building-8.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Gheorghe_Co%C5%9Fbuc_st._11,_looking_NW_-_panoramio.jpg',
  },
  {
    file: 'building-9.jpg',
    author: 'Alexander Murvanidze',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Newly_built_apartment_house,_looking_NE_from_Renasterii_Nationale_bd_-_panoramio.jpg',
  },
  {
    file: 'dining-1.jpg',
    author: 'Lo',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:The_living_room_that_needs_houseplants.jpg',
  },
  {
    file: 'kitchen-1.jpg',
    author: 'Kotivalo',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:White_kitchen_with_dark_blue_tiling.jpg',
  },
  {
    file: 'living-1.jpg',
    author: 'Wilfredor',
    license: 'CC0',
    source:
      'https://commons.wikimedia.org/wiki/File:Living_room_in_apartment_of_Condom%C3%ADnio_do_Edif%C3%ADcio_Zaher,_Le_Blond,_Rio_de_Janeiro,_Brazil.jpg',
  },
  {
    file: 'living-2.jpg',
    author: 'Shixart1985',
    license: 'CC BY 2.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Modern_living_room_with_stylish_furniture_and_a_view_of_the_outdoors_in_a_cozy_apartment_setting.jpg',
  },
  {
    file: 'living-3.jpg',
    author: 'Chris Olszewski',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Kitchen,_Interior_of_apartment_in_Brisbane,_2025,_03.jpg',
  },
  {
    file: 'living-4.jpg',
    author: 'JIP',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Hotel_room_interior_at_apartment_hotel_Ona_Cala_P%C3%AD_Club,_Mallorca,_Spain.jpg',
  },
  {
    file: 'living-5.jpg',
    author: 'Paikan06',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Apartment_hotel_Nice.jpg',
  },
  // living-6, living-7 and kitchen-2 come from the previous version of the project; source unknown.
]
