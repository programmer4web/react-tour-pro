import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Container, TextField, Typography } from '@mui/material';
import { Tour } from '../src';

const App = () => {
  const [open, setOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const start = () => {
    setFinished(false);
    setOpen(true);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Typography ref={titleRef} id="tour-title" variant="h4" sx={{ mb: 3 }}>
        Product Dashboard
      </Typography>
      <Button id="start-tour" variant="contained" onClick={start}>
        Start tour
      </Button>
      <TextField
        id="tour-search"
        inputRef={inputRef}
        label="Search projects"
        sx={{ mt: 3, mb: 3 }}
        fullWidth
      />
      {finished && <Typography id="tour-finished">Tour finished</Typography>}

      <Tour
        open={open}
        steps={[
          { target: titleRef, title: 'Welcome', description: 'This is the dashboard title.', placement: 'bottom' },
          { target: inputRef, title: 'Search', description: 'Use this field to find projects.', placement: 'right' },
          { title: 'Centered step', description: 'This step has no target.' },
        ]}
        onFinish={() => {
          setOpen(false);
          setFinished(true);
        }}
        onClose={() => setOpen(false)}
      />
    </Container>
  );
};

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
