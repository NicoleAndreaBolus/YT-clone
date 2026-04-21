import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  AppBar, Toolbar, InputBase, IconButton,
  Typography, Box, Alert, Avatar, Paper,
  Container, Skeleton, alpha
} from '@mui/material';
import { Search, Menu as MenuIcon, MusicNote, PlayCircleOutline } from '@mui/icons-material';

interface Song {
  id: number;
  title: string;
  artist: string;
  url: string;
  thumbnail: string;
}

const Player: React.FC<{ song: Song | null; loading: boolean }> = ({ song, loading }) => (
  <Paper 
    elevation={0} 
    sx={{ 
      borderRadius: 4, 
      overflow: 'hidden',
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper'
    }}
  >
    {loading ? (
      <Box sx={{ p: 2 }}>
        <Skeleton variant="rectangular" sx={{ width: '100%', aspectRatio: '16/9', borderRadius: 2 }} />
        <Box sx={{ mt: 2 }}>
          <Skeleton variant="text" width="60%" height={40} />
          <Skeleton variant="text" width="40%" height={24} />
        </Box>
      </Box>
    ) : song ? (
      <>
        <Box 
          sx={{ 
            width: '100%', 
            aspectRatio: '16/9', 
            bgcolor: 'black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}
        >
          <video
            key={song.url}
            controls
            autoPlay
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            aria-label={`Now playing: ${song.title} by ${song.artist}`}
          >
            <source src={song.url} type="video/mp4" />
          </video>
        </Box>
        <Box sx={{ p: 3 }}>
          <Typography variant="h5" fontWeight="800" gutterBottom>
            {song.title}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" fontWeight="500">
            {song.artist}
          </Typography>
        </Box>
      </>
    ) : (
      <Box 
        sx={{ 
          aspectRatio: '16/9', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          bgcolor: 'grey.50'
        }}
      >
        <PlayCircleOutline sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
        <Typography color="text.secondary" fontWeight="500">
          No song selected
        </Typography>
      </Box>
    )}
  </Paper>
);

const SongList: React.FC<{
  songs: Song[];
  selectedId: number | null;
  onSelect: (song: Song) => void;
  filter: string;
}> = ({ songs, selectedId, onSelect, filter }) => {
  const filtered = useMemo(() =>
    songs.filter(
      s =>
        s.title.toLowerCase().includes(filter.toLowerCase()) ||
        s.artist.toLowerCase().includes(filter.toLowerCase())
    ), [songs, filter]
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography variant="h6" fontWeight="800" sx={{ mb: 1, px: 1 }}>
        Up Next
      </Typography>
      
      {filtered.length === 0 ? (
        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50', borderRadius: 3 }}>
          <Typography color="text.secondary" variant="body2" fontWeight="500">
            No songs found matching your search.
          </Typography>
        </Paper>
      ) : (
        <nav aria-label="Song recommendations" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filtered.map(song => {
            const isSelected = selectedId === song.id;
            return (
              <Box
                key={song.id}
                role="button"
                aria-pressed={isSelected}
                tabIndex={0}
                onClick={() => onSelect(song)}
                onKeyPress={e => (e.key === 'Enter' || e.key === ' ') && onSelect(song)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 1.5,
                  borderRadius: 3,
                  bgcolor: isSelected ? alpha('#1976d2', 0.08) : 'transparent',
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: isSelected ? alpha('#1976d2', 0.2) : 'transparent',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    bgcolor: isSelected ? alpha('#1976d2', 0.12) : 'grey.50',
                    borderColor: isSelected ? alpha('#1976d2', 0.3) : 'grey.200',
                  },
                  '&:focus-visible': {
                    outline: '2px solid #1976d2',
                    outlineOffset: '2px'
                  }
                }}
              >
                <Avatar
                  variant="rounded"
                  src={song.thumbnail}
                  alt=""
                  sx={{ 
                    width: 80, 
                    height: 56, 
                    borderRadius: 2,
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                >
                  <MusicNote color="action" />
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography 
                    fontWeight="700" 
                    noWrap 
                    color={isSelected ? 'primary.main' : 'text.primary'}
                  >
                    {song.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {song.artist}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </nav>
      )}
    </Box>
  );
};

const App: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true);
        const response = await axios.get('https://song-api-4n4c.onrender.com/bolus/songs');
        const data = Array.isArray(response.data) ? response.data : response.data.songs;
        setSongs(data || []);
        setSelectedSong((data && data.length > 0) ? data[0] : null);
        setError(null);
      } catch (err) {
        setError("Failed to load songs. The API might be waking up—please refresh in a moment.");
        setSongs([]);
        setSelectedSong(null);
      } finally {
        setLoading(false);
      }
    };
    fetchSongs();
  }, []);

  useEffect(() => {
    if (songs.length === 0) return;
    if (selectedSong && !songs.some(song => song.id === selectedSong.id)) {
      setSelectedSong(songs[0]);
    }
  }, [songs, selectedSong]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', pb: 8 }}>
      <AppBar 
        position="sticky" 
        elevation={0} 
        sx={{
          bgcolor: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid', 
          borderColor: 'divider',
          color: 'text.primary'
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters>
            <IconButton size="large" edge="start" sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
            
            <MusicNote sx={{ color: 'primary.main', mr: 1, fontSize: 32 }} />
            <Typography variant="h6" fontWeight={800} sx={{ flexShrink: 0 }}>
              SongTube
            </Typography>

            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', px: { xs: 1, sm: 4 } }}>
              <Box sx={{
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                bgcolor: 'grey.100',
                borderRadius: '999px',
                px: 3,
                py: 1,
                width: '100%',
                maxWidth: 600,
                transition: 'background-color 0.2s',
                '&:focus-within': {
                  bgcolor: 'white',
                  boxShadow: '0 0 0 2px #1976d2',
                }
              }}>
                <Search sx={{ color: 'grey.500', mr: 1 }} />
                <InputBase
                  placeholder="Search songs or artists…"
                  sx={{ flex: 1, fontSize: '1rem' }}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  inputProps={{ 'aria-label': 'Search songs or artists' }}
                />
              </Box>
            </Box>

            <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontWeight: 700 }}>
              B
            </Avatar>
          </Toolbar>
        </Container>

        {/* Mobile search bar */}
        <Box sx={{
          display: { xs: 'flex', sm: 'none' }, 
          px: 2, pb: 2, pt: 1,
          alignItems: 'center',
        }}>
          <Box sx={{
            display: 'flex', flex: 1, alignItems: 'center',
            bgcolor: 'grey.100', borderRadius: '999px', px: 2, py: 1,
          }}>
            <Search sx={{ color: 'grey.500', mr: 1 }} />
            <InputBase
              placeholder="Search..."
              sx={{ flex: 1 }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </Box>
        </Box>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: { xs: 3, md: 5 } }}>
        {error && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}
        
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '7fr 3fr' },
          gap: { xs: 4, lg: 6 },
        }}>
          <Box component="main">
            <Player song={selectedSong} loading={loading} />
          </Box>
          <Box component="aside" sx={{ minWidth: { lg: 320 } }}>
            <SongList
              songs={songs}
              selectedId={selectedSong?.id ?? null}
              onSelect={setSelectedSong}
              filter={search}
            />
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default App;