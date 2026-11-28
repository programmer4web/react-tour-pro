import type { ComponentsOverrides } from '@mui/material/styles';
import type { TourProps } from './types';

export type TourClassKey =
  | 'root'
  | 'popper'
  | 'overlay'
  | 'content'
  | 'title'
  | 'description'
  | 'actions'
  | 'progress'
  | 'arrow';

declare module '@mui/material/styles' {
  interface ComponentsPropsList {
    MuiTour: TourProps;
  }

  interface ComponentNameToClassKey {
    MuiTour: TourClassKey;
  }

  interface Components<Theme = unknown> {
    MuiTour?: {
      defaultProps?: Partial<TourProps>;
      styleOverrides?: ComponentsOverrides<Theme>['MuiTour'];
      variants?: Array<{
        props: Partial<TourProps>;
        style: object;
      }>;
    };
  }
}

export type MuiTourComponentsOverrides<Theme> = ComponentsOverrides<Theme>['MuiTour'];
