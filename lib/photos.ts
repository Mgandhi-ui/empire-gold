// Real photographs for the website. Drop a file into public/img/photos/ and set its name here;
// until then each slot shows a labelled placeholder (or, for the hero, the render).
export type Slot = { file: string | null; shot: string };

export const PHOTOS = {
  front:    { file: null, shot: 'The building front, from across the road, in daylight' },
  gate:     { file: 'eg-garden-1.jpg', shot: 'The compound with palms and plants, retouched photo' },
  drive:    { file: 'eg-garden-2.jpg', shot: 'The drive and parking, retouched photo' },
  entrance: { file: 'eg-entrance.jpg', shot: 'The entrance, retouched photo' },
  lobby:    { file: 'eg-lobby-1f.jpg', shot: 'The lobby, furnished (artistic impression)' },
  lobby2:   { file: 'eg-lobby-2f.jpg', shot: 'Lobby seating, furnished (artistic impression)' },
  lift:     { file: 'eg-lift-1.jpg', shot: 'The lift lobby, retouched photo' },
  gym:      { file: 'amenity-gym.jpg', shot: 'Fitness centre on the 8th floor, artistic impression' },
  kids:     { file: null, shot: 'The same room set for children’s classes (artistic impression to come)' },
  prayer:   { file: 'amenity-namaz.jpg', shot: 'Namaz and learning centre, artistic impression' },
  deck:     { file: null, shot: 'Open-to-sky deck for kids’ play (artistic impression to come)' },
  office:   { file: 'amenity-office.jpg', shot: 'Society office, artistic impression' },
  refuge:   { file: 'amenity-refuge.jpg', shot: 'Covered refuge area, artistic impression' },
  living:   { file: null, shot: 'Living room of a finished flat' },
  kitchen:  { file: null, shot: 'Kitchen, platform and fittings' },
  bath:     { file: null, shot: 'Bathroom, tiles and fittings' },
  window:   { file: null, shot: 'The view from a window' },
  station:  { file: null, shot: 'Dockyard Road station, two minutes away' },
  street:   { file: null, shot: 'Dockyard Road outside the gate' },
  garden:   { file: null, shot: 'Joseph Baptista Garden next door' },
} satisfies Record<string, Slot>;

export type PhotoKey = keyof typeof PHOTOS;
