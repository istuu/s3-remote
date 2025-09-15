import React from 'react';
import { Box, Typography, Paper, Container } from '@mui/material';
import FileExplorer from '../components/FileExplorer';

const Home: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        {/* <Typography variant="h3" component="h1" gutterBottom>
          Welcome to the File Explorer
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Manage your files easily and efficiently with our modern interface.
        </Typography> */}
        <Box sx={{ mt: 3 }}>
          <FileExplorer />
        </Box>
      </Paper>
    </Container>
  );
};

export default Home;
