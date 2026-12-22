import type { FC } from 'react';
import type { IllustrationProps, IllustrationType } from './types';
import { Derby } from './Derby';
import { Sneaker } from './Sneaker';
import { Mocassin } from './Mocassin';
import { Bottine } from './Bottine';
import { Baskets } from './Baskets';
import { Sandale } from './Sandale';
import { Escarpin } from './Escarpin';
import { Ballerine } from './Ballerine';
import { SandaleTalon } from './SandaleTalon';
import { Mule } from './Mule';
import { BottineChelsea } from './BottineChelsea';
import { BasketEnfant } from './BasketEnfant';
import { SandaleEnfant } from './SandaleEnfant';
import { ChaussureEcole } from './ChaussureEcole';
import { BottePluie } from './BottePluie';

export type { IllustrationProps, IllustrationType } from './types';

/** Registre des illustrations : une clé par type de chaussure du catalogue. */
export const illustrationRegistry: Record<IllustrationType, FC<IllustrationProps>> = {
  derby: Derby,
  sneaker: Sneaker,
  mocassin: Mocassin,
  bottine: Bottine,
  baskets: Baskets,
  sandale: Sandale,
  escarpin: Escarpin,
  ballerine: Ballerine,
  'sandale-talon': SandaleTalon,
  mule: Mule,
  'bottine-chelsea': BottineChelsea,
  'basket-enfant': BasketEnfant,
  'sandale-enfant': SandaleEnfant,
  'chaussure-ecole': ChaussureEcole,
  'botte-pluie': BottePluie,
};
