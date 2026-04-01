import express from 'express';
import { confirmHeldSeats, getSeatStatus, holdSeats } from '../controllers/bookingController.js';

const router = express.Router();

router.get('/seats', getSeatStatus);
router.post('/hold', holdSeats);
router.post('/confirm', confirmHeldSeats);

export default router;
