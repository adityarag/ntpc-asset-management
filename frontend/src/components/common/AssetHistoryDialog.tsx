import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, IconButton, Typography, CircularProgress,
  Box, Paper, Chip
} from '@mui/material';
import { Close as CloseIcon, Timeline as TimelineIcon } from '@mui/icons-material';
import { useGetIssueHistoryQuery } from '../../api/issueApi';

interface AssetHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  assetType: string;
  assetId: string;
}

const getActionColor = (action: string) => {
  switch (action) {
    case 'CREATED': return 'primary';
    case 'ISSUED': return 'info';
    case 'RETURNED': return 'warning';
    case 'TRANSFERRED': return 'secondary';
    case 'DELETED': return 'error';
    default: return 'default';
  }
};

const AssetHistoryDialog: React.FC<AssetHistoryDialogProps> = ({ open, onClose, assetType, assetId }) => {
  const { data, isLoading, error } = useGetIssueHistoryQuery(
    { assetType: assetType.toLowerCase(), assetId },
    { skip: !open || !assetId || !assetType }
  );

  const history: any[] = (data as any)?.data || [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <TimelineIcon color="primary" />
        Asset History
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ bgcolor: '#f8f9fa', minHeight: 300 }}>
        {isLoading && (
          <Box display="flex" justifyContent="center" alignItems="center" height={200}>
            <CircularProgress />
          </Box>
        )}
        {!isLoading && error && (
          <Typography color="error" align="center">Failed to load history.</Typography>
        )}
        {!isLoading && !error && history.length === 0 && (
          <Typography color="textSecondary" align="center" mt={4}>
            No history found for this asset.
          </Typography>
        )}
        
        {!isLoading && !error && history.length > 0 && (
          <Box sx={{ position: 'relative', pl: 2, pt: 1, pb: 1 }}>
            {/* Vertical Line */}
            <Box sx={{
              position: 'absolute', top: 20, bottom: 20, left: 23, width: 2,
              bgcolor: 'divider', zIndex: 0
            }} />
            
            {history.map((record, index) => (
              <Box key={record.id} sx={{ display: 'flex', mb: 3, position: 'relative', zIndex: 1 }}>
                {/* Dot */}
                <Box sx={{
                  width: 12, height: 12, borderRadius: '50%',
                  bgcolor: `${getActionColor(record.action)}.main`,
                  mt: 2, mr: 2, ml: '-1px', border: '2px solid white',
                  boxShadow: 1
                }} />
                
                {/* Content Card */}
                <Paper elevation={1} sx={{ p: 2, flex: 1, borderRadius: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Chip size="small" label={record.action} color={getActionColor(record.action) as any} />
                    <Typography variant="caption" color="textSecondary">
                      {new Date(record.actionDate).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {record.action === 'ISSUED' && (
                      <>Issued to <strong>{record.toEmployee || record.employee?.name || 'Unknown'}</strong> {record.toLocation && `at ${record.toLocation}`}</>
                    )}
                    {record.action === 'RETURNED' && (
                      <>Returned by <strong>{record.fromEmployee || record.employee?.name || 'Unknown'}</strong></>
                    )}
                    {record.action === 'TRANSFERRED' && (
                      <>Transferred from <strong>{record.fromEmployee}</strong> to <strong>{record.toEmployee || record.employee?.name}</strong></>
                    )}
                    {record.action === 'CREATED' && (
                      <>Asset was registered into the system</>
                    )}
                  </Typography>

                  {record.remarks && (
                    <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 1, fontStyle: 'italic' }}>
                      Remarks: {record.remarks}
                    </Typography>
                  )}
                  
                  <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 0.5 }}>
                    Action by: {record.performedBy}
                  </Typography>
                </Paper>
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AssetHistoryDialog;
