import { Router } from 'express';
import {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  getSubLocations,
  createSubLocation,
  updateSubLocation,
  deleteSubLocation,
} from '../controllers/location.controller';
import { authenticate } from '../middlewares/auth';

const router = Router();
router.use(authenticate);

// Locations
router.get('/', getLocations);
router.get('/:id', getLocationById);
router.post('/', createLocation);
router.put('/:id', updateLocation);
router.delete('/:id', deleteLocation);

// Sub-locations
router.get('/:locationId/sublocations', getSubLocations);
router.post('/:locationId/sublocations', createSubLocation);
router.put('/sublocations/:id', updateSubLocation);
router.delete('/sublocations/:id', deleteSubLocation);

export default router;
