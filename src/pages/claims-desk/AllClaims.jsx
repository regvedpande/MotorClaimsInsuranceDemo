import { Button, Grid, IconButton, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import TableSortLabel from '@mui/material/TableSortLabel';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader.jsx';
import StatusChip from '../../components/StatusChip.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { CLAIM_STATUSES, REGIONS, formatClaimType } from '../../data/constants.js';

export default function AllClaims() {
  const { claims, setSelectedClaimNumber, notify } = useApp();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const [region, setRegion] = useState('All');
  const [ageOrder, setAgeOrder] = useState(null);
  const navigate = useNavigate();
  const hasFilters = Boolean(query || type !== 'All' || status !== 'All' || region !== 'All');
  const clearFilters = () => {
    setQuery('');
    setType('All');
    setStatus('All');
    setRegion('All');
  };

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matches = claims.filter((claim) => {
      const text = [claim.claimNumber, claim.customerName, claim.vehicleReg, claim.vehicleMake, claim.vehicleModel].join(' ').toLowerCase();
      const matchText = text.includes(search);
      const matchType = type === 'All' || claim.claimType === type;
      const matchStatus = status === 'All' || claim.status === status;
      const matchRegion = region === 'All' || claim.region === region;
      return matchText && matchType && matchStatus && matchRegion;
    });
    if (ageOrder) {
      matches.sort((a, b) => ageOrder === 'desc' ? b.ageingDays - a.ageingDays : a.ageingDays - b.ageingDays);
    }
    return matches;
  }, [claims, query, type, status, region, ageOrder]);

  const copyClaimNumber = async (claimNumber) => {
    try {
      await navigator.clipboard.writeText(claimNumber);
      notify(`Copied ${claimNumber}`);
    } catch {
      notify('Unable to copy claim number on this browser', 'error');
    }
  };

  return (
    <>
      <PageHeader title="All Claims" subtitle="Search, filter, and inspect motor claim lifecycles" />

      <Paper sx={{ p: 2.5, mb: 2.5 }}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              size="small"
              label="Search by claim number, customer or vehicle"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="All">All statuses</MenuItem>
              {CLAIM_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <MenuItem value="All">All regions</MenuItem>
              {REGIONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <ToggleButtonGroup
              exclusive
              fullWidth
              value={type}
              onChange={(_, v) => v && setType(v)}
              size="small"
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                '& .MuiToggleButton-root': { py: 0.875, fontSize: '0.8rem' }
              }}
            >
              <ToggleButton value="All">All</ToggleButton>
              <ToggleButton value="OwnDamage">OD</ToggleButton>
              <ToggleButton value="Theft">Theft</ToggleButton>
              <ToggleButton value="PersonalAccident">PA</ToggleButton>
            </ToggleButtonGroup>
          </Grid>
        </Grid>
      </Paper>

      <Paper>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, py: 2, borderBottom: '1px solid #f1f5f9' }}>
          <Typography variant="body2" color="text.secondary">
            Showing <strong style={{ color: '#0f172a' }}>{filtered.length}</strong> of {claims.length} claims
          </Typography>
          <Button size="small" disabled={!hasFilters} onClick={clearFilters}>Clear filters</Button>
        </Stack>
        <Stack sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Claim No</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Vehicle</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell sortDirection={ageOrder || false}>
                  <TableSortLabel active={Boolean(ageOrder)} direction={ageOrder || 'desc'}
                    onClick={() => setAgeOrder((current) => current === 'desc' ? 'asc' : 'desc')}>
                    Ageing
                  </TableSortLabel>
                </TableCell>
                <TableCell>Region</TableCell>
                <TableCell>Surveyor</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center">No claims match these filters.</TableCell>
                </TableRow>
              )}
              {filtered.map((claim) => (
                <TableRow key={claim.claimNumber}>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Typography variant="body2" fontWeight={600}>{claim.claimNumber}</Typography>
                      <Tooltip title="Copy claim number">
                        <IconButton
                          size="small"
                          onClick={() => copyClaimNumber(claim.claimNumber)}
                          aria-label={`Copy ${claim.claimNumber}`}
                        >
                          <ContentCopyIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                  <TableCell>{claim.customerName}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{claim.vehicleReg}</Typography>
                    <Typography variant="caption" color="text.secondary">{claim.vehicleMake} {claim.vehicleModel}</Typography>
                  </TableCell>
                  <TableCell>{formatClaimType(claim.claimType)}</TableCell>
                  <TableCell><StatusChip status={claim.status} /></TableCell>
                  <TableCell sx={{ color: claim.ageingDays > 15 ? '#dc2626' : claim.ageingDays >= 7 ? '#b45309' : 'text.secondary', fontWeight: 600 }}>
                    {claim.ageingDays}d
                  </TableCell>
                  <TableCell>{claim.region}</TableCell>
                  <TableCell>{claim.assignedSurveyor}</TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        setSelectedClaimNumber(claim.claimNumber);
                        navigate(`/claims-desk/claims/${claim.claimNumber}`);
                      }}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Stack>
      </Paper>
    </>
  );
}
