import React from 'react'
import { Box, Typography } from '@mui/material';
import ConstructionIcon from '@mui/icons-material/Construction';
import { useTheme } from '@mui/material/styles';

const PaymentDue = () => {
  return (
    <div>
       <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '300px',
      textAlign: 'center',
      p: 3
    }}
  >
    <ConstructionIcon 
      sx={{ 
        fontSize: 64, 
        color: 'warning.main',
        mb: 2
      }} 
    />
    <Typography variant="h5" gutterBottom sx={{ fontWeight: 'medium' }}>
      Under Construction
    </Typography>
    <Typography variant="body1" color="text.secondary">
      This section is currently being developed.
    </Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
      Check back soon for updates!
    </Typography>
  </Box>
    </div>
  )
}

export default PaymentDue
