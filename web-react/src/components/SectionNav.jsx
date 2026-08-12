import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import SearchIcon from '@mui/icons-material/Search';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import HubIcon from '@mui/icons-material/Hub';

const SECTIONS = [
  { label: 'Buscar', icon: <SearchIcon fontSize="small" /> },
  { label: 'Reglas & memoria', icon: <AutoAwesomeIcon fontSize="small" /> },
  { label: 'Grafo del código', icon: <HubIcon fontSize="small" /> },
];

export default function SectionNav({ value, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_, next) => next !== null && onChange(next)}
      sx={{
        bgcolor: 'rgba(255, 255, 255, 0.12)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: 999,
        p: 0.5,
        gap: 0.5,
        flexWrap: 'wrap',
        '& .MuiToggleButtonGroup-grouped': {
          border: 0,
          borderRadius: 999,
          color: 'rgba(255, 255, 255, 0.85)',
          fontWeight: 600,
          fontSize: 14,
          px: 2.25,
          py: 0.9,
          gap: 0.75,
          transition: 'background-color 0.15s ease, color 0.15s ease',
          '&.Mui-selected': {
            bgcolor: '#ffffff',
            color: '#0b2f5c',
          },
          '&.Mui-selected:hover': {
            bgcolor: '#ffffff',
          },
          '&:hover': {
            bgcolor: 'rgba(255, 255, 255, 0.1)',
          },
        },
      }}
    >
      {SECTIONS.map((section, index) => (
        <ToggleButton key={section.label} value={index}>
          {section.icon}
          {section.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
