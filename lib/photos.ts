// Real photographs for the website. Drop a file into public/img/photos/ and set its name here;
// until then each slot shows a labelled placeholder (or, for the hero, the render).
export type Slot = { file: string | null; shot: string };

export const PHOTOS = {
  front:    { file: null, shot: 'The building front, from across the road, in daylight' },
  gate:     { file: null, shot: 'The entrance gate and drive' },
  lobby:    { file: null, shot: 'The lobby, from the entrance' },
  lift:     { file: null, shot: 'The lift lobby and lift' },
  gym:      { file: 'amenity-gym.jpg', shot: 'Fitness centre on the 8th floor (artistic impression to come)' },
  kids:     { file: null, shot: 'The same room set for children’s classes (artistic impression to come)' },
  prayer:   { file: 'amenity-namaz.jpg', shot: 'Namaz and learning centre (artistic impression to come)' },
  deck:     { file: null, shot: 'Open-to-sky deck for kids’ play (artistic impression to come)' },
  office:   { file: 'amenity-office.jpg', shot: 'Society office (artistic impression to come)' },
  refuge:   { file: 'amenity-refuge.jpg', shot: 'Covered refuge area (artistic impression to come)' },
  living:   { file: null, shot: 'Living room of a finished Phase I flat' },
  kitchen:  { file: null, shot: 'Kitchen, platform and fittings' },
  bath:     { file: null, shot: 'Bathroom, tiles and fittings' },
  window:   { file: null, shot: 'The view from a window' },
  station:  { file: null, shot: 'Dockyard Road station, two minutes away' },
  street:   { file: null, shot: 'Dockyard Road outside the gate' },
  garden:   { file: null, shot: 'Joseph Baptista Garden next door' },
} satisfies Record<string, Slot>;

export type PhotoKey = keyof typeof PHOTOS;
