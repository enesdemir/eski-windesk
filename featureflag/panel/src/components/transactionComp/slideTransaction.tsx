// import React from 'react';
// import { Slide, SlideProps, Zoom, ZoomProps } from '@mui/material';

// // Transition Component
// const Transition = React.forwardRef<unknown, SlideProps>((props, ref) => (
//   <Slide direction="down" ref={ref} {...props} />
// ));

// export default Transition;

// -------

import React from 'react';
import { Zoom, ZoomProps } from '@mui/material';

// Transition Component
const Transition = React.forwardRef<unknown, ZoomProps>((props, ref) => (
  <Zoom ref={ref} {...props} />
));

export default Transition;

// -------

// import React from 'react';
// import { Grow, GrowProps } from '@mui/material';

// // Transition Component
// const Transition = React.forwardRef<unknown, GrowProps>((props, ref) => (
//   <Grow ref={ref} {...props} />
// ));

// export default Transition;
